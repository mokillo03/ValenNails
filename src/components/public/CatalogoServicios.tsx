'use client';

import React, { useState } from 'react';
import { Servicio } from '@/types/database';
import { formatCurrency } from '@/lib/date-utils';
import { ClockIcon, CalendarIcon } from '@/components/icons';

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
    <section id="servicios" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header de sección */}
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Catálogo de Servicios Disponibles
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Listado de tratamientos activos con precios y tiempos estimados de atención
          </p>
        </div>

        {/* Filtros por categoría */}
        {categorias.length > 2 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  categoriaActiva === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lista / Grid de servicios */}
      <div className="p-5 sm:p-6">
        {serviciosFiltrados.length === 0 ? (
          <div className="text-center py-8 text-sm text-slate-500">
            No hay servicios registrados en esta categoría.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {serviciosFiltrados.map((servicio) => (
              <div
                key={servicio.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      {servicio.foto_url && (
                        <img
                          src={servicio.foto_url}
                          alt={servicio.nombre}
                          className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 mb-1">
                          {servicio.categoria || 'General'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {servicio.nombre}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                    {servicio.descripcion || 'Servicio profesional de manicuría.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-base font-bold text-slate-900 block">
                      {formatCurrency(servicio.precio)}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <ClockIcon className="w-3 h-3 text-slate-400" />
                      {servicio.duracion || 60} min
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReservarClick(servicio)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    Seleccionar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
