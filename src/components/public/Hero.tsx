import React from 'react';
import { ClockIcon, PhoneIcon, SparklesIcon, MapPinIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Hero() {
  return (
    <div className="bg-[#FFFFFF] border-b border-[#F3E6E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          
          {/* Identidad y bienvenida acogedora */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FCECE8] text-[#8C4A3E] border border-[#E5988B]/40 mb-3">
              <SparklesIcon className="w-3.5 h-3.5 text-[#8C4A3E]" />
              <span>Bienvenida a {STUDIO_CONFIG.name}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#2D2928] tracking-tight leading-tight">
              Cuidado profesional y diseño exclusivo para tus uñas
            </h1>
            <p className="text-sm sm:text-base text-[#6E6563] mt-2 leading-relaxed">
              Reserva tu turno online de forma rápida y sencilla. Elige tu tratamiento favorito, selecciona a tu profesional y consulta los horarios disponibles en tiempo real.
            </p>
          </div>

          {/* Tarjetas informativas con bordes suaves #F3E6E3 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-3 text-xs shrink-0">
            <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#FDF9F8] border border-[#F3E6E3]">
              <div className="w-9 h-9 rounded-xl bg-[#FCECE8] text-[#8C4A3E] flex items-center justify-center shrink-0">
                <ClockIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-[#2D2928]">Horarios</span>
                <span className="text-[#6E6563]">Lun a Sáb • 09 a 20 hs</span>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#FDF9F8] border border-[#F3E6E3]">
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
              className="group flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#FDF9F8] border border-[#F3E6E3] hover:border-[#E5988B] hover:bg-[#FCECE8]/60 transition-colors cursor-pointer"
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
