import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const CONFIG_PATH = 'estilo/config.json';

export interface EstiloConfig {
  heroVideoUrl: string | null;
  overlayOpacity: number;
  updatedAt?: string;
}

const DEFAULT_CONFIG: EstiloConfig = {
  heroVideoUrl: null,
  overlayOpacity: 0.45,
};

export async function GET() {
  try {
    const { data, error } = await supabase.storage
      .from('servicios')
      .download(CONFIG_PATH);

    if (error || !data) {
      return NextResponse.json(DEFAULT_CONFIG, {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      });
    }

    const text = await data.text();
    const parsed = JSON.parse(text);

    return NextResponse.json(
      {
        heroVideoUrl: typeof parsed.heroVideoUrl === 'string' && parsed.heroVideoUrl.trim() ? parsed.heroVideoUrl.trim() : null,
        overlayOpacity:
          typeof parsed.overlayOpacity === 'number'
            ? Math.min(0.85, Math.max(0.1, parsed.overlayOpacity))
            : DEFAULT_CONFIG.overlayOpacity,
        updatedAt: parsed.updatedAt || null,
      },
      {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  } catch {
    return NextResponse.json(DEFAULT_CONFIG, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const config: EstiloConfig = {
      heroVideoUrl:
        typeof body.heroVideoUrl === 'string' && body.heroVideoUrl.trim().length > 0
          ? body.heroVideoUrl.trim()
          : null,
      overlayOpacity:
        typeof body.overlayOpacity === 'number'
          ? Math.min(0.85, Math.max(0.1, body.overlayOpacity))
          : DEFAULT_CONFIG.overlayOpacity,
      updatedAt: new Date().toISOString(),
    };

    const buffer = Buffer.from(JSON.stringify(config, null, 2), 'utf-8');

    const { error } = await supabase.storage
      .from('servicios')
      .upload(CONFIG_PATH, buffer, {
        contentType: 'application/json',
        upsert: true,
        cacheControl: '0',
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, config });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Error al guardar la configuración de estilo' },
      { status: 500 }
    );
  }
}
