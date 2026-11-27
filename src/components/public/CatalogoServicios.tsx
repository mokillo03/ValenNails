'use client';

import React, { useState } from 'react';
import { Servicio } from '@/types/database';
import { formatCurrency } from '@/lib/date-utils';
import { ClockIcon, CalendarIcon, SparklesIcon } from '@/components/icons';

interface Props {
  servicios: Servicio[];
  onSeleccionarServicio?: (servicio: Servicio) => void;
}

export default function CatalogoServicios({ servicios, onSeleccionarServicio }: Props) {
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
    <section id="servicios" className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-xs overflow-hidden">
      {/* Header de sección */}
      <div className="p-6 sm:p-8 border-b border-[#F3E6E3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCECE8] text-[#8C4A3E] mb-1.5">
            Nuestros Tratamientos
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2D2928]">
            Catálogo de Servicios
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6563] mt-0.5">
            Conoce nuestros servicios de manicuría, tiempos estimados y valores actuales
          </p>
        </div>

        {/* Filtros por categoría */}
        {categorias.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  categoriaActiva === cat
                    ? 'bg-[#E5988B] text-white shadow-2xs'
                    : 'bg-[#FDF9F8] text-[#6E6563] border border-[#F3E6E3] hover:bg-[#FCECE8] hover:text-[#8C4A3E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid de servicios con imágenes 4:3 */}
      <div className="p-6 sm:p-8">
        {serviciosFiltrados.length === 0 ? (
          <div className="text-center py-10 text-sm text-[#6E6563]">
            No hay servicios registrados en esta categoría.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviciosFiltrados.map((servicio) => {
              const hasFoto = Boolean(servicio.foto_url && servicio.foto_url.trim().length > 0);

              return (
                <div
                  key={servicio.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#F3E6E3] bg-[#FFFFFF] overflow-hidden shadow-2xs hover:shadow-md hover:border-[#E5988B]/60 transition-all"
                >
                  <div>
                    {/* Imagen formato 4:3 o Placeholder elegante en #FCECE8 */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FCECE8] border-b border-[#F3E6E3]">
                      {hasFoto ? (
                        <img
                          src={servicio.foto_url!}
                          alt={servicio.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#8C4A3E] p-4 text-center">
                          <div className="w-12 h-12 rounded-2xl bg-white/80 flex items-center justify-center mb-2 shadow-2xs">
                            <SparklesIcon className="w-6 h-6 text-[#E5988B]" />
                          </div>
                          <span className="font-serif text-xs font-semibold text-[#8C4A3E]">
                            Vaalen Nails
                          </span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FCECE8]/95 text-[#8C4A3E] border border-[#E5988B]/40 shadow-2xs">
                          {servicio.categoria || 'Manicuría'}
                        </span>
                      </div>
                    </div>

                    {/* Texto */}
                    <div className="p-5 pb-3">
                      <h3 className="text-base font-serif font-bold text-[#2D2928] leading-snug mb-1.5">
                        {servicio.nombre}
                      </h3>
                      <p className="text-xs text-[#6E6563] line-clamp-2 leading-relaxed">
                        {servicio.descripcion || 'Servicio profesional de manicuría con productos de primera calidad.'}
                      </p>
                    </div>
                  </div>

                  {/* Pie de tarjeta */}
                  <div className="px-5 pb-5 pt-3 border-t border-[#F3E6E3]/60 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-serif font-bold text-[#2D2928] block">
                        {formatCurrency(servicio.precio)}
                      </span>
                      <span className="text-[11px] text-[#6E6563] flex items-center gap-1">
                        <ClockIcon className="w-3 h-3 text-[#E5988B]" />
                        {servicio.duracion || 60} min
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleReservarClick(servicio)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white text-xs font-semibold shadow-2xs transition-colors"
                    >
                      <CalendarIcon className="w-3.5 h-3.5" />
                      Reservar
                    </button>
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
