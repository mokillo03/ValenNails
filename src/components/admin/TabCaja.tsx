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
    <div className="space-y-6">
      
      {/* Encabezado y Selectores de Período */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-extrabold text-pink-950">
            Caja y Finanzas Mensuales
          </h2>
          <p className="text-xs text-pink-700/80 font-medium">
            Control de ingresos por servicios, gastos del salón y balance neto
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={mesSeleccionado}
            onChange={(e) => setMesSeleccionado(Number(e.target.value))}
            className="text-xs font-bold px-3.5 py-2 rounded-xl border border-pink-200 bg-white text-pink-950 shadow-2xs focus:ring-2 focus:ring-pink-300"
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
            className="text-xs font-bold px-3.5 py-2 rounded-xl border border-pink-200 bg-white text-pink-950 shadow-2xs focus:ring-2 focus:ring-pink-300"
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
            className="p-2 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 text-pink-600 shadow-2xs"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalNuevoMov(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm shadow-pink-200 transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            Registrar Movimiento
          </button>
        </div>
      </div>

      {/* KPI Cards de Finanzas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Ingresos */}
        <div className="p-5 rounded-2xl bg-white border border-pink-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
              Total Ingresos
            </span>
            <span className="font-serif text-2xl font-extrabold text-pink-950 mt-1 block">
              {formatCurrency(totalIngresos)}
            </span>
            <span className="text-[10px] text-pink-500 font-medium block mt-0.5">
              Turnos completados e ingresos extra
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <ArrowUpRightIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Total Egresos */}
        <div className="p-5 rounded-2xl bg-white border border-pink-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block">
              Total Egresos
            </span>
            <span className="font-serif text-2xl font-extrabold text-pink-950 mt-1 block">
              {formatCurrency(totalEgresos)}
            </span>
            <span className="text-[10px] text-pink-500 font-medium block mt-0.5">
              Gastos de insumos, alquiler y servicios
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100">
            <ArrowDownLeftIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Balance Neto en Rosa Pastel */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-pink-400 via-pink-500 to-rose-400 text-white shadow-md shadow-pink-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-pink-100 block">
              Balance Neto ({MESES[mesSeleccionado]})
            </span>
            <span className="font-serif text-2xl font-extrabold mt-1 block text-white">
              {formatCurrency(balanceNeto)}
            </span>
            <span className="text-[10px] text-pink-100 font-medium block mt-0.5">
              Ganancia líquida del período
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs text-white flex items-center justify-center">
            <DollarSignIcon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Desglose por Método de Pago */}
      <div className="bg-white rounded-2xl p-5 border border-pink-200 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-pink-600 mb-3">
          Ingresos por Método de Pago ({MESES[mesSeleccionado]} {anioSeleccionado})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-pink-50/50 border border-pink-100">
            <span className="text-pink-600 font-medium block">Efectivo:</span>
            <span className="font-serif text-lg font-extrabold text-pink-950 mt-0.5 block">
              {formatCurrency(totalEfectivo)}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-pink-50/50 border border-pink-100">
            <span className="text-pink-600 font-medium block">Transferencia / Mercado Pago:</span>
            <span className="font-serif text-lg font-extrabold text-pink-950 mt-0.5 block">
              {formatCurrency(totalTransferencia)}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-pink-50/50 border border-pink-100">
            <span className="text-pink-600 font-medium block">Tarjeta de Débito / Crédito:</span>
            <span className="font-serif text-lg font-extrabold text-pink-950 mt-0.5 block">
              {formatCurrency(totalTarjeta)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Cronológica de Movimientos */}
      <div className="bg-white rounded-2xl border border-pink-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-pink-100 flex items-center justify-between bg-pink-50/30">
          <h3 className="font-serif font-bold text-pink-950 text-sm">
            Movimientos de {MESES[mesSeleccionado]} {anioSeleccionado} ({movimientos.length})
          </h3>
        </div>

        {cargando ? (
          <div className="p-12 text-center text-xs text-pink-600 font-bold flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
            Cargando registros de caja...
          </div>
        ) : movimientos.length === 0 ? (
          <div className="p-12 text-center text-pink-400 font-medium text-xs">
            No hay movimientos registrados en este mes.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-pink-50/80 text-pink-700 uppercase tracking-wider text-[10px] border-b border-pink-200">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4">Origen</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100">
                {movimientos.map((mov) => {
                  const esIngreso = mov.tipo === 'ingreso';

                  return (
                    <tr key={mov.id} className="hover:bg-pink-50/40">
                      <td className="py-3 px-4 text-pink-800 font-semibold">
                        {formatShortDate(mov.fecha)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                            esIngreso
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {mov.tipo}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-bold text-pink-950">
                        {mov.concepto}
                      </td>

                      <td className="py-3 px-4 uppercase text-[11px] font-semibold text-pink-600">
                        {mov.metodo_pago}
                      </td>

                      <td className="py-3 px-4 text-pink-500 text-[11px]">
                        {mov.turno_id ? (
                          <span className="text-pink-700 font-bold">Turno #{mov.turno_id}</span>
                        ) : (
                          <span>Manual</span>
                        )}
                      </td>

                      <td
                        className={`py-3 px-4 text-right font-serif font-extrabold ${
                          esIngreso ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {esIngreso ? '+' : '-'} {formatCurrency(mov.monto)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleEliminarMovimiento(mov.id)}
                          className="p-1 rounded-lg hover:bg-rose-100 text-pink-400 hover:text-rose-600 transition-colors"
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
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCrearMovimiento}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-pink-100"
          >
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              Registrar Movimiento en Caja
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Ingresa los detalles del gasto o ingreso manual del salón.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-pink-900 mb-1">Tipo de Movimiento</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'egreso' })}
                    className={`py-2 rounded-xl font-bold border transition-all ${
                      nuevoMov.tipo === 'egreso'
                        ? 'bg-rose-400 text-white border-rose-400'
                        : 'bg-white text-pink-700 border-pink-200 hover:bg-pink-50'
                    }`}
                  >
                    Egreso (Gasto)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'ingreso' })}
                    className={`py-2 rounded-xl font-bold border transition-all ${
                      nuevoMov.tipo === 'ingreso'
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'bg-white text-pink-700 border-pink-200 hover:bg-pink-50'
                    }`}
                  >
                    Ingreso (Extra)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">
                  Concepto / Detalle *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Compra de esmaltes semipermanentes OPI"
                  value={nuevoMov.concepto}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, concepto: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Monto ($ ARS) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={nuevoMov.monto || ''}
                    onChange={(e) => setNuevoMov({ ...nuevoMov, monto: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-bold text-pink-950"
                  />
                </div>

                <div>
                  <label className="block font-bold text-pink-900 mb-1">Método de Pago</label>
                  <select
                    value={nuevoMov.metodo_pago}
                    onChange={(e) =>
                      setNuevoMov({
                        ...nuevoMov,
                        metodo_pago: e.target.value as 'efectivo' | 'transferencia' | 'tarjeta',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia / MP</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={nuevoMov.fecha}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, fecha: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalNuevoMov(false)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoMov}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm"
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
