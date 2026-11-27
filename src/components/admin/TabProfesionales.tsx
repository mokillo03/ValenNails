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
            <h2 className="text-xl font-serif font-bold text-[#2D2928]">
              Equipo de Profesionales
            </h2>
            <p className="text-xs text-[#6E6563]">
              Personal habilitado para atención de turnos en Vaalen Nails
            </p>
          </div>

          <button
            onClick={abrirCrearProf}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs shadow-2xs transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Agregar Profesional
          </button>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FDF9F8] text-[#6E6563] uppercase tracking-wider text-[11px] border-b border-[#F3E6E3]">
                  <th className="py-3.5 px-4">Profesional</th>
                  <th className="py-3.5 px-4">Especialidad</th>
                  <th className="py-3.5 px-4">DNI</th>
                  <th className="py-3.5 px-4">Teléfono</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E6E3]">
                {profesionales.map((p) => (
                  <tr key={p.id} className={`hover:bg-[#FDF9F8] ${!p.activo ? 'opacity-60' : ''}`}>
                    <td className="py-3 px-4 font-serif font-bold text-[#2D2928] text-sm">
                      {p.nombre} {p.apellido}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCECE8] text-[#8C4A3E] border border-[#E5988B]/40 font-semibold text-[11px]">
                        {p.especialidad || 'Manicuría Integral'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#6E6563]">
                      {p.dni}
                    </td>
                    <td className="py-3 px-4 text-[#2D2928]">
                      {p.telefono}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleActivoProf(p)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          p.activo
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-500 border-stone-200'
                        }`}
                      >
                        {p.activo ? 'Activa' : 'Inactiva'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => abrirEditarProf(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#F3E6E3] hover:bg-[#FCECE8] text-[#8C4A3E] font-semibold text-xs transition-colors"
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
      <div className="bg-[#FFFFFF] rounded-2xl p-6 border border-[#F3E6E3] shadow-2xs space-y-5">
        <div>
          <h3 className="text-base font-serif font-bold text-[#2D2928]">
            Horarios Fijos de Atención
          </h3>
          <p className="text-xs text-[#6E6563] mt-0.5">
            Configuración de bloques horarios disponibles para reservas en la web.
          </p>
        </div>

        <form onSubmit={handleCrearHorario} className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#2D2928]">Nuevo Horario:</label>
            <input
              type="time"
              required
              value={nuevaHora}
              onChange={(e) => setNuevaHora(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
            />
          </div>

          <button
            type="submit"
            disabled={guardandoHora}
            className="px-4 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            {guardandoHora ? 'Guardando...' : 'Agregar Horario'}
          </button>
        </form>

        {cargandoHorarios ? (
          <div className="p-4 text-xs text-[#6E6563]">Cargando horarios configurados...</div>
        ) : horariosFijos.length === 0 ? (
          <div className="p-4 text-xs text-[#6E6563]">No hay horarios fijos registrados aún.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {horariosFijos.map((h) => {
              const horaDisplay = normalizeTime(h.hora);

              return (
                <div
                  key={h.id}
                  className={`p-3 rounded-xl border flex flex-col justify-between ${
                    h.activo
                      ? 'bg-[#FDF9F8] border-[#F3E6E3]'
                      : 'bg-stone-50 border-stone-200 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif font-bold text-sm text-[#2D2928]">
                      {horaDisplay} hs
                    </span>
                    <button
                      type="button"
                      onClick={() => handleEliminarHorario(h.id)}
                      className="text-[#6E6563] hover:text-red-600 p-0.5"
                      title="Eliminar este horario"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleActivoHorario(h)}
                    className={`w-full py-1 rounded-lg text-[10px] font-bold uppercase border ${
                      h.activo
                        ? 'bg-[#FCECE8] text-[#8C4A3E] border-[#E5988B]/50'
                        : 'bg-stone-200 text-stone-600 border-stone-300'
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
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitProf}
            className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]"
          >
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              {profEditando ? 'Editar Profesional' : 'Agregar Profesional'}
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Datos personales y especialidad de la profesional.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formProf.nombre}
                    onChange={(e) => setFormProf({ ...formProf, nombre: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formProf.apellido}
                    onChange={(e) => setFormProf({ ...formProf, apellido: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Especialidad</label>
                <input
                  type="text"
                  placeholder="Ej. Kapping Gel, Nail Art..."
                  value={formProf.especialidad}
                  onChange={(e) => setFormProf({ ...formProf, especialidad: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">DNI *</label>
                  <input
                    type="text"
                    required
                    value={formProf.dni}
                    onChange={(e) => setFormProf({ ...formProf, dni: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Teléfono *</label>
                  <input
                    type="text"
                    required
                    value={formProf.telefono}
                    onChange={(e) => setFormProf({ ...formProf, telefono: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="profActivo"
                  checked={formProf.activo}
                  onChange={(e) => setFormProf({ ...formProf, activo: e.target.checked })}
                  className="w-4 h-4 accent-[#E5988B] rounded"
                />
                <label htmlFor="profActivo" className="font-semibold text-[#2D2928] text-xs">
                  Profesional activa (habilitada para turnos)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalProfAbierto(false)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoProf}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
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
