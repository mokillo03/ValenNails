import React from 'react';
import { ClockIcon, PhoneIcon, SparklesIcon, MapPinIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

interface HeroProps {
  heroVideoUrl?: string | null;
  overlayOpacity?: number;
}

export default function Hero({ heroVideoUrl, overlayOpacity = 0.45 }: HeroProps) {
  const tieneVideo = Boolean(heroVideoUrl && heroVideoUrl.trim().length > 0);

  return (
    <div
      className={`relative overflow-hidden border-b border-[#F3E6E3] ${
        tieneVideo
          ? 'bg-[#2D2928] min-h-[360px] sm:min-h-[420px] flex items-center'
          : 'bg-[#FFFFFF]'
      }`}
    >
      {/* Video de fondo configurado desde el panel Admin > Estilo */}
      {tieneVideo && (
        <>
          <video
            key={heroVideoUrl}
            src={heroVideoUrl!}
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

      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          tieneVideo ? 'py-12 sm:py-16' : 'py-8 sm:py-10'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          
          {/* Identidad y bienvenida acogedora */}
          <div className="max-w-2xl">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border mb-3 ${
                tieneVideo
                  ? 'bg-white/90 text-[#8C4A3E] border-white/60 backdrop-blur-xs shadow-xs'
                  : 'bg-[#FCECE8] text-[#8C4A3E] border-[#E5988B]/40'
              }`}
            >
              <SparklesIcon className="w-3.5 h-3.5 text-[#8C4A3E]" />
              <span>Bienvenida a {STUDIO_CONFIG.name}</span>
            </div>
            <h1
              className={`text-2xl sm:text-4xl font-serif font-bold tracking-tight leading-tight ${
                tieneVideo ? 'text-white drop-shadow-xs' : 'text-[#2D2928]'
              }`}
            >
              Cuidado profesional y diseño exclusivo para tus uñas
            </h1>
            <p
              className={`text-sm sm:text-base mt-2 leading-relaxed ${
                tieneVideo ? 'text-white/90 drop-shadow-xs' : 'text-[#6E6563]'
              }`}
            >
              Reserva tu turno online de forma rápida y sencilla. Elige tu tratamiento favorito, selecciona a tu profesional y consulta los horarios disponibles en tiempo real.
            </p>
          </div>

          {/* Tarjetas informativas con bordes suaves */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-3 text-xs shrink-0">
            <div
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border ${
                tieneVideo
                  ? 'bg-white/95 backdrop-blur-md border-white/70 shadow-sm'
                  : 'bg-[#FDF9F8] border-[#F3E6E3]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCECE8] text-[#8C4A3E] flex items-center justify-center shrink-0">
                <ClockIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-[#2D2928]">Horarios</span>
                <span className="text-[#6E6563]">Lun a Sáb • 09 a 20 hs</span>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border ${
                tieneVideo
                  ? 'bg-white/95 backdrop-blur-md border-white/70 shadow-sm'
                  : 'bg-[#FDF9F8] border-[#F3E6E3]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCECE8] text-[#8C4A3E] flex items-center justify-center shrink-0">
                <PhoneIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-[#2D2928]">WhatsApp</span>
                <span className="text-[#6E6563]">{STUDIO_CONFIG.phone}</span>
              </div>
            </div>

            <a
              href={STUDIO_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir ubicación en Google Maps"
              className={`group flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-colors cursor-pointer ${
                tieneVideo
                  ? 'bg-white/95 backdrop-blur-md border-white/70 hover:border-[#E5988B] hover:bg-[#FCECE8] shadow-sm'
                  : 'bg-[#FDF9F8] border-[#F3E6E3] hover:border-[#E5988B] hover:bg-[#FCECE8]/60'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCECE8] group-hover:bg-[#E5988B] text-[#8C4A3E] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <MapPinIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-[#2D2928] group-hover:text-[#8C4A3E] transition-colors">
                  Ubicación ↗
                </span>
                <span className="text-[#6E6563] group-hover:underline">
                  {STUDIO_CONFIG.address}
                </span>
              </div>
            </a>
          </div>

        </div>
      </div>
    </div>
  );
}
