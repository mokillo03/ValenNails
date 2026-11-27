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
          <h2 className="text-xl font-serif font-bold text-[#2D2928]">
            Caja y Finanzas Mensuales
          </h2>
          <p className="text-xs text-[#6E6563]">
            Control de ingresos por servicios, gastos operativos y balance neto
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mesSeleccionado}
            onChange={(e) => setMesSeleccionado(Number(e.target.value))}
            className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] text-[#2D2928] focus:ring-2 focus:ring-[#E5988B]"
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
            className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] text-[#2D2928] focus:ring-2 focus:ring-[#E5988B]"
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
            className="p-2.5 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] hover:bg-[#FCECE8] text-[#8C4A3E]"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalNuevoMov(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs shadow-2xs transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Registrar Movimiento
          </button>
        </div>
      </div>

      {/* KPI Cards de Finanzas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#F3E6E3] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
              Total Ingresos
            </span>
            <span className="text-2xl font-serif font-bold text-[#2D2928] mt-1 block">
              {formatCurrency(totalIngresos)}
            </span>
            <span className="text-[11px] text-[#6E6563] block mt-0.5">
              Turnos completados e ingresos manuales
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <ArrowUpRightIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#F3E6E3] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 block">
              Total Egresos
            </span>
            <span className="text-2xl font-serif font-bold text-[#2D2928] mt-1 block">
              {formatCurrency(totalEgresos)}
            </span>
            <span className="text-[11px] text-[#6E6563] block mt-0.5">
              Insumos, alquiler y gastos
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
            <ArrowDownLeftIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#FCECE8] border border-[#E5988B] text-[#2D2928] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C4A3E] block">
              Balance Neto ({MESES[mesSeleccionado]})
            </span>
            <span className={`text-2xl font-serif font-bold mt-1 block ${balanceNeto >= 0 ? 'text-[#2D2928]' : 'text-red-600'}`}>
              {formatCurrency(balanceNeto)}
            </span>
            <span className="text-[11px] text-[#8C4A3E] block mt-0.5">
              Resultado neto del mes
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-white/80 text-[#8C4A3E] flex items-center justify-center border border-[#E5988B]/40">
            <DollarSignIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Desglose por Método de Pago */}
      <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#F3E6E3] shadow-2xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E6563] mb-3">
          Desglose de Ingresos por Método de Pago ({MESES[mesSeleccionado]} {anioSeleccionado})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#FDF9F8] border border-[#F3E6E3]">
            <span className="text-[#6E6563] font-medium block">Efectivo:</span>
            <span className="text-lg font-serif font-bold text-[#2D2928] mt-0.5 block">
              {formatCurrency(totalEfectivo)}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#FDF9F8] border border-[#F3E6E3]">
            <span className="text-[#6E6563] font-medium block">Transferencia / Mercado Pago:</span>
            <span className="text-lg font-serif font-bold text-[#2D2928] mt-0.5 block">
              {formatCurrency(totalTransferencia)}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#FDF9F8] border border-[#F3E6E3]">
            <span className="text-[#6E6563] font-medium block">Tarjeta de Débito / Crédito:</span>
            <span className="text-lg font-serif font-bold text-[#2D2928] mt-0.5 block">
              {formatCurrency(totalTarjeta)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Cronológica de Movimientos */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-[#F3E6E3] flex items-center justify-between bg-[#FDF9F8]">
          <h3 className="font-serif font-bold text-[#2D2928] text-sm">
            Movimientos de {MESES[mesSeleccionado]} {anioSeleccionado} ({movimientos.length})
          </h3>
        </div>

        {cargando ? (
          <div className="p-10 text-center text-xs text-[#6E6563] font-medium flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
            Cargando registros de caja...
          </div>
        ) : movimientos.length === 0 ? (
          <div className="p-10 text-center text-[#6E6563] text-xs">
            No hay movimientos registrados en este mes.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FDF9F8] text-[#6E6563] uppercase tracking-wider text-[11px] border-b border-[#F3E6E3]">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4">Origen</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E6E3]">
                {movimientos.map((mov) => {
                  const esIngreso = mov.tipo === 'ingreso';

                  return (
                    <tr key={mov.id} className="hover:bg-[#FDF9F8]">
                      <td className="py-3 px-4 text-[#2D2928] font-medium">
                        {formatShortDate(mov.fecha)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                            esIngreso
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {mov.tipo}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-semibold text-[#2D2928]">
                        {mov.concepto}
                      </td>

                      <td className="py-3 px-4 uppercase text-[11px] font-medium text-[#6E6563]">
                        {mov.metodo_pago}
                      </td>

                      <td className="py-3 px-4 text-[#6E6563] text-[11px]">
                        {mov.turno_id ? (
                          <span className="text-[#8C4A3E] font-semibold">Turno #{mov.turno_id}</span>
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
                          className="p-1.5 rounded-lg hover:bg-red-50 text-[#6E6563] hover:text-red-600 transition-colors"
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
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCrearMovimiento}
            className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]"
          >
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              Registrar Movimiento Manual en Caja
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Ingresa los detalles del egreso o ingreso extra del salón.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Tipo de Movimiento</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'egreso' })}
                    className={`py-2 rounded-xl font-semibold border transition-all ${
                      nuevoMov.tipo === 'egreso'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-[#FDF9F8] text-[#6E6563] border-[#F3E6E3] hover:bg-[#FCECE8]'
                    }`}
                  >
                    Egreso (Gasto)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNuevoMov({ ...nuevoMov, tipo: 'ingreso' })}
                    className={`py-2 rounded-xl font-semibold border transition-all ${
                      nuevoMov.tipo === 'ingreso'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-[#FDF9F8] text-[#6E6563] border-[#F3E6E3] hover:bg-[#FCECE8]'
                    }`}
                  >
                    Ingreso (Extra)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">
                  Concepto / Detalle *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Compra de insumos / esmaltes"
                  value={nuevoMov.concepto}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, concepto: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Monto ($ ARS) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={nuevoMov.monto || ''}
                    onChange={(e) => setNuevoMov({ ...nuevoMov, monto: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-bold text-[#2D2928]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Método de Pago</label>
                  <select
                    value={nuevoMov.metodo_pago}
                    onChange={(e) =>
                      setNuevoMov({
                        ...nuevoMov,
                        metodo_pago: e.target.value as 'efectivo' | 'transferencia' | 'tarjeta',
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-medium text-[#2D2928]"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia / MP</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={nuevoMov.fecha}
                  onChange={(e) => setNuevoMov({ ...nuevoMov, fecha: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-medium text-[#2D2928]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalNuevoMov(false)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoMov}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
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
