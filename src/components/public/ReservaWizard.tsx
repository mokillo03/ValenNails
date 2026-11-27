'use client';

import React, { useState, useEffect } from 'react';
import { Servicio, Profesional, Turno } from '@/types/database';
import { STUDIO_CONFIG } from '@/lib/constants';
import {
  getTodayDateString,
  formatCurrency,
  formatLongDate,
} from '@/lib/date-utils';
import {
  CalendarIcon,
  ClockIcon,
  AlertCircleIcon,
  WhatsAppIcon,
  CopyIcon,
  CheckIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
} from '@/components/icons';

interface Props {
  servicios: Servicio[];
  profesionales: Profesional[];
  servicioSeleccionadoInicial?: Servicio | null;
}

interface HorarioItem {
  id: number;
  hora: string;
  disponible: boolean;
}

export default function ReservaWizard({
  servicios,
  profesionales,
  servicioSeleccionadoInicial,
}: Props) {
  const [paso, setPaso] = useState<number>(1);

  const [servicioId, setServicioId] = useState<number | null>(
    servicioSeleccionadoInicial ? servicioSeleccionadoInicial.id : null
  );
  const [profesionalId, setProfesionalId] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string>('');
  const [hora, setHora] = useState<string>('');

  const [horariosDisponibles, setHorariosDisponibles] = useState<HorarioItem[]>([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [errorHorarios, setErrorHorarios] = useState<string | null>(null);

  const [cliente, setCliente] = useState({
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    correo: '',
  });
  const [notas, setNotas] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [turnoCreado, setTurnoCreado] = useState<Turno | null>(null);

  const [copiadoAlias, setCopiadoAlias] = useState(false);
  const [copiadoCbu, setCopiadoCbu] = useState(false);

  useEffect(() => {
    setFecha(getTodayDateString());
  }, []);

  useEffect(() => {
    if (servicioSeleccionadoInicial) {
      setServicioId(servicioSeleccionadoInicial.id);
      setPaso(2);
    }
  }, [servicioSeleccionadoInicial]);

  useEffect(() => {
    const activos = profesionales.filter((p) => p.activo);
    if (activos.length === 1 && !profesionalId) {
      setProfesionalId(activos[0].id);
    }
  }, [profesionales, profesionalId]);

  useEffect(() => {
    if (profesionalId && fecha) {
      fetchDisponibilidad(profesionalId, fecha);
    }
  }, [profesionalId, fecha]);

  const fetchDisponibilidad = async (profId: number, fechaStr: string) => {
    setCargandoHorarios(true);
    setErrorHorarios(null);
    setHora('');
    try {
      const res = await fetch(`/api/turnos/disponibilidad?profesional_id=${profId}&fecha=${fechaStr}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron cargar los horarios');
      }
      setHorariosDisponibles(data.horarios || []);
    } catch (err: any) {
      setErrorHorarios(err.message || 'Error al consultar horarios');
      setHorariosDisponibles([]);
    } finally {
      setCargandoHorarios(false);
    }
  };

  const servicioActual = servicios.find((s) => s.id === servicioId);
  const profesionalActual = profesionales.find((p) => p.id === profesionalId);

  const handleNextStep = () => {
    if (paso === 1) {
      if (!servicioId) return;
      setPaso(2);
    } else if (paso === 2) {
      if (!profesionalId) return;
      setPaso(3);
    } else if (paso === 3) {
      if (!fecha || !hora) return;
      setPaso(4);
    }
  };

  const handlePrevStep = () => {
    if (paso > 1) {
      setPaso(paso - 1);
    }
  };

  const handleSubmitReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servicioId || !profesionalId || !fecha || !hora) return;
    if (!cliente.nombre.trim() || !cliente.apellido.trim() || !cliente.dni.trim() || !cliente.telefono.trim()) {
      setErrorEnvio('Por favor completa todos los campos requeridos (*)');
      return;
    }

    setEnviando(true);
    setErrorEnvio(null);

    try {
      const response = await fetch('/api/turnos/reservar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servicio_id: servicioId,
          profesional_id: profesionalId,
          fecha,
          hora,
          cliente: {
            nombre: cliente.nombre.trim(),
            apellido: cliente.apellido.trim(),
            dni: cliente.dni.trim(),
            telefono: cliente.telefono.trim(),
            correo: cliente.correo.trim() || undefined,
          },
          notas: notas.trim() || undefined,
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'No se pudo completar la reserva.');
      }

      setTurnoCreado(resData.turno);
      setPaso(5);
    } catch (err: any) {
      setErrorEnvio(err.message || 'Ocurrió un error al guardar tu turno.');
    } finally {
      setEnviando(false);
    }
  };

  const copyToClipboard = (text: string, type: 'alias' | 'cbu') => {
    navigator.clipboard.writeText(text);
    if (type === 'alias') {
      setCopiadoAlias(true);
      setTimeout(() => setCopiadoAlias(false), 2000);
    } else {
      setCopiadoCbu(true);
      setTimeout(() => setCopiadoCbu(false), 2000);
    }
  };

  const handleReiniciar = () => {
    setPaso(1);
    setServicioId(null);
    setHora('');
    setTurnoCreado(null);
    setNotas('');
  };

  const getWhatsAppComprobanteUrl = () => {
    if (!turnoCreado) return '#';
    const servName = servicioActual?.nombre || 'Servicio';
    const clientName = `${cliente.nombre} ${cliente.apellido}`;
    const mensaje = `¡Hola ${STUDIO_CONFIG.name}! Acabo de solicitar un turno en el sistema:
• Turno ID: #${turnoCreado.id}
• Servicio: ${servName}
• Fecha: ${formatLongDate(turnoCreado.fecha_hora)}
• Hora: ${hora} hs
• A nombre de: ${clientName} (DNI: ${cliente.dni})
• Teléfono: ${cliente.telefono}

Adjunto el comprobante de transferencia de la seña por ${formatCurrency(STUDIO_CONFIG.payment.senaSugerida)}.`;

    return `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(mensaje)}`;
  };

  return (
    <section id="reservar" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Cabecera del Módulo de Reservas */}
      <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-slate-700" />
            Solicitud y Reserva de Turnos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Completa los 4 pasos para registrar un turno en la agenda del estudio
          </p>
        </div>

        {/* Barra de pasos sobria */}
        {paso < 5 && (
          <div className="flex items-center gap-2 text-xs">
            {[
              { num: 1, label: '1. Servicio' },
              { num: 2, label: '2. Profesional' },
              { num: 3, label: '3. Fecha y Hora' },
              { num: 4, label: '4. Cliente' },
            ].map((step) => {
              const isCompleted = paso > step.num;
              const isCurrent = paso === step.num;

              return (
                <div
                  key={step.num}
                  className={`px-3 py-1.5 rounded-md font-semibold border transition-colors ${
                    isCurrent
                      ? 'bg-slate-900 text-white border-slate-900'
                      : isCompleted
                      ? 'bg-slate-100 text-slate-700 border-slate-300'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cuerpo del Wizard */}
      <div>
        {/* PASO 1: SELECCIÓN DE SERVICIO */}
        {paso === 1 && (
          <div className="p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Paso 1: Selecciona el servicio a realizar
              </h3>
              <p className="text-xs text-slate-500">
                Haz clic sobre un servicio de la lista para continuar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {servicios
                .filter((s) => s.activo)
                .map((servicio) => {
                  const isSelected = servicioId === servicio.id;
                  return (
                    <div
                      key={servicio.id}
                      onClick={() => setServicioId(servicio.id)}
                      className={`cursor-pointer rounded-lg p-4 border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 hover:border-slate-400 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-bold text-slate-900 text-sm">
                            {servicio.nombre}
                          </span>
                          <span className="font-bold text-slate-900 text-sm shrink-0">
                            {formatCurrency(servicio.precio)}
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs line-clamp-2 mb-3">
                          {servicio.descripcion}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                        <span className="flex items-center gap-1">
                          <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                          {servicio.duracion || 60} min
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isSelected ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {isSelected ? 'Seleccionado' : 'Elegir'}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                disabled={!servicioId}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
              >
                Siguiente: Profesional
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: SELECCIÓN DE PROFESIONAL */}
        {paso === 2 && (
          <div className="p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Paso 2: Selecciona profesional
              </h3>
              <p className="text-xs text-slate-500">
                Servicio elegido: <strong className="text-slate-800">{servicioActual?.nombre}</strong> ({formatCurrency(servicioActual?.precio)})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {profesionales
                .filter((p) => p.activo)
                .map((prof) => {
                  const isSelected = profesionalId === prof.id;
                  return (
                    <div
                      key={prof.id}
                      onClick={() => setProfesionalId(prof.id)}
                      className={`cursor-pointer rounded-lg p-4 border transition-all flex items-center gap-3.5 ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 hover:border-slate-400 bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-md bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-sm shrink-0">
                        {prof.nombre.charAt(0)}
                        {prof.apellido.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">
                          {prof.nombre} {prof.apellido}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {prof.especialidad || 'Manicuría Integral'}
                        </p>
                      </div>
                      {isSelected && (
                        <span className="text-xs font-bold text-slate-900">✓</span>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={!profesionalId}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
              >
                Siguiente: Fecha y Hora
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: SELECCIÓN DE FECHA Y HORARIO */}
        {paso === 3 && (
          <div className="p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Paso 3: Selecciona fecha y horario disponible
              </h3>
              <p className="text-xs text-slate-500">
                Agenda de <strong className="text-slate-800">{profesionalActual?.nombre} {profesionalActual?.apellido}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Fecha */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fecha del Turno:
                </label>
                <input
                  type="date"
                  min={fecha}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm text-slate-900 bg-white"
                />
              </div>

              {/* Horarios */}
              <div className="md:col-span-8">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Horarios para el {fecha}:
                </label>

                {cargandoHorarios ? (
                  <div className="p-6 text-center bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-slate-700 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-slate-600 font-medium">
                      Consultando horarios disponibles...
                    </span>
                  </div>
                ) : errorHorarios ? (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg flex items-center gap-2">
                    <AlertCircleIcon className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>{errorHorarios}</span>
                  </div>
                ) : horariosDisponibles.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-300">
                    <p className="text-xs text-slate-500">
                      No hay horarios fijos activos configurados para esta fecha.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {horariosDisponibles.map((item) => {
                      const isSelected = hora === item.hora;
                      if (!item.disponible) {
                        return (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 text-center text-xs font-medium cursor-not-allowed"
                            title="Horario ocupado"
                          >
                            <span className="line-through block">{item.hora} hs</span>
                            <span className="text-[10px] uppercase block">Ocupado</span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHora(item.hora)}
                          className={`p-2.5 rounded-lg border text-xs font-semibold transition-all text-center ${
                            isSelected
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white border-slate-300 text-slate-800 hover:border-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          {item.hora} hs
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={!fecha || !hora}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
              >
                Siguiente: Datos del Cliente
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 4: FORMULARIO DE DATOS DEL CLIENTE */}
        {paso === 4 && (
          <form onSubmit={handleSubmitReserva} className="p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Paso 4: Datos del Cliente
              </h3>
              <p className="text-xs text-slate-500">
                Ingresa los datos para identificar al cliente por DNI y registrar el turno.
              </p>
            </div>

            {/* Resumen compacto */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 mb-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Servicio:</span>
                <span className="font-bold text-slate-900">
                  {servicioActual?.nombre} ({formatCurrency(servicioActual?.precio)})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Profesional:</span>
                <span className="font-bold text-slate-900">
                  {profesionalActual?.nombre} {profesionalActual?.apellido}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Fecha y Hora:</span>
                <span className="font-bold text-slate-900">
                  {fecha} — {hora} hs
                </span>
              </div>
            </div>

            {errorEnvio && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertCircleIcon className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorEnvio}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nombre"
                  value={cliente.nombre}
                  onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Apellido"
                  value={cliente.apellido}
                  onChange={(e) => setCliente({ ...cliente, apellido: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  DNI (Sin puntos) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 38123456"
                  value={cliente.dni}
                  onChange={(e) => setCliente({ ...cliente, dni: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. 3875551234"
                  value={cliente.telefono}
                  onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo Electrónico (Opcional)
                </label>
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={cliente.correo}
                  onChange={(e) => setCliente({ ...cliente, correo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Observaciones (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Notas adicionales"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={enviando}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                {enviando ? 'Registrando...' : 'Confirmar Solicitud de Turno'}
                <CheckIcon className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* PASO 5: PANTALLA DE CONFIRMACIÓN DE RESERVA */}
        {paso === 5 && turnoCreado && (
          <div className="p-6 sm:p-8 max-w-2xl mx-auto">
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 mb-6 flex items-start gap-3">
              <ClockIcon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-amber-900 block text-sm">
                  Turno #{turnoCreado.id} Registrado — Estado: Pendiente de Confirmación
                </span>
                <p className="text-amber-800 mt-1">
                  El turno se encuentra reservado temporalmente. Para confirmarlo de manera definitiva, debes transferir la seña de{' '}
                  <strong>{formatCurrency(STUDIO_CONFIG.payment.senaSugerida)}</strong> y enviar el comprobante por WhatsApp.
                </p>
              </div>
            </div>

            {/* Detalle del turno y datos bancarios en 2 columnas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1.5">
                  Resumen del Turno
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Servicio:</span>
                  <span className="font-semibold text-slate-900">{servicioActual?.nombre}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Profesional:</span>
                  <span className="font-semibold text-slate-900">
                    {profesionalActual?.nombre} {profesionalActual?.apellido}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fecha y Hora:</span>
                  <span className="font-semibold text-slate-900">{fecha} - {hora} hs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Cliente:</span>
                  <span className="font-semibold text-slate-900">
                    {cliente.nombre} {cliente.apellido} ({cliente.dni})
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500">Valor del Servicio:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(servicioActual?.precio)}</span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1.5">
                  Datos Bancarios para Seña
                </h4>

                <div className="flex items-center justify-between bg-white px-3 py-2 rounded border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Alias</span>
                    <span className="font-mono font-bold text-slate-900">{STUDIO_CONFIG.payment.alias}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(STUDIO_CONFIG.payment.alias, 'alias')}
                    className="px-2 py-1 text-[11px] font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1"
                  >
                    {copiadoAlias ? <CheckIcon className="w-3 h-3 text-emerald-600" /> : <CopyIcon className="w-3 h-3" />}
                    {copiadoAlias ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white px-3 py-2 rounded border border-slate-200">
                  <div className="overflow-hidden">
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">CBU / CVU</span>
                    <span className="font-mono text-[11px] text-slate-800 truncate block">{STUDIO_CONFIG.payment.cbu}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(STUDIO_CONFIG.payment.cbu, 'cbu')}
                    className="px-2 py-1 text-[11px] font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 shrink-0 ml-2"
                  >
                    {copiadoCbu ? <CheckIcon className="w-3 h-3 text-emerald-600" /> : <CopyIcon className="w-3 h-3" />}
                    {copiadoCbu ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <div className="text-[11px] text-slate-500 flex justify-between pt-0.5">
                  <span>{STUDIO_CONFIG.payment.bank}</span>
                  <span>Titular: {STUDIO_CONFIG.payment.holder}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleReiniciar}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
              >
                Registrar Otro Turno
              </button>

              <a
                href={getWhatsAppComprobanteUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" />
                Enviar Comprobante por WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
