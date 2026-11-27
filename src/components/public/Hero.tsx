import React from 'react';
import { SparklesIcon, CalendarIcon, WhatsAppIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Hero() {
  const whatsappUrl = `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    '¡Hola ValenNails! Quiero consultar por disponibilidad y servicios.'
  )}`;

  return (
    <section className="relative overflow-hidden pt-10 pb-20 lg:pt-16 lg:pb-24 bg-gradient-to-b from-[#FFF0F6] via-[#FFF7FA] to-[#FFF7FA]">
      {/* Elementos decorativos de fondo en rosa pastel */}
      <div className="absolute -top-10 right-1/4 -z-10 w-[28rem] h-[28rem] bg-pink-200/50 rounded-full blur-3xl" />
      <div className="absolute top-1/3 -left-10 -z-10 w-80 h-80 bg-rose-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-10 -z-10 w-72 h-72 bg-pink-100/70 rounded-full blur-2xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Columna de texto */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-100/90 border border-pink-200 text-pink-700 text-xs font-bold tracking-wide shadow-2xs">
              <SparklesIcon className="w-3.5 h-3.5 text-pink-500" />
              <span>Experiencia Premium en Cuidado & Belleza</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight text-pink-950 leading-[1.15]">
              Tus uñas, tu estilo, <br />
              <span className="bg-gradient-to-r from-pink-500 via-rose-400 to-pink-400 bg-clip-text text-transparent italic">
                nuestra pasión.
              </span>
            </h1>

            <p className="text-pink-900/75 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              En <strong className="font-bold text-pink-950">{STUDIO_CONFIG.name}</strong> transformamos el cuidado de tus manos en un momento de relajación y arte. Esmaltado semipermanente, esculpidas en gel, kapping y diseños exclusivos con los mejores estándares de bioseguridad.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <a
                href="#reservar"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-pink-400 via-pink-500 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-pink-200/90 active:scale-95 transition-all border border-white/40"
              >
                <CalendarIcon className="w-4 h-4 text-pink-100" />
                Reserva tu Cita Online
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white/90 text-pink-800 font-bold text-sm border border-pink-200 hover:bg-pink-50 hover:border-pink-300 shadow-sm shadow-pink-100/50 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-500" />
                Consultas por WhatsApp
              </a>
            </div>

            {/* Badges de confianza */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-pink-200/70 max-w-lg mx-auto lg:mx-0 text-left">
              <div className="bg-white/60 backdrop-blur-xs p-3 rounded-2xl border border-pink-100 text-center lg:text-left">
                <p className="font-serif text-2xl font-extrabold text-pink-700">+1.500</p>
                <p className="text-xs text-pink-900/70 font-medium mt-0.5">Clientas Felices</p>
              </div>
              <div className="bg-white/60 backdrop-blur-xs p-3 rounded-2xl border border-pink-100 text-center lg:text-left">
                <p className="font-serif text-2xl font-extrabold text-pink-700">100%</p>
                <p className="text-xs text-pink-900/70 font-medium mt-0.5">Esterilización</p>
              </div>
              <div className="bg-white/60 backdrop-blur-xs p-3 rounded-2xl border border-pink-100 text-center lg:text-left">
                <p className="font-serif text-2xl font-extrabold text-pink-700">Top</p>
                <p className="text-xs text-pink-900/70 font-medium mt-0.5">Insumos Premium</p>
              </div>
            </div>
          </div>

          {/* Columna visual / Card estilizada en rosa pastel */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-pink-200/80 bg-gradient-to-br from-pink-200 via-pink-100 to-rose-100 p-3 border-2 border-white">
                <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-pink-100">
                  <img
                    src="https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=80"
                    alt="Manicuría profesional y Nail Art en ValenNails"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                  {/* Overlay gradiente pastel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-950/60 via-transparent to-transparent" />
                  
                  {/* Badge flotante inferior */}
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-pink-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-pink-500">Servicio Destacado</p>
                      <p className="font-serif text-sm font-bold text-pink-950">Kapping Gel & Nail Art Pastel</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-700 font-bold text-xs border border-pink-200">
                      Alta Duración
                    </span>
                  </div>
                </div>
              </div>

              {/* Tag flotante superior */}
              <div className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl shadow-pink-200/60 border border-pink-100 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-400 to-rose-300 text-white flex items-center justify-center shadow-sm shadow-pink-200">
                  <SparklesIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-pink-950">Diseños 100% Personalizados</p>
                  <p className="text-[11px] text-pink-600 font-medium">Soft Gel, Glitters, Pastel & Francesita</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
