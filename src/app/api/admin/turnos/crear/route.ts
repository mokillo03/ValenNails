import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { buildArgentinaISO } from '@/lib/date-utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      servicio_id,
      profesional_id,
      fecha,
      hora,
      estado = 'confirmado',
      sena = 0,
      metodo_pago = 'pendiente',
      notas,
      cliente: clienteData,
    } = body;

    if (!servicio_id || !profesional_id || !fecha || !hora || !clienteData) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios para registrar el turno.' },
        { status: 400 }
      );
    }

    const dni = String(clienteData.dni || '').trim();
    const nombre = String(clienteData.nombre || '').trim();
    const apellido = String(clienteData.apellido || '').trim();
    const telefono = String(clienteData.telefono || '').trim();
    const correo = clienteData.correo ? String(clienteData.correo).trim() : null;

    if (!dni || !nombre || !apellido || !telefono) {
      return NextResponse.json(
        { error: 'Nombre, apellido, DNI y teléfono son requeridos.' },
        { status: 400 }
      );
    }

    // 1. Obtener precio del servicio
    const { data: servicio, error: errServicio } = await supabase
      .from('servicios')
      .select('id, nombre, precio')
      .eq('id', servicio_id)
      .single();

    if (errServicio || !servicio) {
      return NextResponse.json({ error: 'Servicio no encontrado' }, { status: 404 });
    }

    // 2. Upsert Cliente
    const { data: clienteExistente } = await supabase
      .from('clientes')
      .select('id')
      .eq('dni', dni)
      .maybeSingle();

    let clienteId: number;
    if (clienteExistente) {
      const { data: clienteActualizado } = await supabase
        .from('clientes')
        .update({
          nombre,
          apellido,
          telefono,
          correo,
          updated_at: new Date().toISOString(),
        })
        .eq('id', clienteExistente.id)
        .select()
        .single();
      clienteId = clienteActualizado.id;
    } else {
      const { data: nuevoCliente, error: errInsertCliente } = await supabase
        .from('clientes')
        .insert({ nombre, apellido, dni, telefono, correo })
        .select()
        .single();
      if (errInsertCliente || !nuevoCliente) {
        return NextResponse.json({ error: 'Error al registrar cliente' }, { status: 500 });
      }
      clienteId = nuevoCliente.id;
    }

    // 3. Insertar Turno
    const fechaHoraISO = buildArgentinaISO(fecha, hora);

    const { data: nuevoTurno, error: errTurno } = await supabase
      .from('turnos')
      .insert({
        fecha_hora: fechaHoraISO,
        estado,
        precio_cobrado: servicio.precio,
        sena: Number(sena) || 0,
        metodo_pago,
        notas: notas ? String(notas).trim() : null,
        profesional_id,
        cliente_id: clienteId,
        servicio_id,
      })
      .select('*, cliente:clientes(*), profesional:profesionales(*), servicio:servicios(*)')
      .single();

    if (errTurno) {
      return NextResponse.json({ error: errTurno.message }, { status: 500 });
    }

    // Si se crea ya completado, registrar en caja
    if (estado === 'completado') {
      const saldo = Math.max(0, Number(servicio.precio) - Number(sena));
      await supabase.from('movimientos_caja').insert({
        tipo: 'ingreso',
        concepto: `Cobro Turno #${nuevoTurno.id} - ${servicio.nombre} (${nombre} ${apellido})`,
        monto: saldo > 0 ? saldo : Number(servicio.precio),
        metodo_pago: metodo_pago === 'pendiente' ? 'efectivo' : metodo_pago,
        fecha: new Date().toISOString(),
        turno_id: nuevoTurno.id,
      });
    }

    return NextResponse.json({ ok: true, turno: nuevoTurno });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Error en el servidor' }, { status: 500 });
  }
}
