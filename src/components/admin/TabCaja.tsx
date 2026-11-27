'use client';

import React, { useState, useEffect } from 'react';
import { MovimientoCaja, TipoMovimiento } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatShortDate } from '@/lib/date-utils';
import {
  DollarSignIcon,
  PlusIcon,
  TrashIcon,
  ArrowUpRightIcon,
  ArrowDownLeftIcon,
  RefreshCwIcon,
} from '@/components/icons';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export default function TabCaja() {
  const [mesSeleccionado, setMesSeleccionado] = useState<number>(10);
  const [anioSeleccionado, setAnioSeleccionado] = useState<number>(2026);

  const [movimientos, setMovimientos] = useState<MovimientoCaja[]>([]);
  const [cargando, setCargando] = useState(true);

  const [modalNuevoMov, setModalNuevoMov] = useState(false);
  const [nuevoMov, setNuevoMov] = useState({
    tipo: 'egreso' as TipoMovimiento,
    concepto: '',
    monto: 0,
    metodo_pago: 'efectivo' as 'efectivo' | 'transferencia' | 'tarjeta',
    fecha: '2026-11-27',
  });
  const [guardandoMov, setGuardandoMov] = useState(false);

  useEffect(() => {
    const d = new Date();
    setMesSeleccionado(d.getMonth());
    setAnioSeleccionado(d.getFullYear());
    setNuevoMov((prev) => ({ ...prev, fecha: d.toISOString().slice(0, 10) }));
  }, []);

  useEffect(() => {
    const cargarMovimientos = async () => {
      setCargando(true);
      try {
        const mesFormatted = String(mesSeleccionado + 1).padStart(2, '0');
        const startOfMonth = `${anioSeleccionado}-${mesFormatted}-01T00:00:00-03:00`;
        const lastDay = new Date(anioSeleccionado, mesSeleccionado + 1, 0).getDate();
        const endOfMonth = `${anioSeleccionado}-${mesFormatted}-${String(lastDay).padStart(2, '0')}T23:59:59-03:00`;

        const { data, error } = await supabase
          .from('movimientos_caja')
          .select('*')
          .gte('fecha', startOfMonth)
          .lte('fecha', endOfMonth)
          .order('fecha', { ascending: false });

        if (error) throw error;
        setMovimientos(data || []);
      } catch (err: any) {
        console.error('Error al cargar movimientos de caja:', err);
      } finally {
        setCargando(false);
      }
    };

    cargarMovimientos();
  }, [mesSeleccionado, anioSeleccionado]);

  const refrescarMovimientos = async () => {
    setCargando(true);
    try {
      const mesFormatted = String(mesSeleccionado + 1).padStart(2, '0');
      const startOfMonth = `${anioSeleccionado}-${mesFormatted}-01T00:00:00-03:00`;
      const lastDay = new Date(anioSeleccionado, mesSeleccionado + 1, 0).getDate();
      const endOfMonth = `${anioSeleccionado}-${mesFormatted}-${String(lastDay).padStart(2, '0')}T23:59:59-03:00`;

      const { data, error } = await supabase
        .from('movimientos_caja')
        .select('*')
        .gte('fecha', startOfMonth)
        .lte('fecha', endOfMonth)
        .order('fecha', { ascending: false });

      if (error) throw error;
      setMovimientos(data || []);
    } catch (err: any) {
      console.error('Error al cargar movimientos de caja:', err);
    } finally {
      setCargando(false);
    }
  };

  const handleCrearMovimiento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMov.concepto.trim() || nuevoMov.monto <= 0) {
      alert('Por favor ingresa un concepto y un monto válido mayor a 0');
      return;
    }

    setGuardandoMov(true);
    try {
      const fechaISO = `${nuevoMov.fecha}T12:00:00-03:00`;
      const { data, error } = await supabase
        .from('movimientos_caja')
        .insert({
          tipo: nuevoMov.tipo,
          concepto: nuevoMov.concepto.trim(),
          monto: Number(nuevoMov.monto),
          metodo_pago: nuevoMov.metodo_pago,
          fecha: fechaISO,
          turno_id: null,
        })
        .select()
        .single();

      if (error) throw error;

      setMovimientos((prev) => [data, ...prev]);
      setModalNuevoMov(false);
      setNuevoMov({
        tipo: 'egreso',
        concepto: '',
        monto: 0,
        metodo_pago: 'efectivo',
        fecha: new Date().toISOString().slice(0, 10),
      });
    } catch (err: any) {
      alert('Error al guardar movimiento: ' + err.message);
    } finally {
      setGuardandoMov(false);
    }
  };

  const handleEliminarMovimiento = async (id: number) => {
    if (!confirm('¿Estás segura de eliminar este movimiento de caja?')) return;
    try {
      const { error } = await supabase.from('movimientos_caja').delete().eq('id', id);
      if (error) throw error;
      setMovimientos((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      alert('Error al eliminar: ' + err.message);
    }
  };

  const totalIngresos = movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const totalEgresos = movimientos
    .filter((m) => m.tipo === 'egreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const balanceNeto = totalIngresos - totalEgresos;

  const totalEfectivo = movimientos
    .filter((m) => m.metodo_pago === 'efectivo' && m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const totalTransferencia = movimientos
    .filter((m) => m.metodo_pago === 'transferencia' && m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const totalTarjeta = movimientos
    .filter((m) => m.metodo_pago === 'tarjeta' && m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  return (
    <div className="space-y-5">
      
      {/* Encabezado y Selectores de Período */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Caja y Finanzas Mensuales
          </h2>
          <p className="text-xs text-slate-500">
            Control de ingresos por servicios, gastos operativos y balance neto
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mesSeleccionado}
            onChange={(e) => setMesSeleccionado(Number(e.target.value))}
            className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-slate-900"
          >
            {MESES.map((nombreMes, idx) => (
              <option key={nombreMes} value={idx}>
                {nombreMes}
              </option>
            ))}
          </select>

          <select
            value={anioSeleccionado}
            onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
            className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-slate-900"
          >
            {[2024, 2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            onClick={refrescarMovimientos}
            disabled={cargando}
            className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalNuevoMov(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Registrar Movimiento
          </button>
        </div>
      </div>

      {/* KPI Cards de Finanzas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 block">
              Total Ingresos
            </span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {formatCurrency(totalIngresos)}
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Turnos completados e ingresos manuales
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <ArrowUpRightIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-red-700 block">
              Total Egresos
            </span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {formatCurrency(totalEgresos)}
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Insumos, alquiler y gastos
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
            <ArrowDownLeftIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-lg bg-slate-900 text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
              Balance Neto ({MESES[mesSeleccionado]})
            </span>
            <span className={`text-2xl font-bold mt-1 block ${balanceNeto >= 0 ? 'text-white' : 'text-red-400'}`}>
              {formatCurrency(balanceNeto)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Resultado neto del mes
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center border border-slate-700">
            <DollarSignIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Desglose por Método de Pago */}
      <div className="bg-white rounded-lg p-5 border border-slate-200">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Desglose de Ingresos por Método de Pago ({MESES[mesSeleccionado]} {anioSeleccionado})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 font-medium block">Efectivo:</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">
              {formatCurrency(totalEfectivo)}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 font-medium block">Transferencia / Mercado Pago:</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">
              {formatCurrency(totalTransferencia)}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 font-medium block">Tarjeta de Débito / Crédito:</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">
              {formatCurrency(totalTarjeta)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Cronológica de Movimientos */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-slate-900 text-sm">
            Movimientos de {MESES[mesSeleccionado]} {anioSeleccionado} ({movimientos.length})
          </h3>
        </div>

        {cargando ? (
          <div className="p-10 text-center text-xs text-slate-600 font-medium flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
            Cargando registros de caja...
          </div>
        ) : movimientos.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-xs">
            No hay movimientos registrados en este mes.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4">Origen</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {movimientos.map((mov) => {
                  const esIngreso = mov.tipo === 'ingreso';

                  return (
                    <tr key={mov.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {formatShortDate(mov.fecha)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                            esIngreso
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {mov.tipo}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {mov.concepto}
                      </td>

                      <td className="py-3 px-4 uppercase text-[11px] font-medium text-slate-600">
                        {mov.metodo_pago}
                      </td>

                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        {mov.turno_id ? (
                          <span className="text-slate-800 font-semibold">Turno #{mov.turno_id}</span>
                        ) : (
                          <span>Manual</span>
                        )}
                      </td>

                      <td
                        className={`py-3 px-4 text-right font-bold ${
                          esIngreso ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {esIngreso ? '+' : '-'} {formatCurrency(mov.monto)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleEliminarMovimiento(mov.id)}
                          className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Eliminar movimiento"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL REGISTRAR MOVIMIENTO MANUAL */}
      {modalNuevoMov && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCrearMovimiento}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Registrar Movimiento Manual en Caja
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Ingresa los detalles del egreso o ingreso extra del salón.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tipo de Movimiento</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'egreso' })}
                    className={`py-2 rounded-lg font-semibold border transition-all ${
                      nuevoMov.tipo === 'egreso'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Egreso (Gasto)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'ingreso' })}
                    className={`py-2 rounded-lg font-semibold border transition-all ${
                      nuevoMov.tipo === 'ingreso'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Ingreso (Extra)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Concepto / Detalle *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Compra de insumos / esmaltes"
                  value={nuevoMov.concepto}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, concepto: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Monto ($ ARS) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={nuevoMov.monto || ''}
                    onChange={(e) => setNuevoMov({ ...nuevoMov, monto: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Método de Pago</label>
                  <select
                    value={nuevoMov.metodo_pago}
                    onChange={(e) =>
                      setNuevoMov({
                        ...nuevoMov,
                        metodo_pago: e.target.value as 'efectivo' | 'transferencia' | 'tarjeta',
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-medium text-slate-900"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia / MP</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={nuevoMov.fecha}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, fecha: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-medium text-slate-900"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalNuevoMov(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoMov}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
              >
                {guardandoMov ? 'Guardando...' : 'Guardar Movimiento'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
