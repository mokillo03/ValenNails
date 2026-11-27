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
    <div className="space-y-8">
      
      {/* SECCIÓN 1: PROFESIONALES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Equipo de Profesionales
            </h2>
            <p className="text-xs text-slate-500">
              Personal habilitado para atención de turnos
            </p>
          </div>

          <button
            onClick={abrirCrearProf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Agregar Profesional
          </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <th className="py-3 px-4">Profesional</th>
                  <th className="py-3 px-4">Especialidad</th>
                  <th className="py-3 px-4">DNI</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {profesionales.map((p) => (
                  <tr key={p.id} className={`hover:bg-slate-50 ${!p.activo ? 'opacity-60' : ''}`}>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {p.nombre} {p.apellido}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.especialidad || 'General'}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {p.dni}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {p.telefono}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleActivoProf(p)}
                        className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          p.activo
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => abrirEditarProf(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: HORARIOS FIJOS DEL SALÓN */}
      <div className="bg-white rounded-lg p-6 border border-slate-200 space-y-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Horarios Fijos de Atención
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configuración de bloques horarios disponibles para reservas en el sistema.
          </p>
        </div>

        <form onSubmit={handleCrearHorario} className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-700">Nuevo Horario:</label>
            <input
              type="time"
              required
              value={nuevaHora}
              onChange={(e) => setNuevaHora(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={guardandoHora}
            className="px-4 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            {guardandoHora ? 'Guardando...' : 'Agregar Horario'}
          </button>
        </form>

        {cargandoHorarios ? (
          <div className="p-4 text-xs text-slate-500">Cargando horarios configurados...</div>
        ) : horariosFijos.length === 0 ? (
          <div className="p-4 text-xs text-slate-400">No hay horarios fijos registrados aún.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {horariosFijos.map((h) => {
              const horaDisplay = normalizeTime(h.hora);

              return (
                <div
                  key={h.id}
                  className={`p-3 rounded-lg border flex flex-col justify-between ${
                    h.activo
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-slate-100/50 border-slate-200 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-900">
                      {horaDisplay} hs
                    </span>
                    <button
                      type="button"
                      onClick={() => handleEliminarHorario(h.id)}
                      className="text-slate-400 hover:text-red-600 p-0.5"
                      title="Eliminar este horario"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleActivoHorario(h)}
                    className={`w-full py-1 rounded text-[10px] font-bold uppercase border ${
                      h.activo
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-200 text-slate-600 border-slate-300'
                    }`}
                  >
                    {h.activo ? 'Activo' : 'Pausado'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL CREAR / EDITAR PROFESIONAL */}
      {modalProfAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitProf}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {profEditando ? 'Editar Profesional' : 'Agregar Profesional'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Datos personales y especialidad del profesional.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formProf.nombre}
                    onChange={(e) => setFormProf({ ...formProf, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formProf.apellido}
                    onChange={(e) => setFormProf({ ...formProf, apellido: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Especialidad</label>
                <input
                  type="text"
                  placeholder="Ej. Kapping Gel, Nail Art..."
                  value={formProf.especialidad}
                  onChange={(e) => setFormProf({ ...formProf, especialidad: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">DNI *</label>
                  <input
                    type="text"
                    required
                    value={formProf.dni}
                    onChange={(e) => setFormProf({ ...formProf, dni: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Teléfono *</label>
                  <input
                    type="text"
                    required
                    value={formProf.telefono}
                    onChange={(e) => setFormProf({ ...formProf, telefono: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="profActivo"
                  checked={formProf.activo}
                  onChange={(e) => setFormProf({ ...formProf, activo: e.target.checked })}
                  className="w-4 h-4 accent-slate-900 rounded"
                />
                <label htmlFor="profActivo" className="font-semibold text-slate-700 text-xs">
                  Profesional activo (habilitado para turnos)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalProfAbierto(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoProf}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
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
