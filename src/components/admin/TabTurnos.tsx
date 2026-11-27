'use client';

import React, { useState, useEffect } from 'react';
import { Turno, Servicio, Profesional, EstadoTurno, MetodoPago } from '@/types/database';
import { supabase } from '@/lib/supabase';
import {
  formatCurrency,
  formatShortDate,
  formatTimeOnly,
  getTodayDateString,
  buildArgentinaISO,
} from '@/lib/date-utils';
import {
  CalendarIcon,
  ClockIcon,
  PhoneIcon,
  XIcon,
  EditIcon,
  PlusIcon,
  FilterIcon,
  RefreshCwIcon,
} from '@/components/icons';

interface Props {
  servicios: Servicio[];
  profesionales: Profesional[];
}

export default function TabTurnos({ servicios, profesionales }: Props) {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroFecha, setFiltroFecha] = useState<string>('');
  const [filtroProfesional, setFiltroProfesional] = useState<string>('todos');

  const [modalConfirmarTurno, setModalConfirmarTurno] = useState<Turno | null>(null);
  const [montoSena, setMontoSena] = useState<number>(3000);
  const [metodoPagoSena, setMetodoPagoSena] = useState<MetodoPago>('transferencia');
  const [guardandoConfirmacion, setGuardandoConfirmacion] = useState(false);

  const [modalCompletarTurno, setModalCompletarTurno] = useState<Turno | null>(null);
  const [saldoCobrado, setSaldoCobrado] = useState<number>(0);
  const [metodoPagoSaldo, setMetodoPagoSaldo] = useState<MetodoPago>('efectivo');
  const [guardandoCompletado, setGuardandoCompletado] = useState(false);

  const [modalCancelarTurno, setModalCancelarTurno] = useState<Turno | null>(null);
  const [guardandoCancelado, setGuardandoCancelado] = useState(false);

  const [modalEditarTurno, setModalEditarTurno] = useState<Turno | null>(null);
  const [editFecha, setEditFecha] = useState('');
  const [editHora, setEditHora] = useState('');
  const [editServicioId, setEditServicioId] = useState<number>(0);
  const [editProfesionalId, setEditProfesionalId] = useState<number>(0);
  const [editNotas, setEditNotas] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  const [modalCrearManual, setModalCrearManual] = useState(false);
  const [nuevoManual, setNuevoManual] = useState({
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    correo: '',
    servicio_id: servicios[0]?.id || 1,
    profesional_id: profesionales[0]?.id || 1,
    fecha: '2026-11-27',
    hora: '10:00',
    estado: 'confirmado' as EstadoTurno,
    sena: 0,
    metodo_pago: 'pendiente' as MetodoPago,
    notas: '',
  });
  const [guardandoManual, setGuardandoManual] = useState(false);

  useEffect(() => {
    setNuevoManual((prev) => ({ ...prev, fecha: getTodayDateString() }));
    cargarTurnos();
  }, []);

  const cargarTurnos = async () => {
    setCargando(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('turnos')
        .select(`
          *,
          cliente:clientes(*),
          profesional:profesionales(*),
          servicio:servicios(*)
        `)
        .order('fecha_hora', { ascending: false });

      if (error) throw error;
      setTurnos(data || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al cargar turnos');
    } finally {
      setCargando(false);
    }
  };

  const turnosFiltrados = turnos.filter((t) => {
    if (filtroEstado !== 'todos' && t.estado !== filtroEstado) return false;
    if (filtroProfesional !== 'todos' && t.profesional_id !== Number(filtroProfesional)) return false;
    if (filtroFecha) {
      const fechaLocal = t.fecha_hora.slice(0, 10);
      if (fechaLocal !== filtroFecha) return false;
    }
    return true;
  });

  const countPendientes = turnos.filter((t) => t.estado === 'pendiente').length;
  const countConfirmados = turnos.filter((t) => t.estado === 'confirmado').length;
  const countCompletados = turnos.filter((t) => t.estado === 'completado').length;

  const abrirConfirmar = (turno: Turno) => {
    setModalConfirmarTurno(turno);
    setMontoSena(turno.sena > 0 ? turno.sena : 3000);
    setMetodoPagoSena(turno.metodo_pago !== 'pendiente' ? turno.metodo_pago : 'transferencia');
  };

  const ejecutarConfirmar = async () => {
    if (!modalConfirmarTurno) return;
    setGuardandoConfirmacion(true);
    try {
      const { error } = await supabase
        .from('turnos')
        .update({
          estado: 'confirmado',
          sena: montoSena,
          metodo_pago: metodoPagoSena,
        })
        .eq('id', modalConfirmarTurno.id);

      if (error) throw error;

      setTurnos((prev) =>
        prev.map((t) =>
          t.id === modalConfirmarTurno.id
            ? { ...t, estado: 'confirmado', sena: montoSena, metodo_pago: metodoPagoSena }
            : t
        )
      );
      setModalConfirmarTurno(null);
    } catch (err: any) {
      alert('Error al confirmar el turno: ' + err.message);
    } finally {
      setGuardandoConfirmacion(false);
    }
  };

  const ejecutarCancelar = async () => {
    if (!modalCancelarTurno) return;
    setGuardandoCancelado(true);
    try {
      const { error } = await supabase
        .from('turnos')
        .update({ estado: 'cancelado' })
        .eq('id', modalCancelarTurno.id);

      if (error) throw error;

      setTurnos((prev) =>
        prev.map((t) => (t.id === modalCancelarTurno.id ? { ...t, estado: 'cancelado' } : t))
      );
      setModalCancelarTurno(null);
    } catch (err: any) {
      alert('Error al cancelar turno: ' + err.message);
    } finally {
      setGuardandoCancelado(false);
    }
  };

  const abrirCompletar = (turno: Turno) => {
    setModalCompletarTurno(turno);
    const precioTotal = Number(turno.precio_cobrado || 0);
    const senaPagada = Number(turno.sena || 0);
    const saldo = Math.max(0, precioTotal - senaPagada);
    setSaldoCobrado(saldo);
    setMetodoPagoSaldo('efectivo');
  };

  const ejecutarCompletar = async () => {
    if (!modalCompletarTurno) return;
    setGuardandoCompletado(true);
    try {
      const res = await fetch('/api/admin/turnos/completar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          turno_id: modalCompletarTurno.id,
          metodo_pago: metodoPagoSaldo,
          monto_cobrado: saldoCobrado,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'No se pudo completar el turno');
      }

      setTurnos((prev) =>
        prev.map((t) =>
          t.id === modalCompletarTurno.id
            ? { ...t, estado: 'completado', metodo_pago: metodoPagoSaldo }
            : t
        )
      );
      setModalCompletarTurno(null);
      alert('Turno marcado como completado y registrado automáticamente en movimientos de caja.');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setGuardandoCompletado(false);
    }
  };

  const abrirEditar = (turno: Turno) => {
    setModalEditarTurno(turno);
    setEditFecha(turno.fecha_hora.slice(0, 10));
    setEditHora(formatTimeOnly(turno.fecha_hora));
    setEditServicioId(turno.servicio_id);
    setEditProfesionalId(turno.profesional_id);
    setEditNotas(turno.notas || '');
  };

  const ejecutarEditar = async () => {
    if (!modalEditarTurno) return;
    setGuardandoEdicion(true);
    try {
      const nuevaFechaHora = buildArgentinaISO(editFecha, editHora);
      const serv = servicios.find((s) => s.id === editServicioId);

      const { data, error } = await supabase
        .from('turnos')
        .update({
          fecha_hora: nuevaFechaHora,
          servicio_id: editServicioId,
          profesional_id: editProfesionalId,
          precio_cobrado: serv ? serv.precio : modalEditarTurno.precio_cobrado,
          notas: editNotas ? editNotas.trim() : null,
        })
        .eq('id', modalEditarTurno.id)
        .select('*, cliente:clientes(*), profesional:profesionales(*), servicio:servicios(*)')
        .single();

      if (error) throw error;

      setTurnos((prev) => prev.map((t) => (t.id === modalEditarTurno.id ? data : t)));
      setModalEditarTurno(null);
    } catch (err: any) {
      alert('Error al editar turno: ' + err.message);
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const ejecutarCrearManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoManual(true);
    try {
      const res = await fetch('/api/admin/turnos/crear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servicio_id: nuevoManual.servicio_id,
          profesional_id: nuevoManual.profesional_id,
          fecha: nuevoManual.fecha,
          hora: nuevoManual.hora,
          estado: nuevoManual.estado,
          sena: nuevoManual.sena,
          metodo_pago: nuevoManual.metodo_pago,
          notas: nuevoManual.notas,
          cliente: {
            nombre: nuevoManual.nombre,
            apellido: nuevoManual.apellido,
            dni: nuevoManual.dni,
            telefono: nuevoManual.telefono,
            correo: nuevoManual.correo || undefined,
          },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Error al agendar');

      setTurnos((prev) => [resData.turno, ...prev]);
      setModalCrearManual(false);
      setNuevoManual({
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        correo: '',
        servicio_id: servicios[0]?.id || 1,
        profesional_id: profesionales[0]?.id || 1,
        fecha: getTodayDateString(),
        hora: '10:00',
        estado: 'confirmado',
        sena: 0,
        metodo_pago: 'pendiente',
        notas: '',
      });
      alert('Turno agendado con éxito.');
    } catch (err: any) {
      alert('Error al registrar turno: ' + err.message);
    } finally {
      setGuardandoManual(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Métricas */}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
          {errorMsg}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-extrabold text-pink-950">
            Gestión de Turnos y Agenda
          </h2>
          <p className="text-xs text-pink-700/80 font-medium">
            Control de citas pendientes, confirmadas y cobro final
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={cargarTurnos}
            disabled={cargando}
            className="p-2.5 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 text-pink-600 transition-colors shadow-2xs"
            title="Refrescar lista"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalCrearManual(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white text-xs font-bold shadow-sm shadow-pink-200 transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            Agendar Turno Manual
          </button>
        </div>
      </div>

      {/* KPI Cards de Estados */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setFiltroEstado('pendiente')}
          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
            filtroEstado === 'pendiente'
              ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200'
              : 'bg-white border-pink-100 hover:border-amber-200'
          }`}
        >
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
            Pendientes
          </span>
          <span className="font-serif text-2xl font-black text-amber-900">
            {countPendientes}
          </span>
          <span className="text-[10px] text-amber-600 font-medium block mt-0.5">Requieren seña</span>
        </div>

        <div
          onClick={() => setFiltroEstado('confirmado')}
          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
            filtroEstado === 'confirmado'
              ? 'bg-pink-100/80 border-pink-400 ring-2 ring-pink-200'
              : 'bg-white border-pink-100 hover:border-pink-300'
          }`}
        >
          <span className="text-[11px] font-bold text-pink-700 uppercase tracking-wider block">
            Confirmados
          </span>
          <span className="font-serif text-2xl font-black text-pink-950">
            {countConfirmados}
          </span>
          <span className="text-[10px] text-pink-600 font-medium block mt-0.5">En agenda activa</span>
        </div>

        <div
          onClick={() => setFiltroEstado('completado')}
          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
            filtroEstado === 'completado'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200'
              : 'bg-white border-pink-100 hover:border-emerald-200'
          }`}
        >
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
            Completados
          </span>
          <span className="font-serif text-2xl font-black text-emerald-900">
            {countCompletados}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">Cobrados en caja</span>
        </div>

        <div
          onClick={() => setFiltroEstado('todos')}
          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
            filtroEstado === 'todos'
              ? 'bg-pink-50 border-pink-300 ring-2 ring-pink-200'
              : 'bg-white border-pink-100 hover:border-pink-300'
          }`}
        >
          <span className="text-[11px] font-bold text-pink-600 uppercase tracking-wider block">
            Total Turnos
          </span>
          <span className="font-serif text-2xl font-black text-pink-950">
            {turnos.length}
          </span>
          <span className="text-[10px] text-pink-500 font-medium block mt-0.5">Ver todos los registros</span>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-pink-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-pink-600 font-bold">
          <FilterIcon className="w-3.5 h-3.5" />
          Filtros:
        </div>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/40 text-pink-950 focus:outline-none focus:ring-2 focus:ring-pink-300 font-semibold"
        >
          <option value="todos">Todos los Estados</option>
          <option value="pendiente">Solo Pendientes</option>
          <option value="confirmado">Solo Confirmados</option>
          <option value="completado">Solo Completados</option>
          <option value="cancelado">Solo Cancelados</option>
        </select>

        <select
          value={filtroProfesional}
          onChange={(e) => setFiltroProfesional(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/40 text-pink-950 focus:outline-none focus:ring-2 focus:ring-pink-300 font-semibold"
        >
          <option value="todos">Todas las Profesionales</option>
          {profesionales.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} {p.apellido}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/40 text-pink-950 focus:outline-none focus:ring-2 focus:ring-pink-300 font-semibold"
          />
          {filtroFecha && (
            <button
              onClick={() => setFiltroFecha('')}
              className="text-xs text-pink-500 hover:text-pink-700 font-bold underline"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Turnos */}
      {cargando ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-pink-200 flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-pink-700">Cargando turnos...</span>
        </div>
      ) : turnosFiltrados.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border-2 border-dashed border-pink-200">
          <CalendarIcon className="w-8 h-8 text-pink-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-pink-900">No se encontraron turnos con los filtros seleccionados.</p>
          <p className="text-xs text-pink-500 mt-1">Prueba cambiando el estado o la fecha.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-pink-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-pink-50/80 border-b border-pink-200 text-pink-700 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Fecha & Hora</th>
                  <th className="py-3.5 px-4">Cliente</th>
                  <th className="py-3.5 px-4">Servicio</th>
                  <th className="py-3.5 px-4">Profesional</th>
                  <th className="py-3.5 px-4">Precios & Seña</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100">
                {turnosFiltrados.map((turno) => {
                  const estadoBadgeColor = {
                    pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
                    confirmado: 'bg-pink-100 text-pink-800 border-pink-200',
                    completado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                    cancelado: 'bg-rose-50 text-rose-400 border-rose-100 line-through',
                  }[turno.estado];

                  return (
                    <tr key={turno.id} className="hover:bg-pink-50/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-pink-400 font-bold">
                        #{turno.id}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-pink-950">
                          {formatShortDate(turno.fecha_hora)}
                        </div>
                        <div className="text-[11px] text-pink-600 font-bold flex items-center gap-1">
                          <ClockIcon className="w-3 h-3 text-pink-400" />
                          {formatTimeOnly(turno.fecha_hora)} hs
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-pink-950">
                          {turno.cliente?.nombre} {turno.cliente?.apellido}
                        </div>
                        <div className="text-[11px] text-pink-500 flex items-center gap-1">
                          <PhoneIcon className="w-3 h-3 text-pink-400" />
                          {turno.cliente?.telefono} (DNI: {turno.cliente?.dni})
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-pink-900">
                          {turno.servicio?.nombre || 'Servicio'}
                        </div>
                        <div className="text-[10px] text-pink-400 font-medium">
                          {turno.servicio?.duracion || 60} min
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-pink-900">
                          {turno.profesional?.nombre} {turno.profesional?.apellido}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-extrabold text-pink-950">
                          {formatCurrency(turno.precio_cobrado)}
                        </div>
                        <div className="text-[10px] text-pink-600">
                          Seña: <strong className="text-emerald-700">{formatCurrency(turno.sena)}</strong>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${estadoBadgeColor}`}
                        >
                          {turno.estado}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {turno.estado === 'pendiente' && (
                            <button
                              onClick={() => abrirConfirmar(turno)}
                              className="px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] transition-colors shadow-xs"
                              title="Confirmar turno y registrar seña"
                            >
                              Confirmar
                            </button>
                          )}

                          {turno.estado === 'confirmado' && (
                            <button
                              onClick={() => abrirCompletar(turno)}
                              className="px-3 py-1 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-[11px] transition-colors shadow-xs"
                              title="Marcar completado y registrar saldo en caja"
                            >
                              Completar
                            </button>
                          )}

                          {turno.estado !== 'completado' && turno.estado !== 'cancelado' && (
                            <button
                              onClick={() => abrirEditar(turno)}
                              className="p-1.5 rounded-lg border border-pink-200 hover:bg-pink-100 text-pink-600"
                              title="Editar turno"
                            >
                              <EditIcon className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {turno.estado !== 'cancelado' && (
                            <button
                              onClick={() => setModalCancelarTurno(turno)}
                              className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-100 text-rose-500"
                              title="Cancelar y liberar horario"
                            >
                              <XIcon className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR TURNO */}
      {modalConfirmarTurno && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-pink-100">
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              Confirmar Turno #{modalConfirmarTurno.id}
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Cliente: {modalConfirmarTurno.cliente?.nombre} {modalConfirmarTurno.cliente?.apellido} - {modalConfirmarTurno.servicio?.nombre}
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-pink-900 mb-1">
                  Monto de Seña Recibida ($ ARS)
                </label>
                <input
                  type="number"
                  value={montoSena}
                  onChange={(e) => setMontoSena(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-bold text-sm text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">
                  Método de Pago de la Seña
                </label>
                <select
                  value={metodoPagoSena}
                  onChange={(e) => setMetodoPagoSena(e.target.value as MetodoPago)}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                >
                  <option value="transferencia">Transferencia Bancaria / MP</option>
                  <option value="efectivo">Efectivo</option>
                  <option value="tarjeta">Tarjeta de Débito / Crédito</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalConfirmarTurno(null)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold hover:bg-pink-50 text-xs"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={guardandoConfirmacion}
                onClick={ejecutarConfirmar}
                className="px-5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all"
              >
                {guardandoConfirmacion ? 'Confirmando...' : 'Confirmar Turno'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL COMPLETAR TURNO */}
      {modalCompletarTurno && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-pink-100">
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              Completar Turno #{modalCompletarTurno.id}
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Registra el cobro final del saldo restante. Se creará automáticamente el movimiento en caja.
            </p>

            <div className="bg-pink-50/70 p-3.5 rounded-xl border border-pink-200 space-y-1.5 text-xs mb-4">
              <div className="flex justify-between text-pink-900">
                <span>Precio Total:</span>
                <span className="font-bold">{formatCurrency(modalCompletarTurno.precio_cobrado)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Seña Abonada:</span>
                <span className="font-bold">- {formatCurrency(modalCompletarTurno.sena)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-pink-200 font-extrabold text-pink-950 text-sm">
                <span>Saldo Pendiente:</span>
                <span>{formatCurrency(saldoCobrado)}</span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-pink-900 mb-1">
                  Monto Cobrado al Finalizar ($ ARS)
                </label>
                <input
                  type="number"
                  value={saldoCobrado}
                  onChange={(e) => setSaldoCobrado(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-bold text-sm text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">
                  Método de Pago del Saldo
                </label>
                <select
                  value={metodoPagoSaldo}
                  onChange={(e) => setMetodoPagoSaldo(e.target.value as MetodoPago)}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia Bancaria / MP</option>
                  <option value="tarjeta">Tarjeta Débito / Crédito</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCompletarTurno(null)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold hover:bg-pink-50 text-xs"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={guardandoCompletado}
                onClick={ejecutarCompletar}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm transition-all"
              >
                {guardandoCompletado ? 'Guardando...' : 'Completar y Cobrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CANCELAR TURNO */}
      {modalCancelarTurno && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border-2 border-pink-100">
            <h3 className="font-serif text-base font-extrabold text-pink-950 mb-2">
              ¿Cancelar el turno #{modalCancelarTurno.id}?
            </h3>
            <p className="text-xs text-pink-700 mb-6">
              Esta acción liberará de inmediato el horario en la agenda para que otra clienta pueda reservarlo.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCancelarTurno(null)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Volver
              </button>
              <button
                type="button"
                disabled={guardandoCancelado}
                onClick={ejecutarCancelar}
                className="px-4 py-2 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-sm"
              >
                {guardandoCancelado ? 'Cancelando...' : 'Sí, Cancelar Turno'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR TURNO */}
      {modalEditarTurno && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-pink-100">
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-3">
              Editar Turno #{modalEditarTurno.id}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={editFecha}
                    onChange={(e) => setEditFecha(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Hora (HH:mm)</label>
                  <input
                    type="time"
                    value={editHora}
                    onChange={(e) => setEditHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Servicio</label>
                <select
                  value={editServicioId}
                  onChange={(e) => setEditServicioId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                >
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} - {formatCurrency(s.precio)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Profesional</label>
                <select
                  value={editProfesionalId}
                  onChange={(e) => setEditProfesionalId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                >
                  {profesionales.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Notas</label>
                <textarea
                  rows={2}
                  value={editNotas}
                  onChange={(e) => setEditNotas(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalEditarTurno(null)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={guardandoEdicion}
                onClick={ejecutarEditar}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm"
              >
                {guardandoEdicion ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CREAR TURNO MANUAL */}
      {modalCrearManual && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={ejecutarCrearManual}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-pink-100 my-8"
          >
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              Agendar Turno Manual (Presencial / WhatsApp)
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Registra los datos de la clienta y el turno directamente.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-pink-900 mb-1">Nombre *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.nombre}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
              <div>
                <label className="block font-bold text-pink-900 mb-1">Apellido *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.apellido}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, apellido: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">DNI *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.dni}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, dni: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
              <div>
                <label className="block font-bold text-pink-900 mb-1">Teléfono *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.telefono}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-bold text-pink-900 mb-1">Servicio *</label>
                <select
                  value={nuevoManual.servicio_id}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, servicio_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                >
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} ({formatCurrency(s.precio)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block font-bold text-pink-900 mb-1">Profesional *</label>
                <select
                  value={nuevoManual.profesional_id}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, profesional_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                >
                  {profesionales.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Fecha *</label>
                <input
                  type="date"
                  required
                  value={nuevoManual.fecha}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, fecha: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
              <div>
                <label className="block font-bold text-pink-900 mb-1">Hora *</label>
                <input
                  type="time"
                  required
                  value={nuevoManual.hora}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, hora: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Estado Inicial</label>
                <select
                  value={nuevoManual.estado}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, estado: e.target.value as EstadoTurno })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                >
                  <option value="confirmado">Confirmado</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="completado">Completado</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Seña Abonada ($)</label>
                <input
                  type="number"
                  value={nuevoManual.sena}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, sena: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCrearManual(false)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoManual}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm transition-all"
              >
                {guardandoManual ? 'Guardando...' : 'Crear Turno'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
