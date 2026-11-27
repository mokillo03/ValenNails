import React from 'react';
import { SparklesIcon, CalendarIcon, WhatsAppIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Hero() {
  const whatsappUrl = `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    '¡Hola ValenNails! Quiero consultar por disponibilidad y servicios.'
  )}`;

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-0 right-1/4 -z-10 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl" />
      <div className="absolute top-1/3 left-10 -z-10 w-72 h-72 bg-amber-100/50 rounded-full blur-2xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Columna de texto */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-100/80 border border-rose-200 text-rose-700 text-xs font-semibold tracking-wide">
              <SparklesIcon className="w-3.5 h-3.5 text-rose-600" />
              <span>Experiencia Premium en Cuidado & Belleza</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight text-stone-900 leading-[1.15]">
              Tus uñas, tu estilo, <br />
              <span className="bg-gradient-to-r from-rose-500 via-rose-600 to-amber-600 bg-clip-text text-transparent italic">
                nuestra pasión.
              </span>
            </h1>

            <p className="text-stone-600 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              En <strong className="font-semibold text-stone-800">{STUDIO_CONFIG.name}</strong> transformamos el cuidado de tus manos en un momento de relajación y arte. Esmaltado semipermanente, esculpidas en gel, kapping y diseños exclusivos con los mejores estándares de bioseguridad.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <a
                href="#reservar"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-stone-900 text-white font-medium text-sm hover:bg-rose-600 shadow-lg shadow-stone-900/10 active:scale-95 transition-all"
              >
                <CalendarIcon className="w-4 h-4 text-rose-300" />
                Reserva tu Cita Online
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-stone-700 font-medium text-sm border border-stone-200/80 hover:bg-rose-50 hover:border-rose-300 shadow-sm transition-all"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-600" />
                Consultas por WhatsApp
              </a>
            </div>

            {/* Badges de confianza */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-rose-100/80 max-w-lg mx-auto lg:mx-0 text-left">
              <div>
                <p className="font-serif text-2xl font-bold text-stone-900">+1.500</p>
                <p className="text-xs text-stone-500 mt-0.5">Clientas Felices</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-stone-900">100%</p>
                <p className="text-xs text-stone-500 mt-0.5">Esterilización Médica</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-stone-900">Top</p>
                <p className="text-xs text-stone-500 mt-0.5">Productos Importados</p>
              </div>
            </div>
          </div>

          {/* Columna visual / Card estilizada */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Marco fotográfico / Card con degradado glam */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-rose-200/60 bg-gradient-to-br from-rose-100 via-stone-100 to-amber-50 p-2 sm:p-3 border border-rose-200/60">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-stone-200">
                  <img
                    src="https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=80"
                    alt="Manicuría profesional y Nail Art en ValenNails"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                  {/* Overlay gradiente */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent" />
                  
                  {/* Badge flotante inferior */}
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-xl p-3.5 shadow-lg border border-white/40 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-600">Servicio Destacado</p>
                      <p className="font-serif text-sm font-bold text-stone-900">Kapping Gel & Nail Art Elegance</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-bold text-xs">
                      Alta Duración
                    </span>
                  </div>
                </div>
              </div>

              {/* Tag flotante superior */}
              <div className="absolute -top-4 -left-4 bg-white rounded-2xl p-3 shadow-xl border border-rose-100 hidden sm:flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center">
                  <SparklesIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-800">Diseños 100% Personalizados</p>
                  <p className="text-[11px] text-stone-500">Freehand, Foil, Glitters & Francesita</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
