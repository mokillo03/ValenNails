import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { buildArgentinaISO, isSlotInPast } from '@/lib/date-utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      servicio_id,
      profesional_id,
      fecha, // YYYY-MM-DD
      hora, // HH:mm
      cliente: clienteData,
      notas,
    } = body;

    // Validaciones básicas
    if (!servicio_id || !profesional_id || !fecha || !hora || !clienteData) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios para registrar la reserva.' },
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
        { error: 'Nombre, apellido, DNI y teléfono son obligatorios.' },
        { status: 400 }
      );
    }

    // 1. Obtener datos del servicio para copiar el precio actual en precio_cobrado
    const { data: servicio, error: errServicio } = await supabase
      .from('servicios')
      .select('id, nombre, precio, duracion, activo')
      .eq('id', servicio_id)
      .single();

    if (errServicio || !servicio) {
      return NextResponse.json(
        { error: 'El servicio seleccionado no existe.' },
        { status: 404 }
      );
    }

    // 2. Construir timestamp ISO de Argentina (-03:00) y validar que no haya pasado
    if (isSlotInPast(fecha, hora)) {
      return NextResponse.json(
        { error: 'No se puede reservar un turno en una fecha u horario que ya pasó.' },
        { status: 400 }
      );
    }

    const fechaHoraISO = buildArgentinaISO(fecha, hora);

    // 3. Verificar si el horario ya está ocupado para ese profesional (evitar duplicados)
    const { data: turnoExistente, error: errCheckTurno } = await supabase
      .from('turnos')
      .select('id, estado')
      .eq('profesional_id', profesional_id)
      .eq('fecha_hora', fechaHoraISO)
      .neq('estado', 'cancelado')
      .maybeSingle();

    if (errCheckTurno) {
      return NextResponse.json(
        { error: `Error verificando disponibilidad: ${errCheckTurno.message}` },
        { status: 500 }
      );
    }

    if (turnoExistente) {
      return NextResponse.json(
        { error: 'El horario seleccionado ya no está disponible. Por favor elige otro.' },
        { status: 409 }
      );
    }

    // 4. Upsert de Cliente por DNI
    // Buscar si el cliente ya existe por DNI
    const { data: clienteExistente, error: errBuscarCliente } = await supabase
      .from('clientes')
      .select('id, dni')
      .eq('dni', dni)
      .maybeSingle();

    if (errBuscarCliente) {
      return NextResponse.json(
        { error: `Error al buscar cliente: ${errBuscarCliente.message}` },
        { status: 500 }
      );
    }

    let clienteId: number;

    if (clienteExistente) {
      // Actualizar datos del cliente
      const { data: clienteActualizado, error: errUpdateCliente } = await supabase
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

      if (errUpdateCliente || !clienteActualizado) {
        return NextResponse.json(
          { error: `Error al actualizar cliente: ${errUpdateCliente?.message}` },
          { status: 500 }
        );
      }
      clienteId = clienteActualizado.id;
    } else {
      // Insertar nuevo cliente
      const { data: nuevoCliente, error: errInsertCliente } = await supabase
        .from('clientes')
        .insert({
          nombre,
          apellido,
          dni,
          telefono,
          correo,
        })
        .select()
        .single();

      if (errInsertCliente || !nuevoCliente) {
        return NextResponse.json(
          { error: `Error al crear cliente: ${errInsertCliente?.message}` },
          { status: 500 }
        );
      }
      clienteId = nuevoCliente.id;
    }

    // 5. Crear el turno en 'turnos' en estado 'pendiente'
    const { data: nuevoTurno, error: errInsertTurno } = await supabase
      .from('turnos')
      .insert({
        fecha_hora: fechaHoraISO,
        estado: 'pendiente',
        precio_cobrado: servicio.precio,
        sena: 0,
        metodo_pago: 'pendiente',
        notas: notas ? String(notas).trim() : null,
        profesional_id,
        cliente_id: clienteId,
        servicio_id,
      })
      .select(`
        id,
        fecha_hora,
        estado,
        precio_cobrado,
        sena,
        metodo_pago,
        notas,
        cliente:clientes(*),
        profesional:profesionales(*),
        servicio:servicios(*)
      `)
      .single();

    if (errInsertTurno || !nuevoTurno) {
      return NextResponse.json(
        { error: `Error al registrar el turno: ${errInsertTurno?.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      mensaje: 'Turno reservado exitosamente. Pendiente de confirmación.',
      turno: nuevoTurno,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
