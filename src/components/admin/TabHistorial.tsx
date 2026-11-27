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
    if (filtroProfesional !== 'todos' && item.profesional_id !== Number(filtroProfesional)) {
      return false;
    }

    const fechaItem = item.fecha_hora.slice(0, 10);
    if (fechaDesde && fechaItem < fechaDesde) return false;
    if (fechaHasta && fechaItem > fechaHasta) return false;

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
    <div className="space-y-5">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Historial de Trabajos Realizados
          </h2>
          <p className="text-xs text-slate-500">
            Registro histórico de todos los turnos finalizados y atendidos
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs">
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">
              Total Trabajos Filtrados
            </span>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(totalRecaudado)} ({historialFiltrado.length} servicios)
            </span>
          </div>

          <button
            onClick={cargarHistorial}
            disabled={cargando}
            className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Buscar por cliente, DNI o servicio..."
            value={busquedaCliente}
            onChange={(e) => setBusquedaCliente(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <SearchIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </div>

        <select
          value={filtroProfesional}
          onChange={(e) => setFiltroProfesional(e.target.value)}
          className="text-xs px-3 py-2 rounded-md border border-slate-300 bg-white text-slate-800 font-medium"
        >
          <option value="todos">Todas las Profesionales</option>
          {profesionales.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} {p.apellido}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
          <span>Desde:</span>
          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-800"
          />
          <span>Hasta:</span>
          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-800"
          />
          {(fechaDesde || fechaHasta || busquedaCliente || filtroProfesional !== 'todos') && (
            <button
              onClick={() => {
                setFechaDesde('');
                setFechaHasta('');
                setBusquedaCliente('');
                setFiltroProfesional('todos');
              }}
              className="text-xs text-slate-500 hover:text-slate-900 font-semibold underline ml-1"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Historial */}
      {cargando ? (
        <div className="p-10 text-center bg-white rounded-lg border border-slate-200 flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-slate-600">Cargando historial...</span>
        </div>
      ) : historialFiltrado.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-lg border border-slate-200">
          <CalendarIcon className="w-6 h-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">No hay trabajos completados con los filtros actuales.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">DNI / Teléfono</th>
                  <th className="py-3 px-4">Servicio Realizado</th>
                  <th className="py-3 px-4">Profesional</th>
                  <th className="py-3 px-4">Método Cobro</th>
                  <th className="py-3 px-4 text-right">Monto Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {historialFiltrado.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <div>{formatShortDate(item.fecha_hora)}</div>
                      <div className="text-[11px] text-slate-500">{formatTimeOnly(item.fecha_hora)} hs</div>
                    </td>

                    <td className="py-3 px-4 font-bold text-slate-900">
                      {item.cliente?.nombre} {item.cliente?.apellido}
                    </td>

                    <td className="py-3 px-4 text-slate-600 text-[11px]">
                      <div>DNI: {item.cliente?.dni}</div>
                      <div>{item.cliente?.telefono}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900 block">
                        {item.servicio?.nombre}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {item.servicio?.categoria || 'General'}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-medium text-slate-800">
                      {item.profesional?.nombre} {item.profesional?.apellido}
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {item.metodo_pago}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-slate-900 text-sm">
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
