'use client';

import React, { useState, useEffect } from 'react';
import { Servicio, Profesional, Turno } from '@/types/database';
import { STUDIO_CONFIG } from '@/lib/constants';
import {
  getTodayDateString,
  formatCurrency,
  formatLongDate,
  isSlotInPast,
} from '@/lib/date-utils';
import {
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
  pasado?: boolean;
  ocupado?: boolean;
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
  const [hoy, setHoy] = useState<string>('');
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
    const today = getTodayDateString();
    setHoy(today);
    setFecha(today);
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
    const mensaje = `¡Hola ${STUDIO_CONFIG.name}! Acabo de solicitar un turno en la web:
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
    <section id="reservar" className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-xs overflow-hidden">
      {/* Cabecera del Módulo de Reservas */}
      <div className="p-6 sm:p-8 border-b border-[#F3E6E3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCECE8] text-[#8C4A3E] mb-1.5">
            Turnos Online
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2D2928] flex items-center gap-2">
            Reserva tu Turno
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6563] mt-0.5">
            Completa los 4 pasos para agendar tu cita en {STUDIO_CONFIG.name}
          </p>
        </div>

        {/* Barra de pasos */}
        {paso < 5 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { num: 1, label: '1. Servicio' },
              { num: 2, label: '2. Profesional' },
              { num: 3, label: '3. Fecha y Hora' },
              { num: 4, label: '4. Tus Datos' },
            ].map((step) => {
              const isCompleted = paso > step.num;
              const isCurrent = paso === step.num;

              return (
                <div
                  key={step.num}
                  className={`px-3.5 py-2 rounded-xl font-semibold border transition-colors ${
                    isCurrent
                      ? 'bg-[#E5988B] text-white border-[#E5988B] shadow-2xs'
                      : isCompleted
                      ? 'bg-[#FCECE8] text-[#8C4A3E] border-[#E5988B]/50'
                      : 'bg-[#FDF9F8] text-[#6E6563] border-[#F3E6E3]'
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
          <div className="p-6 sm:p-8">
            <div className="mb-5">
              <h3 className="text-base font-serif font-bold text-[#2D2928]">
                Paso 1: Selecciona el servicio que deseas realizarte
              </h3>
              <p className="text-xs text-[#6E6563] mt-0.5">
                Elige uno de nuestros tratamientos activos para continuar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {servicios
                .filter((s) => s.activo)
                .map((servicio) => {
                  const isSelected = servicioId === servicio.id;
                  return (
                    <div
                      key={servicio.id}
                      onClick={() => setServicioId(servicio.id)}
                      className={`cursor-pointer rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#FCECE8] border-[#E5988B] ring-1 ring-[#E5988B] text-[#8C4A3E]'
                          : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60 hover:bg-[#FDF9F8]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-serif font-bold text-[#2D2928] text-sm sm:text-base">
                            {servicio.nombre}
                          </span>
                          <span className="font-bold text-[#8C4A3E] text-sm shrink-0">
                            {formatCurrency(servicio.precio)}
                          </span>
                        </div>
                        <p className="text-[#6E6563] text-xs line-clamp-2 mb-3 leading-relaxed">
                          {servicio.descripcion}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#F3E6E3]">
                        <span className="flex items-center gap-1 text-[#6E6563]">
                          <ClockIcon className="w-3.5 h-3.5 text-[#E5988B]" />
                          {servicio.duracion || 60} min
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isSelected ? 'text-[#8C4A3E]' : 'text-[#6E6563]'
                          }`}
                        >
                          {isSelected ? '✓ Seleccionado' : 'Seleccionar'}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="mt-8 pt-5 border-t border-[#F3E6E3] flex justify-end">
              <button
                type="button"
                disabled={!servicioId}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
              >
                Continuar con Profesional
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: SELECCIÓN DE PROFESIONAL */}
        {paso === 2 && (
          <div className="p-6 sm:p-8">
            <div className="mb-5">
              <h3 className="text-base font-serif font-bold text-[#2D2928]">
                Paso 2: Elige a tu profesional
              </h3>
              <p className="text-xs text-[#6E6563] mt-0.5">
                Servicio elegido: <strong className="text-[#2D2928]">{servicioActual?.nombre}</strong> ({formatCurrency(servicioActual?.precio)})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profesionales
                .filter((p) => p.activo)
                .map((prof) => {
                  const isSelected = profesionalId === prof.id;
                  return (
                    <div
                      key={prof.id}
                      onClick={() => setProfesionalId(prof.id)}
                      className={`cursor-pointer rounded-2xl p-4 border transition-all flex items-center gap-3.5 ${
                        isSelected
                          ? 'bg-[#FCECE8] border-[#E5988B] ring-1 ring-[#E5988B]'
                          : 'bg-[#FFFFFF] border-[#F3E6E3] hover:border-[#E5988B]/60 hover:bg-[#FDF9F8]'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#FCECE8] border border-[#E5988B]/40 flex items-center justify-center text-[#8C4A3E] font-serif font-bold text-sm shrink-0">
                        {prof.nombre.charAt(0)}
                        {prof.apellido.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif font-bold text-[#2D2928] text-sm sm:text-base truncate">
                          {prof.nombre} {prof.apellido}
                        </p>
                        <p className="text-xs text-[#8C4A3E] font-medium truncate">
                          {prof.especialidad || 'Manicuría Integral'}
                        </p>
                      </div>
                      {isSelected && (
                        <span className="text-sm font-bold text-[#8C4A3E]">✓</span>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="mt-8 pt-5 border-t border-[#F3E6E3] flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] hover:bg-[#FCECE8] text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={!profesionalId}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
              >
                Siguiente: Fecha y Hora
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: SELECCIÓN DE FECHA Y HORARIO */}
        {paso === 3 && (
          <div className="p-6 sm:p-8">
            <div className="mb-5">
              <h3 className="text-base font-serif font-bold text-[#2D2928]">
                Paso 3: Selecciona fecha y horario disponible
              </h3>
              <p className="text-xs text-[#6E6563] mt-0.5">
                Agenda de <strong className="text-[#2D2928]">{profesionalActual?.nombre} {profesionalActual?.apellido}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Fecha */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-[#2D2928] mb-1.5">
                  Fecha del Turno:
                </label>
                <input
                  type="date"
                  min={hoy}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928] bg-[#FDF9F8]"
                />
              </div>

              {/* Horarios */}
              <div className="md:col-span-8">
                <label className="block text-xs font-semibold text-[#2D2928] mb-1.5">
                  Horarios Disponibles ({fecha}):
                </label>

                {cargandoHorarios ? (
                  <div className="p-6 text-center bg-[#FDF9F8] rounded-2xl border border-[#F3E6E3] flex items-center justify-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-[#6E6563] font-medium">
                      Consultando horarios disponibles...
                    </span>
                  </div>
                ) : errorHorarios ? (
                  <div className="p-3.5 bg-[#FCECE8] border border-[#E5988B] text-[#8C4A3E] text-xs rounded-xl flex items-center gap-2">
                    <AlertCircleIcon className="w-4 h-4 shrink-0 text-[#8C4A3E]" />
                    <span>{errorHorarios}</span>
                  </div>
                ) : horariosDisponibles.length === 0 ? (
                  <div className="p-6 text-center bg-[#FDF9F8] rounded-2xl border border-dashed border-[#F3E6E3]">
                    <p className="text-xs text-[#6E6563]">
                      No hay horarios configurados para esta fecha.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {horariosDisponibles.map((item) => {
                        const isSelected = hora === item.hora;
                        const esPasado = Boolean(item.pasado) || isSlotInPast(fecha, item.hora);
                        const noDisponible = !item.disponible || esPasado;

                        if (noDisponible) {
                          return (
                            <div
                              key={item.id}
                              className="p-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#6E6563]/40 text-center text-xs font-medium cursor-not-allowed"
                              title={esPasado ? 'Este horario ya pasó' : 'Horario ocupado'}
                            >
                              <span className="line-through block">{item.hora} hs</span>
                              <span className="text-[10px] uppercase block">
                                {esPasado ? 'Pasado' : 'Ocupado'}
                              </span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setHora(item.hora)}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all text-center ${
                              isSelected
                                ? 'bg-[#E5988B] text-white border-[#E5988B] shadow-2xs'
                                : 'bg-white border-[#F3E6E3] text-[#2D2928] hover:border-[#E5988B] hover:bg-[#FCECE8] hover:text-[#8C4A3E]'
                            }`}
                          >
                            {item.hora} hs
                          </button>
                        );
                      })}
                    </div>

                    {horariosDisponibles.every((item) => !item.disponible || Boolean(item.pasado) || isSlotInPast(fecha, item.hora)) && (
                      <p className="text-xs text-[#8C4A3E] bg-[#FCECE8] border border-[#E5988B]/40 rounded-xl px-3.5 py-2.5">
                        No quedan horarios disponibles para esta fecha. Prueba seleccionando otro día.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#F3E6E3] flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] hover:bg-[#FCECE8] text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={!fecha || !hora}
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
              >
                Siguiente: Tus Datos
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 4: FORMULARIO DE DATOS DEL CLIENTE */}
        {paso === 4 && (
          <form onSubmit={handleSubmitReserva} className="p-6 sm:p-8">
            <div className="mb-5">
              <h3 className="text-base font-serif font-bold text-[#2D2928]">
                Paso 4: Completa tus datos personales
              </h3>
              <p className="text-xs text-[#6E6563] mt-0.5">
                Con estos datos identificaremos tu reserva por DNI en el salón.
              </p>
            </div>

            {/* Resumen en durazno pastel #FCECE8 */}
            <div className="p-4 rounded-2xl bg-[#FCECE8] border border-[#E5988B]/50 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-[#8C4A3E]/80 font-medium block">Servicio:</span>
                <span className="font-bold text-[#2D2928]">
                  {servicioActual?.nombre} ({formatCurrency(servicioActual?.precio)})
                </span>
              </div>
              <div>
                <span className="text-[#8C4A3E]/80 font-medium block">Profesional:</span>
                <span className="font-bold text-[#2D2928]">
                  {profesionalActual?.nombre} {profesionalActual?.apellido}
                </span>
              </div>
              <div>
                <span className="text-[#8C4A3E]/80 font-medium block">Fecha y Hora:</span>
                <span className="font-bold text-[#8C4A3E]">
                  {fecha} — {hora} hs
                </span>
              </div>
            </div>

            {errorEnvio && (
              <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircleIcon className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorEnvio}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Tu nombre"
                  value={cliente.nombre}
                  onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  Apellido *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Tu apellido"
                  value={cliente.apellido}
                  onChange={(e) => setCliente({ ...cliente, apellido: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  DNI (Sin puntos) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 38123456"
                  value={cliente.dni}
                  onChange={(e) => setCliente({ ...cliente, dni: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. 3875551234"
                  value={cliente.telefono}
                  onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  Correo Electrónico (Opcional)
                </label>
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={cliente.correo}
                  onChange={(e) => setCliente({ ...cliente, correo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2928] mb-1">
                  Observaciones (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Notas o preferencias"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
                />
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#F3E6E3] flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={enviando}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] hover:bg-[#FCECE8] text-xs font-semibold transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
              >
                {enviando ? 'Registrando...' : 'Confirmar Reserva'}
                <CheckIcon className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* PASO 5: PANTALLA DE CONFIRMACIÓN DE RESERVA */}
        {paso === 5 && turnoCreado && (
          <div className="p-6 sm:p-8 max-w-2xl mx-auto">
            <div className="p-4 rounded-2xl bg-[#FCECE8] border border-[#E5988B] mb-6 flex items-start gap-3">
              <ClockIcon className="w-5 h-5 text-[#8C4A3E] shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-serif font-bold text-[#2D2928] block text-sm">
                  Turno #{turnoCreado.id} Registrado — Pendiente de Confirmación
                </span>
                <p className="text-[#8C4A3E] mt-1 leading-relaxed">
                  Tu solicitud fue agendada. Para confirmar el turno definitivamente, transfiere la seña de{' '}
                  <strong>{formatCurrency(STUDIO_CONFIG.payment.senaSugerida)}</strong> y envíanos el comprobante por WhatsApp.
                </p>
              </div>
            </div>

            {/* Detalle del turno y datos bancarios */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
              <div className="p-5 rounded-2xl bg-[#FDF9F8] border border-[#F3E6E3] space-y-2.5">
                <h4 className="font-bold text-[#2D2928] uppercase text-[11px] tracking-wider border-b border-[#F3E6E3] pb-2">
                  Resumen del Turno
                </h4>
                <div className="flex justify-between">
                  <span className="text-[#6E6563]">Servicio:</span>
                  <span className="font-semibold text-[#2D2928]">{servicioActual?.nombre}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6563]">Profesional:</span>
                  <span className="font-semibold text-[#2D2928]">
                    {profesionalActual?.nombre} {profesionalActual?.apellido}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6563]">Fecha y Hora:</span>
                  <span className="font-semibold text-[#2D2928]">{fecha} - {hora} hs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6563]">Clienta:</span>
                  <span className="font-semibold text-[#2D2928]">
                    {cliente.nombre} {cliente.apellido} ({cliente.dni})
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#F3E6E3]">
                  <span className="text-[#6E6563]">Valor del Servicio:</span>
                  <span className="font-bold text-[#8C4A3E]">{formatCurrency(servicioActual?.precio)}</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#FDF9F8] border border-[#F3E6E3] space-y-2.5">
                <h4 className="font-bold text-[#2D2928] uppercase text-[11px] tracking-wider border-b border-[#F3E6E3] pb-2">
                  Datos para Transferir la Seña
                </h4>

                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-[#F3E6E3]">
                  <div>
                    <span className="text-[10px] text-[#6E6563] block uppercase font-semibold">Alias</span>
                    <span className="font-mono font-bold text-[#2D2928]">{STUDIO_CONFIG.payment.alias}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(STUDIO_CONFIG.payment.alias, 'alias')}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FCECE8] hover:bg-[#E5988B] text-[#8C4A3E] hover:text-white transition-colors flex items-center gap-1"
                  >
                    {copiadoAlias ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
                    {copiadoAlias ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-[#F3E6E3]">
                  <div className="overflow-hidden">
                    <span className="text-[10px] text-[#6E6563] block uppercase font-semibold">CBU / CVU</span>
                    <span className="font-mono text-[11px] text-[#2D2928] truncate block">{STUDIO_CONFIG.payment.cbu}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(STUDIO_CONFIG.payment.cbu, 'cbu')}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FCECE8] hover:bg-[#E5988B] text-[#8C4A3E] hover:text-white transition-colors flex items-center gap-1 shrink-0 ml-2"
                  >
                    {copiadoCbu ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
                    {copiadoCbu ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <div className="text-[11px] text-[#6E6563] flex justify-between pt-0.5">
                  <span>{STUDIO_CONFIG.payment.bank}</span>
                  <span>Titular: {STUDIO_CONFIG.payment.holder}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#F3E6E3]">
              <button
                type="button"
                onClick={handleReiniciar}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] hover:bg-[#FCECE8] text-xs font-semibold transition-colors"
              >
                Reservar Otro Turno
              </button>

              <a
                href={getWhatsAppComprobanteUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs sm:text-sm shadow-2xs transition-colors"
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
