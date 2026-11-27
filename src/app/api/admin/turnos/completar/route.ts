import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { turno_id, metodo_pago, monto_cobrado } = body;

    if (!turno_id || !metodo_pago) {
      return NextResponse.json(
        { error: 'El ID del turno y el método de pago son obligatorios.' },
        { status: 400 }
      );
    }

    // 1. Obtener datos del turno
    const { data: turno, error: errTurno } = await supabase
      .from('turnos')
      .select(`
        id,
        precio_cobrado,
        sena,
        estado,
        servicio:servicios(nombre),
        cliente:clientes(nombre, apellido)
      `)
      .eq('id', turno_id)
      .single();

    if (errTurno || !turno) {
      return NextResponse.json(
        { error: 'Turno no encontrado.' },
        { status: 404 }
      );
    }

    // 2. Actualizar estado del turno a 'completado'
    const { error: errUpdateTurno } = await supabase
      .from('turnos')
      .update({
        estado: 'completado',
        metodo_pago: metodo_pago,
      })
      .eq('id', turno_id);

    if (errUpdateTurno) {
      return NextResponse.json(
        { error: `Error al actualizar el turno: ${errUpdateTurno.message}` },
        { status: 500 }
      );
    }

    // 3. Verificar si ya existe movimiento en caja para este turno
    const { data: movExistente, error: errCheckMov } = await supabase
      .from('movimientos_caja')
      .select('id')
      .eq('turno_id', turno_id)
      .maybeSingle();

    if (errCheckMov) {
      return NextResponse.json(
        { error: `Error al verificar caja: ${errCheckMov.message}` },
        { status: 500 }
      );
    }

    let nuevoMovimiento = null;
    if (!movExistente) {
      // Calcular monto a registrar: si enviaron monto_cobrado usarlo, de lo contrario (precio - seña) o precio
      const precioTotal = Number(turno.precio_cobrado || 0);
      const senaPagada = Number(turno.sena || 0);
      const montoFinal = monto_cobrado !== undefined ? Number(monto_cobrado) : Math.max(0, precioTotal - senaPagada);

      // Servicio y cliente para el concepto
      // @ts-ignore
      const nombreServicio = turno.servicio?.nombre || 'Servicio';
      // @ts-ignore
      const nombreCliente = turno.cliente ? `${turno.cliente.nombre} ${turno.cliente.apellido}` : 'Cliente';
      const concepto = `Cobro Turno #${turno.id} - ${nombreServicio} (${nombreCliente})`;

      const { data: mov, error: errInsertMov } = await supabase
        .from('movimientos_caja')
        .insert({
          tipo: 'ingreso',
          concepto,
          monto: montoFinal,
          metodo_pago,
          fecha: new Date().toISOString(),
          turno_id,
        })
        .select()
        .single();

      if (errInsertMov) {
        return NextResponse.json(
          { error: `Turno completado pero hubo un error al registrar en caja: ${errInsertMov.message}` },
          { status: 500 }
        );
      }
      nuevoMovimiento = mov;
    }

    return NextResponse.json({
      ok: true,
      mensaje: 'Turno marcado como completado y registrado en caja.',
      movimiento: nuevoMovimiento,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
