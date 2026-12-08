'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { STUDIO_CONFIG } from '@/lib/constants';
import {
  VideoIcon,
  SparklesIcon,
  CheckIcon,
  TrashIcon,
  RefreshCwIcon,
  AlertCircleIcon,
} from '@/components/icons';

interface UploadedVideo {
  name: string;
  path: string;
  url: string;
}

const VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v|ogg)$/i;

export default function TabEstilo() {
  const [heroVideoUrl, setHeroVideoUrl] = useState<string | null>(null);
  const [urlManual, setUrlManual] = useState<string>('');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.45);
  const [videosSubidos, setVideosSubidos] = useState<UploadedVideo[]>([]);

  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cargarEstiloYVideos = useCallback(async () => {
    setCargando(true);
    setErrorMsg(null);
    try {
      const [resConfig, resList] = await Promise.all([
        fetch('/api/estilo', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        supabase.storage
          .from('servicios')
          .list('estilo', { limit: 50, sortBy: { column: 'created_at', order: 'desc' } }),
      ]);

      if (resConfig) {
        setHeroVideoUrl(resConfig.heroVideoUrl ?? null);
        setUrlManual(resConfig.heroVideoUrl ?? '');
        if (typeof resConfig.overlayOpacity === 'number') {
          setOverlayOpacity(resConfig.overlayOpacity);
        }
      }

      if (resList.data) {
        const items: UploadedVideo[] = resList.data
          .filter((item) => item.name !== 'config.json' && VIDEO_EXT_REGEX.test(item.name))
          .map((item) => {
            const path = `estilo/${item.name}`;
            const { data: pub } = supabase.storage.from('servicios').getPublicUrl(path);
            return {
              name: item.name,
              path,
              url: pub.publicUrl,
            };
          });
        setVideosSubidos(items);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al cargar la configuración de estilo.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarEstiloYVideos();
  }, [cargarEstiloYVideos]);

  const mostrarOk = (texto: string) => {
    setMensajeOk(texto);
    setTimeout(() => setMensajeOk(null), 3500);
  };

  const persistirConfig = async (nuevoVideoUrl: string | null, nuevaOpacidad: number) => {
    setGuardando(true);
    setErrorMsg(null);
    try {
      const payload = {
        heroVideoUrl: nuevoVideoUrl && nuevoVideoUrl.trim() ? nuevoVideoUrl.trim() : null,
        overlayOpacity: nuevaOpacidad,
        updatedAt: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });

      // Intentar guardado directo con la sesión autenticada del administrador
      const { error: storageErr } = await supabase.storage
        .from('servicios')
        .upload('estilo/config.json', blob, {
          contentType: 'application/json',
          upsert: true,
          cacheControl: '0',
        });

      if (storageErr) {
        // Fallback al Route Handler del servidor
        const res = await fetch('/api/estilo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || storageErr.message);
        }
      }

      setHeroVideoUrl(payload.heroVideoUrl);
      setUrlManual(payload.heroVideoUrl ?? '');
      mostrarOk('Estilo del Hero guardado correctamente.');
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'No se pudo guardar la configuración en Supabase Storage (bucket "servicios").'
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleSubirVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!file.type.startsWith('video/') && !VIDEO_EXT_REGEX.test(file.name)) {
      setErrorMsg('Por favor selecciona un archivo de video válido (.mp4, .webm o .mov).');
      return;
    }

    setSubiendo(true);
    setErrorMsg(null);
    try {
      const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
      const fileName = `hero-${Date.now()}.${ext}`;
      const filePath = `estilo/${fileName}`;

      const { error: uploadErr } = await supabase.storage
        .from('servicios')
        .upload(filePath, file, {
          contentType: file.type || 'video/mp4',
          upsert: true,
        });

      if (uploadErr) {
        throw uploadErr;
      }

      const { data: pub } = supabase.storage.from('servicios').getPublicUrl(filePath);
      const nuevaUrl = pub.publicUrl;

      const nuevoItem: UploadedVideo = {
        name: fileName,
        path: filePath,
        url: nuevaUrl,
      };

      setVideosSubidos((prev) => [nuevoItem, ...prev]);
      await persistirConfig(nuevaUrl, overlayOpacity);
    } catch (err: any) {
      setErrorMsg(
        `No se pudo subir el video: ${err?.message || 'verifica permisos y límite de tamaño del bucket "servicios" en Supabase Storage.'}`
      );
    } finally {
      setSubiendo(false);
    }
  };

  const handleSeleccionarVideo = async (url: string) => {
    setHeroVideoUrl(url);
    setUrlManual(url);
    await persistirConfig(url, overlayOpacity);
  };

  const handleEliminarVideo = async (video: UploadedVideo) => {
    if (!confirm(`¿Eliminar el video "${video.name}" del almacenamiento?`)) return;
    setErrorMsg(null);
    try {
      const { error } = await supabase.storage.from('servicios').remove([video.path]);
      if (error) throw error;

      setVideosSubidos((prev) => prev.filter((v) => v.path !== video.path));

      if (heroVideoUrl === video.url) {
        await persistirConfig(null, overlayOpacity);
      } else {
        mostrarOk('Video eliminado de la biblioteca.');
      }
    } catch (err: any) {
      setErrorMsg('Error al eliminar video: ' + (err?.message || 'Error desconocido'));
    }
  };

  const handleAplicarUrlManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const limpia = urlManual.trim();
    if (!limpia) return;
    await persistirConfig(limpia, overlayOpacity);
  };

  const handleQuitarVideo = async () => {
    await persistirConfig(null, overlayOpacity);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#2D2928]">
            Estilo y Video del Hero
          </h2>
          <p className="text-xs text-[#6E6563]">
            Personaliza el video de fondo del encabezado principal de la página pública
          </p>
        </div>

        <button
          type="button"
          onClick={cargarEstiloYVideos}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] hover:bg-[#FCECE8] text-[#8C4A3E] text-xs font-semibold transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCwIcon className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Alertas */}
      {mensajeOk && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensajeOk}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Vista Previa en Vivo del Hero */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#F3E6E3] bg-[#FDF9F8] flex items-center justify-between">
          <span className="text-xs font-bold text-[#2D2928] flex items-center gap-2">
            <VideoIcon className="w-4 h-4 text-[#E5988B]" />
            Vista Previa del Encabezado (Hero)
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FCECE8] text-[#8C4A3E]">
            {heroVideoUrl ? 'Con video de fondo' : 'Fondo blanco clásico'}
          </span>
        </div>

        <div
          className={`relative overflow-hidden min-h-[220px] sm:min-h-[260px] flex items-center p-6 sm:p-8 ${
            heroVideoUrl ? 'bg-[#2D2928]' : 'bg-[#FFFFFF]'
          }`}
        >
          {heroVideoUrl && (
            <>
              <video
                key={heroVideoUrl}
                src={heroVideoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-[#2D2928] pointer-events-none"
                style={{ opacity: overlayOpacity }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D2928]/60 via-transparent to-[#2D2928]/20 pointer-events-none" />
            </>
          )}

          <div className="relative z-10 max-w-xl">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border mb-2.5 ${
                heroVideoUrl
                  ? 'bg-white/90 text-[#8C4A3E] border-white/60'
                  : 'bg-[#FCECE8] text-[#8C4A3E] border-[#E5988B]/40'
              }`}
            >
              <SparklesIcon className="w-3 h-3 text-[#8C4A3E]" />
              <span>Bienvenida a {STUDIO_CONFIG.name}</span>
            </div>
            <h3
              className={`text-xl sm:text-2xl font-serif font-bold leading-tight ${
                heroVideoUrl ? 'text-white' : 'text-[#2D2928]'
              }`}
            >
              Cuidado profesional y diseño exclusivo para tus uñas
            </h3>
            <p
              className={`text-xs mt-1.5 leading-relaxed ${
                heroVideoUrl ? 'text-white/90' : 'text-[#6E6563]'
              }`}
            >
              Reserva tu turno online de forma rápida y sencilla.
            </p>
          </div>
        </div>
      </div>

      {/* Controles de Carga, URL y Opacidad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subir Video o Pegar URL */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-sm font-serif font-bold text-[#2D2928] mb-1">
              1. Subir un Video Nuevo
            </h3>
            <p className="text-xs text-[#6E6563] mb-3">
              Selecciona un archivo <strong>.mp4</strong> o <strong>.webm</strong> (recomendado: video corto horizontal en bucle, sin audio).
            </p>

            <label className="block">
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                disabled={subiendo || guardando}
                onChange={handleSubirVideo}
                className="w-full text-xs text-[#6E6563] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-[#E5988B]/40 file:text-xs file:font-semibold file:bg-[#FCECE8] file:text-[#8C4A3E] hover:file:bg-[#E5988B] hover:file:text-white disabled:opacity-50"
              />
            </label>

            {subiendo && (
              <div className="mt-2.5 flex items-center gap-2 text-xs text-[#8C4A3E] font-semibold">
                <div className="w-3.5 h-3.5 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
                <span>Subiendo video a Supabase Storage...</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#F3E6E3]">
            <h3 className="text-sm font-serif font-bold text-[#2D2928] mb-1">
              2. O pegar URL directa de un video
            </h3>
            <p className="text-xs text-[#6E6563] mb-2.5">
              También puedes usar un enlace directo a un archivo <code>.mp4</code> o <code>.webm</code>.
            </p>
            <form onSubmit={handleAplicarUrlManual} className="flex gap-2">
              <input
                type="url"
                placeholder="https://ejemplo.com/video-salon.mp4"
                value={urlManual}
                onChange={(e) => setUrlManual(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-xs text-[#2D2928]"
              />
              <button
                type="submit"
                disabled={guardando || !urlManual.trim()}
                className="px-4 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-50 text-white text-xs font-semibold transition-colors shrink-0"
              >
                Aplicar URL
              </button>
            </form>
          </div>
        </div>

        {/* Ajustes de Contraste y Acciones */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-sm font-serif font-bold text-[#2D2928]">
                  Oscuridad del velo sobre el video
                </h3>
                <span className="text-xs font-bold text-[#8C4A3E] bg-[#FCECE8] px-2.5 py-0.5 rounded-full">
                  {Math.round(overlayOpacity * 100)}%
                </span>
              </div>
              <p className="text-xs text-[#6E6563] mb-3">
                Ajusta el contraste para que los títulos del Hero siempre se lean con claridad sobre tu video.
              </p>
              <input
                type="range"
                min={0.15}
                max={0.75}
                step={0.05}
                value={overlayOpacity}
                onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                className="w-full accent-[#E5988B]"
              />
              <div className="flex justify-between text-[10px] text-[#6E6563] mt-1">
                <span>Más luminoso (15%)</span>
                <span>Más oscuro (75%)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#F3E6E3] flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={guardando || !heroVideoUrl}
              onClick={handleQuitarVideo}
              className="px-4 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] hover:bg-red-50 hover:border-red-200 text-[#6E6563] hover:text-red-600 disabled:opacity-40 text-xs font-semibold transition-colors"
            >
              Quitar Video (Usar Fondo Blanco)
            </button>

            <button
              type="button"
              disabled={guardando}
              onClick={() => persistirConfig(heroVideoUrl, overlayOpacity)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-50 text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              <CheckIcon className="w-3.5 h-3.5" />
              {guardando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </div>

      {/* Biblioteca de Videos Subidos */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F3E6E3] bg-[#FDF9F8] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-serif font-bold text-[#2D2928]">
              Biblioteca de Videos Subidos
            </h3>
            <p className="text-[11px] text-[#6E6563]">
              Haz clic en cualquier video para activarlo instantáneamente como fondo del Hero
            </p>
          </div>
          <span className="text-xs font-semibold text-[#8C4A3E]">
            {videosSubidos.length} {videosSubidos.length === 1 ? 'video' : 'videos'}
          </span>
        </div>

        <div className="p-5">
          {cargando ? (
            <div className="py-8 text-center text-xs text-[#6E6563] flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
              Cargando biblioteca de videos...
            </div>
          ) : videosSubidos.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-[#F3E6E3] bg-[#FDF9F8]">
              <VideoIcon className="w-7 h-7 text-[#E5988B] mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#2D2928]">
                Aún no subiste videos a tu biblioteca
              </p>
              <p className="text-[11px] text-[#6E6563] mt-0.5">
                Sube un archivo .mp4 o .webm arriba y aparecerá aquí para seleccionarlo cuando quieras.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videosSubidos.map((video) => {
                const esActivo = heroVideoUrl === video.url;

                return (
                  <div
                    key={video.path}
                    className={`rounded-2xl border overflow-hidden transition-all flex flex-col justify-between ${
                      esActivo
                        ? 'border-[#E5988B] bg-[#FCECE8]/50 ring-1 ring-[#E5988B]'
                        : 'border-[#F3E6E3] bg-[#FFFFFF] hover:border-[#E5988B]/60'
                    }`}
                  >
                    <div className="relative aspect-video bg-[#2D2928] overflow-hidden">
                      <video
                        src={video.url}
                        muted
                        loop
                        playsInline
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                        className="w-full h-full object-cover"
                      />
                      {esActivo && (
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#E5988B] text-white text-[10px] font-bold shadow-xs">
                          ✓ Activo en Hero
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-medium text-[#2D2928] truncate"
                        title={video.name}
                      >
                        {video.name}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={guardando || esActivo}
                          onClick={() => handleSeleccionarVideo(video.url)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                            esActivo
                              ? 'bg-[#FCECE8] text-[#8C4A3E] cursor-default'
                              : 'bg-[#E5988B] hover:bg-[#D68274] text-white'
                          }`}
                        >
                          {esActivo ? 'Seleccionado' : 'Usar'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEliminarVideo(video)}
                          className="p-1.5 rounded-lg border border-[#F3E6E3] hover:bg-red-50 hover:border-red-200 text-[#6E6563] hover:text-red-600 transition-colors"
                          title="Eliminar video"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
