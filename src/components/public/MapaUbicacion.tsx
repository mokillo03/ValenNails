import React from 'react';
import { MapPinIcon, ClockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function MapaUbicacion() {
  return (
    <section
      id="ubicacion"
      className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-xs overflow-hidden"
    >
      {/* Cabecera */}
      <div className="p-6 sm:p-8 border-b border-[#F3E6E3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCECE8] text-[#8C4A3E] mb-1.5">
            Cómo Llegar
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2D2928] flex items-center gap-2">
            Nuestra Ubicación
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6563] mt-0.5 flex items-center gap-1.5">
            <MapPinIcon className="w-4 h-4 text-[#E5988B] shrink-0" />
            <span>{STUDIO_CONFIG.address}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF9F8] border border-[#F3E6E3] text-xs text-[#6E6563]">
            <ClockIcon className="w-3.5 h-3.5 text-[#E5988B]" />
            <span>Lun a Sáb • 09:00 a 20:00 hs</span>
          </div>

          <a
            href={STUDIO_CONFIG.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            <MapPinIcon className="w-3.5 h-3.5" />
            Abrir en Google Maps ↗
          </a>
        </div>
      </div>

      {/* Mapa embebido responsivo */}
      <div className="p-4 sm:p-6 bg-[#FDF9F8]">
        <div className="w-full h-[340px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#F3E6E3] bg-[#FCECE8]/40 shadow-2xs">
          <iframe
            title={`Mapa de ubicación de ${STUDIO_CONFIG.name}`}
            src={STUDIO_CONFIG.mapsEmbedUrl}
            className="w-full h-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </section>
  );
}
