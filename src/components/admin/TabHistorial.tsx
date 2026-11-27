'use client';

import React, { useState, useEffect } from 'react';
import { Turno, Profesional } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatShortDate, formatTimeOnly } from '@/lib/date-utils';
import {
  CalendarIcon,
  SearchIcon,
  RefreshCwIcon,
} from '@/components/icons';

interface Props {
  profesionales: Profesional[];
}

export default function TabHistorial({ profesionales }: Props) {
  const [historial, setHistorial] = useState<Turno[]>([]);
  const [cargando, setCargando] = useState(true);

  // Filtros
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [filtroProfesional, setFiltroProfesional] = useState('todos');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    setCargando(true);
    try {
      const { data, error } = await supabase
        .from('turnos')
        .select(`
          *,
          cliente:clientes(*),
          profesional:profesionales(*),
          servicio:servicios(*)
        `)
        .eq('estado', 'completado')
        .order('fecha_hora', { ascending: false });

      if (error) throw error;
      setHistorial(data || []);
    } catch (err: any) {
      console.error('Error al cargar historial:', err);
    } finally {
      setCargando(false);
    }
  };

  const historialFiltrado = historial.filter((item) => {
    // Profesional
    if (filtroProfesional !== 'todos' && item.profesional_id !== Number(filtroProfesional)) {
      return false;
    }

    // Fecha desde
    const fechaItem = item.fecha_hora.slice(0, 10);
    if (fechaDesde && fechaItem < fechaDesde) return false;
    if (fechaHasta && fechaItem > fechaHasta) return false;

    // Buscador cliente
    if (busquedaCliente.trim()) {
      const q = busquedaCliente.toLowerCase();
      const nombre = (item.cliente?.nombre || '').toLowerCase();
      const apellido = (item.cliente?.apellido || '').toLowerCase();
      const dni = (item.cliente?.dni || '').toLowerCase();
      const servicio = (item.servicio?.nombre || '').toLowerCase();
      if (!nombre.includes(q) && !apellido.includes(q) && !dni.includes(q) && !servicio.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const totalRecaudado = historialFiltrado.reduce(
    (acc, item) => acc + Number(item.precio_cobrado || 0),
    0
  );

  return (
    <div className="space-y-6">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Historial de Trabajos Realizados
          </h2>
          <p className="text-xs text-stone-500">
            Registro histórico de todos los turnos finalizados y atendidos en el salón
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
            <span className="text-emerald-700 block text-[10px] uppercase font-bold">
              Total Trabajos Filtrados
            </span>
            <span className="font-serif text-base font-extrabold text-emerald-900">
              {formatCurrency(totalRecaudado)} ({historialFiltrado.length} servicios)
            </span>
          </div>

          <button
            onClick={cargarHistorial}
            disabled={cargando}
            className="p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 shadow-xs"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center gap-3">
        {/* Búsqueda */}
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Buscar por cliente, DNI o servicio..."
            value={busquedaCliente}
            onChange={(e) => setBusquedaCliente(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-rose-400"
          />
          <SearchIcon className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
        </div>

        {/* Profesional */}
        <select
          value={filtroProfesional}
          onChange={(e) => setFiltroProfesional(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 font-medium"
        >
          <option value="todos">Todas las Profesionales</option>
          {profesionales.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} {p.apellido}
            </option>
          ))}
        </select>

        {/* Rango de Fechas */}
        <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
          <span>Desde:</span>
          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50"
          />
          <span>Hasta:</span>
          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50"
          />
          {(fechaDesde || fechaHasta || busquedaCliente || filtroProfesional !== 'todos') && (
            <button
              onClick={() => {
                setFechaDesde('');
                setFechaHasta('');
                setBusquedaCliente('');
                setFiltroProfesional('todos');
              }}
              className="text-xs text-stone-400 hover:text-stone-700 underline ml-1"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Historial */}
      {cargando ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-stone-200 flex items-center justify-center gap-2">
          <div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-stone-600">Cargando historial...</span>
        </div>
      ) : historialFiltrado.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-stone-300">
          <CalendarIcon className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-stone-700">No hay trabajos completados con los filtros actuales.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px] border-b border-stone-200">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">DNI / Tel</th>
                  <th className="py-3 px-4">Servicio Realizado</th>
                  <th className="py-3 px-4">Profesional</th>
                  <th className="py-3 px-4">Método Cobro</th>
                  <th className="py-3 px-4 text-right">Monto Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {historialFiltrado.map((item) => (
                  <tr key={item.id} className="hover:bg-rose-50/20">
                    <td className="py-3 px-4 font-medium text-stone-800">
                      <div>{formatShortDate(item.fecha_hora)}</div>
                      <div className="text-[10px] text-stone-400">{formatTimeOnly(item.fecha_hora)} hs</div>
                    </td>

                    <td className="py-3 px-4 font-bold text-stone-900">
                      {item.cliente?.nombre} {item.cliente?.apellido}
                    </td>

                    <td className="py-3 px-4 text-stone-500 text-[11px]">
                      <div>DNI: {item.cliente?.dni}</div>
                      <div>{item.cliente?.telefono}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-semibold text-stone-800 block">
                        {item.servicio?.nombre}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        {item.servicio?.categoria || 'Manicuría'}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-medium text-stone-800">
                      {item.profesional?.nombre} {item.profesional?.apellido}
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-100 text-stone-700">
                        {item.metodo_pago}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-serif font-extrabold text-stone-900 text-sm">
                      {formatCurrency(item.precio_cobrado)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
