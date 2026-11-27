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
    const mensaje = `¡Hola ${STUDIO_CONFIG.name}! Acabo de solicitar un turno en la web:
• Turno ID: #${turnoCreado.id}
• Servicio: ${servName}
• Fecha: ${formatLongDate(turnoCreado.fecha_hora)}
• Hora: ${hora} hs
• A nombre de: ${clientName} (DNI: ${cliente.dni})
• Teléfono: ${cliente.telefono}

Adjunto el comprobante de transferencia de la seña por ${formatCurrency(STUDIO_CONFIG.payment.senaSugerida)}. ¡Muchas gracias!`;

    return `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(mensaje)}`;
  };

  return (
    <section id="reservar" className="py-16 sm:py-24 bg-gradient-to-b from-[#FFF7FA] via-[#FFF0F6] to-[#FFF7FA] relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Encabezado */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-pink-100 border border-pink-200 text-pink-600 text-xs font-bold tracking-wide uppercase mb-2">
            <CalendarIcon className="w-3.5 h-3.5 text-pink-500" />
            Agenda Online
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-pink-950">
            Reserva tu Turno en Minutos
          </h2>
          <p className="mt-2 text-pink-900/70 text-sm max-w-md mx-auto">
            Elige el servicio, la profesional de tu preferencia y el horario que mejor se adapte a tu día.
          </p>
        </div>

        {/* Indicador de Pasos (Steps Bar en Rosa Pastel) */}
        {paso < 5 && (
          <div className="mb-10">
            <div className="flex items-center justify-between max-w-2xl mx-auto relative">
              <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-pink-200/70 rounded-full -z-0" />
              {[
                { num: 1, label: 'Servicio' },
                { num: 2, label: 'Profesional' },
                { num: 3, label: 'Fecha y Hora' },
                { num: 4, label: 'Tus Datos' },
              ].map((step) => {
                const isCompleted = paso > step.num;
                const isCurrent = paso === step.num;

                return (
                  <div key={step.num} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isCompleted
                          ? 'bg-pink-400 text-white shadow-sm shadow-pink-200 border-2 border-white'
                          : isCurrent
                          ? 'bg-gradient-to-tr from-pink-500 to-rose-400 text-white ring-4 ring-pink-200/90 shadow-md'
                          : 'bg-white text-pink-300 border-2 border-pink-200'
                      }`}
                    >
                      {isCompleted ? <CheckIcon className="w-4 h-4" /> : step.num}
                    </div>
                    <span
                      className={`text-[11px] font-semibold mt-1.5 ${
                        isCurrent ? 'text-pink-900 font-extrabold' : 'text-pink-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Contenedor Principal del Wizard */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-pink-200/50 border-2 border-pink-100 overflow-hidden">
          
          {/* PASO 1: SELECCIÓN DE SERVICIO */}
          {paso === 1 && (
            <div className="p-6 sm:p-10">
              <h3 className="font-serif text-xl font-bold text-pink-950 mb-1.5">
                1. Selecciona el servicio que deseas
              </h3>
              <p className="text-pink-800/70 text-xs sm:text-sm mb-6">
                Elige el tratamiento o diseño que vas a realizarte hoy.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[460px] overflow-y-auto pr-1">
                {servicios
                  .filter((s) => s.activo)
                  .map((servicio) => {
                    const isSelected = servicioId === servicio.id;
                    return (
                      <div
                        key={servicio.id}
                        onClick={() => setServicioId(servicio.id)}
                        className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-pink-400 bg-pink-50/80 shadow-md shadow-pink-100 ring-2 ring-pink-200'
                            : 'border-pink-100 hover:border-pink-300 bg-[#FFFBFD] hover:bg-pink-50/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="font-serif font-bold text-pink-950 text-sm sm:text-base">
                              {servicio.nombre}
                            </span>
                            <span className="font-serif font-extrabold text-sm text-pink-600">
                              {formatCurrency(servicio.precio)}
                            </span>
                          </div>
                          <p className="text-pink-900/65 text-xs line-clamp-2 mb-3">
                            {servicio.descripcion}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-xs text-pink-400 pt-2 border-t border-pink-100">
                          <span className="flex items-center gap-1 font-medium text-pink-500">
                            <ClockIcon className="w-3.5 h-3.5 text-pink-400" />
                            {servicio.duracion || 60} min
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? 'text-pink-600' : 'text-pink-400'
                            }`}
                          >
                            {isSelected ? '✓ Seleccionado' : 'Elegir'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  disabled={!servicioId}
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-pink-200 transition-all"
                >
                  Continuar
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PASO 2: SELECCIÓN DE PROFESIONAL */}
          {paso === 2 && (
            <div className="p-6 sm:p-10">
              <h3 className="font-serif text-xl font-bold text-pink-950 mb-1.5">
                2. Elige a tu profesional
              </h3>
              <p className="text-pink-800/70 text-xs sm:text-sm mb-6">
                Todas nuestras manicuristas están certificadas y especializadas en técnicas de vanguardia.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profesionales
                  .filter((p) => p.activo)
                  .map((prof) => {
                    const isSelected = profesionalId === prof.id;
                    return (
                      <div
                        key={prof.id}
                        onClick={() => setProfesionalId(prof.id)}
                        className={`cursor-pointer rounded-2xl p-5 border-2 transition-all flex items-center gap-4 ${
                          isSelected
                            ? 'border-pink-400 bg-pink-50/80 shadow-md shadow-pink-100 ring-2 ring-pink-200'
                            : 'border-pink-100 hover:border-pink-300 bg-[#FFFBFD] hover:bg-pink-50/40'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-200 to-rose-200 flex items-center justify-center text-pink-800 font-extrabold text-base shrink-0 border border-white shadow-xs">
                          {prof.nombre.charAt(0)}
                          {prof.apellido.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="font-serif font-bold text-pink-950 text-sm sm:text-base">
                            {prof.nombre} {prof.apellido}
                          </p>
                          <p className="text-xs text-pink-500 font-semibold mt-0.5">
                            {prof.especialidad || 'Manicuría Integral'}
                          </p>
                        </div>
                        <div className="text-sm font-extrabold text-pink-500">
                          {isSelected ? '✓' : ''}
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-pink-200 text-pink-700 hover:bg-pink-50 text-sm font-bold transition-all"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                  Atrás
                </button>
                <button
                  type="button"
                  disabled={!profesionalId}
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-pink-200 transition-all"
                >
                  Continuar
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PASO 3: SELECCIÓN DE FECHA Y HORARIO */}
          {paso === 3 && (
            <div className="p-6 sm:p-10">
              <h3 className="font-serif text-xl font-bold text-pink-950 mb-1.5">
                3. Selecciona la fecha y el horario
              </h3>
              <p className="text-pink-800/70 text-xs sm:text-sm mb-6">
                Consultando disponibilidad en tiempo real para{' '}
                <strong className="text-pink-900">
                  {profesionalActual?.nombre} {profesionalActual?.apellido}
                </strong>
                .
              </p>

              {/* Selector de Fecha */}
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-800 mb-2">
                  Fecha de la Cita:
                </label>
                <input
                  type="date"
                  min={fecha}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full sm:w-72 px-4 py-3 rounded-2xl border-2 border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300 font-semibold text-pink-950 text-sm bg-pink-50/40"
                />
              </div>

              {/* Grid de Horarios */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-800 mb-2">
                  Horarios Disponibles para el {fecha}:
                </label>

                {cargandoHorarios ? (
                  <div className="p-8 text-center bg-pink-50/60 rounded-2xl border border-pink-200 flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-pink-800 font-semibold">
                      Consultando agenda del salón...
                    </span>
                  </div>
                ) : errorHorarios ? (
                  <div className="p-4 bg-pink-50 border border-pink-200 text-pink-800 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircleIcon className="w-4 h-4 shrink-0 text-pink-500" />
                    <span>{errorHorarios}</span>
                  </div>
                ) : horariosDisponibles.length === 0 ? (
                  <div className="p-6 text-center bg-pink-50/40 rounded-2xl border-2 border-dashed border-pink-200">
                    <p className="text-xs text-pink-700 font-medium">
                      No hay horarios configurados para esta fecha. Intenta con otro día.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {horariosDisponibles.map((item) => {
                      const isSelected = hora === item.hora;
                      if (!item.disponible) {
                        return (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-xl border border-pink-100 bg-pink-50/50 text-pink-300 text-center text-xs font-semibold cursor-not-allowed flex flex-col items-center justify-center"
                            title="Horario ocupado"
                          >
                            <span className="line-through">{item.hora} hs</span>
                            <span className="text-[10px] uppercase font-normal text-pink-300 mt-0.5">
                              Ocupado
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHora(item.hora)}
                          className={`p-3 rounded-xl border-2 text-xs font-bold transition-all text-center ${
                            isSelected
                              ? 'bg-gradient-to-r from-pink-400 to-rose-400 text-white border-pink-400 shadow-md shadow-pink-200 ring-2 ring-pink-200'
                              : 'bg-white border-pink-200/80 text-pink-900 hover:border-pink-400 hover:bg-pink-50'
                          }`}
                        >
                          {item.hora} hs
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Botones */}
              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-pink-200 text-pink-700 hover:bg-pink-50 text-sm font-bold transition-all"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                  Atrás
                </button>
                <button
                  type="button"
                  disabled={!fecha || !hora}
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-pink-200 transition-all"
                >
                  Continuar
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PASO 4: FORMULARIO DE DATOS DEL CLIENTE */}
          {paso === 4 && (
            <form onSubmit={handleSubmitReserva} className="p-6 sm:p-10">
              <h3 className="font-serif text-xl font-bold text-pink-950 mb-1.5">
                4. Completa tus datos de contacto
              </h3>
              <p className="text-pink-800/70 text-xs sm:text-sm mb-6">
                Con estos datos confirmaremos tu turno y te enviaremos recordatorios.
              </p>

              {/* Resumen de Cita Seleccionada */}
              <div className="p-4 rounded-2xl bg-pink-50/90 border border-pink-200 mb-6 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-pink-400 uppercase font-bold text-[10px] block">Servicio</span>
                  <span className="font-serif font-bold text-pink-950 text-sm">
                    {servicioActual?.nombre} ({formatCurrency(servicioActual?.precio)})
                  </span>
                </div>
                <div>
                  <span className="text-pink-400 uppercase font-bold text-[10px] block">Profesional</span>
                  <span className="font-semibold text-pink-900">
                    {profesionalActual?.nombre} {profesionalActual?.apellido}
                  </span>
                </div>
                <div>
                  <span className="text-pink-400 uppercase font-bold text-[10px] block">Cita</span>
                  <span className="font-extrabold text-pink-600">
                    {fecha} a las {hora} hs
                  </span>
                </div>
              </div>

              {errorEnvio && (
                <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircleIcon className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{errorEnvio}</span>
                </div>
              )}

              {/* Campos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    Nombre <span className="text-pink-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Valentina"
                    value={cliente.nombre}
                    onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    Apellido <span className="text-pink-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Gómez"
                    value={cliente.apellido}
                    onChange={(e) => setCliente({ ...cliente, apellido: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    DNI <span className="text-pink-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 38123456"
                    value={cliente.dni}
                    onChange={(e) => setCliente({ ...cliente, dni: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                  <p className="text-[11px] text-pink-400 mt-1">Sin puntos ni espacios.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    Teléfono / WhatsApp <span className="text-pink-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej. 387 154 123456"
                    value={cliente.telefono}
                    onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                  <p className="text-[11px] text-pink-400 mt-1">Con código de área.</p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    Correo Electrónico (Opcional)
                  </label>
                  <input
                    type="email"
                    placeholder="Ej. valentina@ejemplo.com"
                    value={cliente.correo}
                    onChange={(e) => setCliente({ ...cliente, correo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-pink-900 mb-1">
                    Notas o Preferencias (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej. Traigo diseño previo para retirar / Tengo uñas frágiles..."
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
                  />
                </div>
              </div>

              {/* Botones */}
              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={enviando}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-pink-200 text-pink-700 hover:bg-pink-50 text-sm font-bold transition-all"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                  Atrás
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-400 via-pink-500 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-50 text-white text-sm font-bold shadow-lg shadow-pink-200 transition-all active:scale-95"
                >
                  {enviando ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Registrando Turno...
                    </>
                  ) : (
                    <>
                      Confirmar Reserva
                      <CheckIcon className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* PASO 5: PANTALLA DE CONFIRMACIÓN DE RESERVA */}
          {paso === 5 && turnoCreado && (
            <div className="p-6 sm:p-10 text-center bg-gradient-to-b from-white to-[#FFF7FA]">
              
              {/* Badge Icon */}
              <div className="w-16 h-16 rounded-full bg-pink-100 border-2 border-pink-200 text-pink-500 mx-auto flex items-center justify-center mb-4 shadow-sm">
                <ClockIcon className="w-8 h-8" />
              </div>

              <span className="inline-block px-4 py-1 rounded-full bg-pink-100 border border-pink-200 text-pink-700 text-xs font-bold uppercase tracking-wider mb-2">
                Turno #{turnoCreado.id} - Pendiente de Confirmación
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-pink-950 mb-2">
                ¡Tu solicitud fue registrada con éxito!
              </h3>
              <p className="text-pink-900/75 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed mb-6">
                Para garantizar tu lugar en la agenda, solicitamos el pago de una seña de{' '}
                <strong className="text-pink-600 font-extrabold">
                  {formatCurrency(STUDIO_CONFIG.payment.senaSugerida)}
                </strong>
                . El turno quedará formalmente confirmado una vez recibido el comprobante.
              </p>

              {/* Resumen del Turno */}
              <div className="bg-pink-50/70 rounded-2xl p-5 border border-pink-200 text-left max-w-lg mx-auto mb-6 space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between border-b border-pink-100 pb-2">
                  <span className="text-pink-600 font-medium">Servicio:</span>
                  <span className="font-bold text-pink-950">{servicioActual?.nombre}</span>
                </div>
                <div className="flex justify-between border-b border-pink-100 pb-2">
                  <span className="text-pink-600 font-medium">Profesional:</span>
                  <span className="font-semibold text-pink-950">
                    {profesionalActual?.nombre} {profesionalActual?.apellido}
                  </span>
                </div>
                <div className="flex justify-between border-b border-pink-100 pb-2">
                  <span className="text-pink-600 font-medium">Fecha y Hora:</span>
                  <span className="font-bold text-pink-950">
                    {formatLongDate(turnoCreado.fecha_hora)} a las {hora} hs
                  </span>
                </div>
                <div className="flex justify-between border-b border-pink-100 pb-2">
                  <span className="text-pink-600 font-medium">A nombre de:</span>
                  <span className="font-semibold text-pink-950">
                    {cliente.nombre} {cliente.apellido} (DNI: {cliente.dni})
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-pink-600 font-medium">Precio Total Estimado:</span>
                  <span className="font-extrabold text-pink-700">
                    {formatCurrency(servicioActual?.precio)}
                  </span>
                </div>
              </div>

              {/* Datos Bancarios para la Seña */}
              <div className="bg-[#FFF0F6] border-2 border-pink-200 rounded-2xl p-5 text-left max-w-lg mx-auto mb-8 shadow-sm">
                <h4 className="font-bold text-pink-900 text-xs sm:text-sm flex items-center gap-1.5 mb-3">
                  <AlertCircleIcon className="w-4 h-4 text-pink-500" />
                  Datos para Transferir la Seña:
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-pink-200">
                    <div>
                      <span className="text-[10px] text-pink-400 block font-bold uppercase">Alias</span>
                      <span className="font-mono font-bold text-pink-950 text-sm">
                        {STUDIO_CONFIG.payment.alias}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(STUDIO_CONFIG.payment.alias, 'alias')}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-pink-100 hover:bg-pink-200 text-pink-700 transition-colors flex items-center gap-1"
                    >
                      {copiadoAlias ? <CheckIcon className="w-3.5 h-3.5 text-emerald-600" /> : <CopyIcon className="w-3.5 h-3.5" />}
                      {copiadoAlias ? '¡Copiado!' : 'Copiar'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-pink-200">
                    <div className="overflow-hidden">
                      <span className="text-[10px] text-pink-400 block font-bold uppercase">CBU / CVU</span>
                      <span className="font-mono text-xs text-pink-900 truncate block">
                        {STUDIO_CONFIG.payment.cbu}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(STUDIO_CONFIG.payment.cbu, 'cbu')}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-pink-100 hover:bg-pink-200 text-pink-700 transition-colors flex items-center gap-1 shrink-0 ml-2"
                    >
                      {copiadoCbu ? <CheckIcon className="w-3.5 h-3.5 text-emerald-600" /> : <CopyIcon className="w-3.5 h-3.5" />}
                      {copiadoCbu ? '¡Copiado!' : 'Copiar'}
                    </button>
                  </div>

                  <div className="text-[11px] text-pink-700 pt-1 flex justify-between">
                    <span>Banco: <strong>{STUDIO_CONFIG.payment.bank}</strong></span>
                    <span>Titular: <strong>{STUDIO_CONFIG.payment.holder}</strong></span>
                  </div>
                </div>
              </div>

              {/* Botón WhatsApp */}
              <div className="space-y-3 max-w-md mx-auto">
                <a
                  href={getWhatsAppComprobanteUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-200 active:scale-95 transition-all"
                >
                  <WhatsAppIcon className="w-5 h-5 text-white" />
                  Enviar Comprobante por WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleReiniciar}
                  className="w-full text-center text-xs font-bold text-pink-500 hover:text-pink-700 underline transition-colors pt-2"
                >
                  Reservar otro turno
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </section>
  );
}
