'use client';

import React, { useState } from 'react';
import { Servicio } from '@/types/database';
import { formatCurrency } from '@/lib/date-utils';
import { SparklesIcon, ClockIcon, CalendarIcon } from '@/components/icons';

interface Props {
  servicios: Servicio[];
  onSeleccionarServicio?: (servicio: Servicio) => void;
}

const DEFAULT_IMAGES: Record<string, string> = {
  semipermanente: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
  esculpidas: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=800&q=80',
  kapping: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80',
  art: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
  spa: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=800&q=80',
  default: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
};

function getImageForServicio(servicio: Servicio): string {
  if (servicio.foto_url && servicio.foto_url.trim().length > 0) {
    return servicio.foto_url;
  }
  const cat = (servicio.categoria || '').toLowerCase();
  for (const key of Object.keys(DEFAULT_IMAGES)) {
    if (cat.includes(key)) return DEFAULT_IMAGES[key];
  }
  return DEFAULT_IMAGES.default;
}

export default function CatalogoServicios({ servicios, onSeleccionarServicio }: Props) {
  // Extraer categorías únicas
  const categorias = ['Todos', ...Array.from(new Set(servicios.map((s) => s.categoria).filter(Boolean)))];
  const [categoriaActiva, setCategoriaActiva] = useState('Todos');

  const serviciosFiltrados = servicios.filter((s) => {
    if (!s.activo) return false;
    if (categoriaActiva === 'Todos') return true;
    return s.categoria === categoriaActiva;
  });

  const handleReservarClick = (servicio: Servicio) => {
    if (onSeleccionarServicio) {
      onSeleccionarServicio(servicio);
    }
    const elem = document.getElementById('reservar');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="servicios" className="py-16 sm:py-24 bg-white/70 border-y border-rose-100/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Encabezado de Sección */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold uppercase tracking-wider mb-3">
            <SparklesIcon className="w-3.5 h-3.5" />
            Nuestra Carta
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Servicios Exclusivos
          </h2>
          <p className="mt-3 text-stone-600 text-sm sm:text-base leading-relaxed">
            Técnicas avanzadas, materiales de primera calidad y dedicación en cada detalle para realzar la belleza natural de tus manos.
          </p>
        </div>

        {/* Filtros por Categoría */}
        {categorias.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  categoriaActiva === cat
                    ? 'bg-rose-500 text-white shadow-sm shadow-rose-200'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Grid de Tarjetas de Servicios */}
        {serviciosFiltrados.length === 0 ? (
          <div className="text-center py-12 bg-[#FAF7F5] rounded-3xl border border-dashed border-rose-200 max-w-md mx-auto">
            <SparklesIcon className="w-8 h-8 text-rose-300 mx-auto mb-2" />
            <p className="text-stone-600 font-medium text-sm">
              No hay servicios disponibles en esta categoría por el momento.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {serviciosFiltrados.map((servicio) => {
              const imgUrl = getImageForServicio(servicio);

              return (
                <div
                  key={servicio.id}
                  className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-rose-100/80 shadow-sm hover:shadow-xl hover:shadow-rose-100/50 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Foto con badge de categoría */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={imgUrl}
                      alt={servicio.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-stone-800 text-[11px] font-semibold tracking-wide uppercase shadow-sm">
                        {servicio.categoria || 'Manicuría'}
                      </span>
                    </div>
                  </div>

                  {/* Contenido */}
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-serif text-lg font-bold text-stone-900 group-hover:text-rose-600 transition-colors">
                          {servicio.nombre}
                        </h3>
                      </div>

                      <p className="text-stone-500 text-xs sm:text-sm line-clamp-3 leading-relaxed mb-4">
                        {servicio.descripcion || 'Servicio profesional realizado con instrumental esterilizado e insumos de primer nivel.'}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-rose-50 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-stone-400 text-xs mb-1">
                          <ClockIcon className="w-3.5 h-3.5 text-rose-400" />
                          <span>{servicio.duracion || 60} min aprox.</span>
                        </div>
                        <span className="font-serif text-xl font-extrabold text-stone-900">
                          {formatCurrency(servicio.precio)}
                        </span>
                      </div>

                      <button
                        onClick={() => handleReservarClick(servicio)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-700 hover:text-white text-xs font-semibold transition-all shadow-sm"
                      >
                        <CalendarIcon className="w-3.5 h-3.5" />
                        Reservar
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
