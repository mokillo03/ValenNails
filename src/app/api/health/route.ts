import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data: servicios, error } = await supabase
    .from('servicios')
    .select('id, nombre, precio');

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    mensaje: 'Conectado a Supabase correctamente',
    servicios_de_prueba: servicios,
  });
}