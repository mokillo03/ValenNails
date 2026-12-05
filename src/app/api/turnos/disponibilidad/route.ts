import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { isSlotInPast, normalizeTime } from '@/lib/date-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const profesionalIdStr = searchParams.get('profesional_id');
    const fecha = searchParams.get('fecha'); // YYYY-MM-DD

    if (!profesionalIdStr || !fecha) {
      return NextResponse.json(
        { error: 'Parámetros "profesional_id" y "fecha" son requeridos.' },
        { status: 400 }
      );
    }

    const profesionalId = parseInt(profesionalIdStr, 10);

    // 1. Obtener horarios fijos activos
    const { data: horariosFijos, error: errHorarios } = await supabase
      .from('horarios_fijos')
      .select('*')
      .eq('activo', true)
      .order('hora', { ascending: true });

    if (errHorarios) {
      return NextResponse.json({ error: errHorarios.message }, { status: 500 });
    }

    // 2. Obtener turnos de ese profesional en esa fecha (que no estén cancelados)
    // Rango de la fecha en UTC-3
    const startOfDay = `${fecha}T00:00:00-03:00`;
    const endOfDay = `${fecha}T23:59:59-03:00`;

    const { data: turnosOcupados, error: errTurnos } = await supabase
      .from('turnos')
      .select('id, fecha_hora, estado')
      .eq('profesional_id', profesionalId)
      .neq('estado', 'cancelado')
      .gte('fecha_hora', startOfDay)
      .lte('fecha_hora', endOfDay);

    if (errTurnos) {
      return NextResponse.json({ error: errTurnos.message }, { status: 500 });
    }

    // Mapear horarios ocupados en formato HH:mm
    const horasOcupadasSet = new Set<string>();
    if (turnosOcupados) {
      for (const t of turnosOcupados) {
        // Parsear hora en Argentina
        const date = new Date(t.fecha_hora);
        const timeInArgentina = new Intl.DateTimeFormat('es-AR', {
          timeZone: 'America/Argentina/Salta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(date);
        horasOcupadasSet.add(timeInArgentina.trim());
      }
    }

    // Armar resultado con disponibilidad de cada horario fijo
    const horarios = (horariosFijos || []).map((h) => {
      const horaFormateada = normalizeTime(h.hora);
      const ocupado = horasOcupadasSet.has(horaFormateada);
      const pasado = isSlotInPast(fecha, horaFormateada);
      const disponible = !ocupado && !pasado;
      return {
        id: h.id,
        hora: horaFormateada,
        disponible,
        pasado,
        ocupado,
      };
    });

    return NextResponse.json({
      fecha,
      profesional_id: profesionalId,
      horarios,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
