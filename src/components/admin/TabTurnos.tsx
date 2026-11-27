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
    <div className="space-y-5">
      
      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#2D2928]">
            Gestión de Turnos y Agenda
          </h2>
          <p className="text-xs text-[#6E6563]">
            Control de citas pendientes, confirmadas y cobro final
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={cargarTurnos}
            disabled={cargando}
            className="p-2.5 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] hover:bg-[#FCECE8] text-[#8C4A3E] transition-colors shadow-2xs"
            title="Refrescar lista"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setModalCrearManual(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Nuevo Turno Manual
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div
          onClick={() => setFiltroEstado('pendiente')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filtroEstado === 'pendiente'
              ? 'bg-[#FCECE8] border-[#E5988B] ring-1 ring-[#E5988B]'
              : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60'
          }`}
        >
          <span className="text-[11px] font-bold text-[#8C4A3E] uppercase tracking-wider block">
            Pendientes
          </span>
          <span className="text-2xl font-serif font-bold text-[#2D2928] mt-0.5 block">
            {countPendientes}
          </span>
          <span className="text-[11px] text-[#6E6563] block">Esperando seña</span>
        </div>

        <div
          onClick={() => setFiltroEstado('confirmado')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filtroEstado === 'confirmado'
              ? 'bg-[#FCECE8] border-[#E5988B] ring-1 ring-[#E5988B]'
              : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60'
          }`}
        >
          <span className="text-[11px] font-bold text-[#8C4A3E] uppercase tracking-wider block">
            Confirmados
          </span>
          <span className="text-2xl font-serif font-bold text-[#2D2928] mt-0.5 block">
            {countConfirmados}
          </span>
          <span className="text-[11px] text-[#6E6563] block">En agenda activa</span>
        </div>

        <div
          onClick={() => setFiltroEstado('completado')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filtroEstado === 'completado'
              ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-400'
              : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60'
          }`}
        >
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
            Completados
          </span>
          <span className="text-2xl font-serif font-bold text-[#2D2928] mt-0.5 block">
            {countCompletados}
          </span>
          <span className="text-[11px] text-[#6E6563] block">Cobrados en caja</span>
        </div>

        <div
          onClick={() => setFiltroEstado('todos')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filtroEstado === 'todos'
              ? 'bg-[#FCECE8] border-[#E5988B] ring-1 ring-[#E5988B]'
              : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60'
          }`}
        >
          <span className="text-[11px] font-bold text-[#6E6563] uppercase tracking-wider block">
            Total Registros
          </span>
          <span className="text-2xl font-serif font-bold text-[#2D2928] mt-0.5 block">
            {turnos.length}
          </span>
          <span className="text-[11px] text-[#6E6563] block">Ver todos</span>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#F3E6E3] shadow-2xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-[#8C4A3E] font-semibold">
          <FilterIcon className="w-3.5 h-3.5" />
          Filtrar por:
        </div>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] focus:outline-none focus:ring-2 focus:ring-[#E5988B] font-medium"
        >
          <option value="todos">Todos los Estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="confirmado">Confirmados</option>
          <option value="completado">Completados</option>
          <option value="cancelado">Cancelados</option>
        </select>

        <select
          value={filtroProfesional}
          onChange={(e) => setFiltroProfesional(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] focus:outline-none focus:ring-2 focus:ring-[#E5988B] font-medium"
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
            className="text-xs px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] focus:outline-none focus:ring-2 focus:ring-[#E5988B] font-medium"
          />
          {filtroFecha && (
            <button
              onClick={() => setFiltroFecha('')}
              className="text-xs text-[#8C4A3E] hover:text-[#2D2928] font-semibold underline"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Turnos */}
      {cargando ? (
        <div className="p-10 text-center bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] flex items-center justify-center gap-2.5">
          <div className="w-4 h-4 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-[#6E6563]">Cargando turnos...</span>
        </div>
      ) : turnosFiltrados.length === 0 ? (
        <div className="p-10 text-center bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3]">
          <CalendarIcon className="w-6 h-6 text-[#E5988B] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#2D2928]">No se encontraron turnos con los filtros seleccionados.</p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FDF9F8] border-b border-[#F3E6E3] text-[#6E6563] font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Fecha y Hora</th>
                  <th className="py-3.5 px-4">Clienta</th>
                  <th className="py-3.5 px-4">Servicio</th>
                  <th className="py-3.5 px-4">Profesional</th>
                  <th className="py-3.5 px-4">Importe / Seña</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E6E3]">
                {turnosFiltrados.map((turno) => {
                  const estadoBadgeColor = {
                    pendiente: 'bg-amber-50 text-amber-800 border-amber-200',
                    confirmado: 'bg-[#FCECE8] text-[#8C4A3E] border-[#E5988B]/50',
                    completado: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    cancelado: 'bg-stone-100 text-stone-400 border-stone-200 line-through',
                  }[turno.estado];

                  return (
                    <tr key={turno.id} className="hover:bg-[#FDF9F8] transition-colors">
                      <td className="py-3 px-4 font-mono text-[#6E6563] font-semibold">
                        #{turno.id}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#2D2928]">
                          {formatShortDate(turno.fecha_hora)}
                        </div>
                        <div className="text-[11px] text-[#8C4A3E] font-medium flex items-center gap-1">
                          <ClockIcon className="w-3 h-3 text-[#E5988B]" />
                          {formatTimeOnly(turno.fecha_hora)} hs
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#2D2928]">
                          {turno.cliente?.nombre} {turno.cliente?.apellido}
                        </div>
                        <div className="text-[11px] text-[#6E6563] flex items-center gap-1">
                          <PhoneIcon className="w-3 h-3 text-[#E5988B]" />
                          {turno.cliente?.telefono} (DNI: {turno.cliente?.dni})
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#2D2928]">
                          {turno.servicio?.nombre || 'Servicio'}
                        </div>
                        <div className="text-[11px] text-[#6E6563]">
                          {turno.servicio?.duracion || 60} min
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-medium text-[#2D2928]">
                          {turno.profesional?.nombre} {turno.profesional?.apellido}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-[#2D2928]">
                          {formatCurrency(turno.precio_cobrado)}
                        </div>
                        <div className="text-[11px] text-[#6E6563]">
                          Seña: <strong className="text-emerald-700">{formatCurrency(turno.sena)}</strong>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${estadoBadgeColor}`}
                        >
                          {turno.estado}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {turno.estado === 'pendiente' && (
                            <button
                              onClick={() => abrirConfirmar(turno)}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors"
                              title="Confirmar turno y registrar seña"
                            >
                              Confirmar
                            </button>
                          )}

                          {turno.estado === 'confirmado' && (
                            <button
                              onClick={() => abrirCompletar(turno)}
                              className="px-3 py-1 rounded-lg bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-[11px] transition-colors"
                              title="Marcar completado y registrar saldo en caja"
                            >
                              Completar
                            </button>
                          )}

                          {turno.estado !== 'completado' && turno.estado !== 'cancelado' && (
                            <button
                              onClick={() => abrirEditar(turno)}
                              className="p-1.5 rounded-lg border border-[#F3E6E3] hover:bg-[#FCECE8] text-[#8C4A3E]"
                              title="Editar turno"
                            >
                              <EditIcon className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {turno.estado !== 'cancelado' && (
                            <button
                              onClick={() => setModalCancelarTurno(turno)}
                              className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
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
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]">
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              Confirmar Turno #{modalConfirmarTurno.id}
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Clienta: {modalConfirmarTurno.cliente?.nombre} {modalConfirmarTurno.cliente?.apellido} — {modalConfirmarTurno.servicio?.nombre}
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">
                  Monto de Seña Recibida ($ ARS)
                </label>
                <input
                  type="number"
                  value={montoSena}
                  onChange={(e) => setMontoSena(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-bold text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">
                  Método de Pago de la Seña
                </label>
                <select
                  value={metodoPagoSena}
                  onChange={(e) => setMetodoPagoSena(e.target.value as MetodoPago)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-medium text-[#2D2928]"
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
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold hover:bg-[#FDF9F8] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={guardandoConfirmacion}
                onClick={ejecutarConfirmar}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors"
              >
                {guardandoConfirmacion ? 'Confirmando...' : 'Confirmar Turno'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL COMPLETAR TURNO */}
      {modalCompletarTurno && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]">
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              Completar Turno #{modalCompletarTurno.id}
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Registra el cobro final del saldo restante. Se creará automáticamente el ingreso en caja.
            </p>

            <div className="bg-[#FCECE8] p-4 rounded-xl border border-[#E5988B]/50 space-y-1.5 text-xs mb-4">
              <div className="flex justify-between text-[#2D2928]">
                <span>Precio Total:</span>
                <span className="font-bold">{formatCurrency(modalCompletarTurno.precio_cobrado)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Seña Abonada:</span>
                <span className="font-bold">- {formatCurrency(modalCompletarTurno.sena)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E5988B]/40 font-bold text-[#2D2928] text-sm">
                <span>Saldo Restante:</span>
                <span>{formatCurrency(saldoCobrado)}</span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">
                  Monto Cobrado al Finalizar ($ ARS)
                </label>
                <input
                  type="number"
                  value={saldoCobrado}
                  onChange={(e) => setSaldoCobrado(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-bold text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">
                  Método de Pago del Saldo
                </label>
                <select
                  value={metodoPagoSaldo}
                  onChange={(e) => setMetodoPagoSaldo(e.target.value as MetodoPago)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-medium text-[#2D2928]"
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
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold hover:bg-[#FDF9F8] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={guardandoCompletado}
                onClick={ejecutarCompletar}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs transition-colors"
              >
                {guardandoCompletado ? 'Guardando...' : 'Completar y Cobrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CANCELAR TURNO */}
      {modalCancelarTurno && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] rounded-2xl max-w-sm w-full p-6 shadow-xl border border-[#F3E6E3]">
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-2">
              ¿Cancelar el turno #{modalCancelarTurno.id}?
            </h3>
            <p className="text-xs text-[#6E6563] mb-6">
              Esta acción liberará de inmediato el horario en la agenda para que otra clienta pueda reservarlo.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCancelarTurno(null)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Volver
              </button>
              <button
                type="button"
                disabled={guardandoCancelado}
                onClick={ejecutarCancelar}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs"
              >
                {guardandoCancelado ? 'Cancelando...' : 'Sí, Cancelar Turno'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR TURNO */}
      {modalEditarTurno && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]">
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-3">
              Editar Turno #{modalEditarTurno.id}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Fecha</label>
                  <input
                    type="date"
                    value={editFecha}
                    onChange={(e) => setEditFecha(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Hora (HH:mm)</label>
                  <input
                    type="time"
                    value={editHora}
                    onChange={(e) => setEditHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Servicio</label>
                <select
                  value={editServicioId}
                  onChange={(e) => setEditServicioId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                >
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} - {formatCurrency(s.precio)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Profesional</label>
                <select
                  value={editProfesionalId}
                  onChange={(e) => setEditProfesionalId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                >
                  {profesionales.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Notas</label>
                <textarea
                  rows={2}
                  value={editNotas}
                  onChange={(e) => setEditNotas(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalEditarTurno(null)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={guardandoEdicion}
                onClick={ejecutarEditar}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
              >
                {guardandoEdicion ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CREAR TURNO MANUAL */}
      {modalCrearManual && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={ejecutarCrearManual}
            className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#F3E6E3] my-8"
          >
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              Nuevo Turno Manual (Presencial / WhatsApp)
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Registra los datos de la clienta y el turno directamente en la agenda.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Nombre *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.nombre}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Apellido *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.apellido}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, apellido: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">DNI *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.dni}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, dni: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Teléfono *</label>
                <input
                  type="text"
                  required
                  value={nuevoManual.telefono}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-[#2D2928] mb-1">Servicio *</label>
                <select
                  value={nuevoManual.servicio_id}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, servicio_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                >
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} ({formatCurrency(s.precio)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-[#2D2928] mb-1">Profesional *</label>
                <select
                  value={nuevoManual.profesional_id}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, profesional_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                >
                  {profesionales.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Fecha *</label>
                <input
                  type="date"
                  required
                  value={nuevoManual.fecha}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, fecha: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Hora *</label>
                <input
                  type="time"
                  required
                  value={nuevoManual.hora}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, hora: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Estado Inicial</label>
                <select
                  value={nuevoManual.estado}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, estado: e.target.value as EstadoTurno })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                >
                  <option value="confirmado">Confirmado</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="completado">Completado</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Seña Abonada ($)</label>
                <input
                  type="number"
                  value={nuevoManual.sena}
                  onChange={(e) => setNuevoManual({ ...nuevoManual, sena: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalCrearManual(false)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoManual}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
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
