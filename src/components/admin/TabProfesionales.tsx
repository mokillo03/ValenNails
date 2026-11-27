'use client';

import React, { useState, useEffect } from 'react';
import { Profesional, HorarioFijo } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { normalizeTime } from '@/lib/date-utils';
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
} from '@/components/icons';

interface Props {
  profesionalesIniciales: Profesional[];
  onActualizar?: () => void;
}

export default function TabProfesionales({
  profesionalesIniciales,
  onActualizar,
}: Props) {
  const [profesionales, setProfesionales] = useState<Profesional[]>(profesionalesIniciales);
  const [horariosFijos, setHorariosFijos] = useState<HorarioFijo[]>([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(true);

  // Modal Profesional
  const [modalProfAbierto, setModalProfAbierto] = useState(false);
  const [profEditando, setProfEditando] = useState<Profesional | null>(null);
  const [formProf, setFormProf] = useState({
    nombre: '',
    apellido: '',
    especialidad: '',
    telefono: '',
    dni: '',
    activo: true,
  });
  const [guardandoProf, setGuardandoProf] = useState(false);

  // Agregar Horario Fijo
  const [nuevaHora, setNuevaHora] = useState('09:00');
  const [guardandoHora, setGuardandoHora] = useState(false);

  useEffect(() => {
    cargarHorariosFijos();
  }, []);

  const cargarHorariosFijos = async () => {
    setCargandoHorarios(true);
    try {
      const { data, error } = await supabase
        .from('horarios_fijos')
        .select('*')
        .order('hora', { ascending: true });

      if (error) throw error;
      setHorariosFijos(data || []);
    } catch (err: any) {
      console.error('Error cargando horarios fijos:', err);
    } finally {
      setCargandoHorarios(false);
    }
  };

  // Manejo Profesionales
  const abrirCrearProf = () => {
    setProfEditando(null);
    setFormProf({
      nombre: '',
      apellido: '',
      especialidad: 'Manicuría Integral',
      telefono: '',
      dni: '',
      activo: true,
    });
    setModalProfAbierto(true);
  };

  const abrirEditarProf = (p: Profesional) => {
    setProfEditando(p);
    setFormProf({
      nombre: p.nombre,
      apellido: p.apellido,
      especialidad: p.especialidad || '',
      telefono: p.telefono,
      dni: p.dni,
      activo: p.activo,
    });
    setModalProfAbierto(true);
  };

  const handleSubmitProf = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoProf(true);
    try {
      const profData = {
        nombre: formProf.nombre.trim(),
        apellido: formProf.apellido.trim(),
        especialidad: formProf.especialidad.trim(),
        telefono: formProf.telefono.trim(),
        dni: formProf.dni.trim(),
        activo: formProf.activo,
      };

      if (profEditando) {
        const { data, error } = await supabase
          .from('profesionales')
          .update(profData)
          .eq('id', profEditando.id)
          .select()
          .single();

        if (error) throw error;
        setProfesionales((prev) => prev.map((p) => (p.id === profEditando.id ? data : p)));
      } else {
        const { data, error } = await supabase
          .from('profesionales')
          .insert(profData)
          .select()
          .single();

        if (error) throw error;
        setProfesionales((prev) => [...prev, data]);
      }

      setModalProfAbierto(false);
      if (onActualizar) onActualizar();
    } catch (err: any) {
      alert('Error al guardar profesional: ' + err.message);
    } finally {
      setGuardandoProf(false);
    }
  };

  const toggleActivoProf = async (p: Profesional) => {
    const nuevoEstado = !p.activo;
    try {
      const { error } = await supabase
        .from('profesionales')
        .update({ activo: nuevoEstado })
        .eq('id', p.id);

      if (error) throw error;
      setProfesionales((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, activo: nuevoEstado } : item))
      );
      if (onActualizar) onActualizar();
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  // Manejo Horarios Fijos
  const handleCrearHorario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaHora) return;
    setGuardandoHora(true);
    try {
      const horaFormato = `${nuevaHora}:00`;
      const { data, error } = await supabase
        .from('horarios_fijos')
        .insert({ hora: horaFormato, activo: true })
        .select()
        .single();

      if (error) throw error;
      setHorariosFijos((prev) => [...prev, data].sort((a, b) => a.hora.localeCompare(b.hora)));
      setNuevaHora('11:00');
    } catch (err: any) {
      alert('Error al agregar horario fijo: ' + err.message);
    } finally {
      setGuardandoHora(false);
    }
  };

  const toggleActivoHorario = async (h: HorarioFijo) => {
    const nuevoEstado = !h.activo;
    try {
      const { error } = await supabase
        .from('horarios_fijos')
        .update({ activo: nuevoEstado })
        .eq('id', h.id);

      if (error) throw error;
      setHorariosFijos((prev) =>
        prev.map((item) => (item.id === h.id ? { ...item, activo: nuevoEstado } : item))
      );
    } catch (err: any) {
      alert('Error al actualizar horario: ' + err.message);
    }
  };

  const handleEliminarHorario = async (id: number) => {
    if (!confirm('¿Eliminar este horario de la agenda?')) return;
    try {
      const { error } = await supabase.from('horarios_fijos').delete().eq('id', id);
      if (error) throw error;
      setHorariosFijos((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      alert('Error al eliminar horario: ' + err.message);
    }
  };

  return (
    <div className="space-y-10">
      
      {/* SECCIÓN 1: PROFESIONALES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Equipo de Profesionales
            </h2>
            <p className="text-xs text-stone-500">
              Staff habilitado para recibir turnos en el sistema
            </p>
          </div>

          <button
            onClick={abrirCrearProf}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            Nueva Profesional
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profesionales.map((p) => (
            <div
              key={p.id}
              className={`p-5 rounded-3xl border bg-white shadow-xs flex flex-col justify-between transition-all ${
                p.activo ? 'border-stone-200' : 'border-stone-200/60 opacity-60 bg-stone-50'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-base shrink-0">
                  {p.nombre.charAt(0)}{p.apellido.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-serif font-bold text-stone-900 text-base">
                    {p.nombre} {p.apellido}
                  </h3>
                  <p className="text-xs text-rose-600 font-medium">
                    {p.especialidad || 'Manicurista'}
                  </p>
                  <div className="mt-2 text-stone-500 text-xs space-y-0.5">
                    <p>Tel: {p.telefono}</p>
                    <p>DNI: {p.dni}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
                <button
                  onClick={() => toggleActivoProf(p)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                    p.activo
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {p.activo ? 'Activa' : 'Inactiva'}
                </button>

                <button
                  onClick={() => abrirEditarProf(p)}
                  className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600"
                  title="Editar datos"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECCIÓN 2: HORARIOS FIJOS DEL SALÓN */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-stone-900">
            Horarios Fijos de Atención
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Franjas horarias estándar disponibles para reservar turnos en la web.
          </p>
        </div>

        {/* Formulario agregar horario */}
        <form onSubmit={handleCrearHorario} className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-stone-700">Agregar Horario:</label>
            <input
              type="time"
              required
              value={nuevaHora}
              onChange={(e) => setNuevaHora(e.target.value)}
              className="px-3 py-2 text-xs font-bold rounded-xl border border-stone-300"
            />
          </div>

          <button
            type="submit"
            disabled={guardandoHora}
            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-rose-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            {guardandoHora ? 'Guardando...' : 'Añadir Slot'}
          </button>
        </form>

        {/* Chips de Horarios Fijos */}
        {cargandoHorarios ? (
          <div className="p-4 text-xs text-stone-500">Cargando horarios configurados...</div>
        ) : horariosFijos.length === 0 ? (
          <div className="p-4 text-xs text-stone-400">No hay horarios fijos registrados aún.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {horariosFijos.map((h) => {
              const horaDisplay = normalizeTime(h.hora);

              return (
                <div
                  key={h.id}
                  className={`p-3 rounded-2xl border transition-all flex flex-col justify-between ${
                    h.activo
                      ? 'bg-stone-50 border-stone-200'
                      : 'bg-stone-100/60 border-stone-200/50 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif font-bold text-sm text-stone-900">
                      {horaDisplay} hs
                    </span>
                    <button
                      type="button"
                      onClick={() => handleEliminarHorario(h.id)}
                      className="text-stone-400 hover:text-rose-600 p-0.5"
                      title="Eliminar este horario"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleActivoHorario(h)}
                    className={`w-full py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                      h.activo
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {h.activo ? 'Habilitado' : 'Pausado'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL CREAR / EDITAR PROFESIONAL */}
      {modalProfAbierto && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitProf}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200"
          >
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-1">
              {profEditando ? 'Editar Profesional' : 'Nueva Profesional'}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Ingresa los datos personales y de contacto del miembro del staff.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formProf.nombre}
                    onChange={(e) => setFormProf({ ...formProf, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formProf.apellido}
                    onChange={(e) => setFormProf({ ...formProf, apellido: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Especialidad</label>
                <input
                  type="text"
                  placeholder="Ej. Kapping Gel, Nail Art & Pedicuría"
                  value={formProf.especialidad}
                  onChange={(e) => setFormProf({ ...formProf, especialidad: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">DNI *</label>
                  <input
                    type="text"
                    required
                    value={formProf.dni}
                    onChange={(e) => setFormProf({ ...formProf, dni: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Teléfono *</label>
                  <input
                    type="text"
                    required
                    value={formProf.telefono}
                    onChange={(e) => setFormProf({ ...formProf, telefono: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="profActivo"
                  checked={formProf.activo}
                  onChange={(e) => setFormProf({ ...formProf, activo: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded-sm"
                />
                <label htmlFor="profActivo" className="font-bold text-stone-700 text-xs">
                  Profesional activa (disponible para recibir turnos)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalProfAbierto(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-medium text-xs hover:bg-stone-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoProf}
                className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-all"
              >
                {guardandoProf ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
