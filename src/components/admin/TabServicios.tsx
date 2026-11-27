'use client';

import React, { useState } from 'react';
import { Servicio } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { formatCurrency } from '@/lib/date-utils';
import {
  PlusIcon,
  EditIcon,
  ClockIcon,
  ImageIcon,
} from '@/components/icons';

interface Props {
  serviciosIniciales: Servicio[];
  onActualizar?: () => void;
}

export default function TabServicios({ serviciosIniciales, onActualizar }: Props) {
  const [servicios, setServicios] = useState<Servicio[]>(serviciosIniciales);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [servicioEditando, setServicioEditando] = useState<Servicio | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: 0,
    duracion: 60,
    categoria: 'Semipermanente',
    foto_url: '',
    activo: true,
  });

  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const abrirCrear = () => {
    setServicioEditando(null);
    setForm({
      nombre: '',
      descripcion: '',
      precio: 10000,
      duracion: 60,
      categoria: 'Semipermanente',
      foto_url: '',
      activo: true,
    });
    setArchivoFoto(null);
    setModalAbierto(true);
  };

  const abrirEditar = (s: Servicio) => {
    setServicioEditando(s);
    setForm({
      nombre: s.nombre,
      descripcion: s.descripcion || '',
      precio: s.precio,
      duracion: s.duracion,
      categoria: s.categoria,
      foto_url: s.foto_url || '',
      activo: s.activo,
    });
    setArchivoFoto(null);
    setModalAbierto(true);
  };

  const handleSubirFoto = async (file: File): Promise<string | null> => {
    setSubiendoFoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/servicios/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir foto');
      return data.url;
    } catch (err: any) {
      alert('Error al subir imagen al bucket de Supabase Storage: ' + err.message);
      return null;
    } finally {
      setSubiendoFoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;

    setGuardando(true);
    try {
      let urlFinal = form.foto_url;

      if (archivoFoto) {
        const subidaUrl = await handleSubirFoto(archivoFoto);
        if (subidaUrl) {
          urlFinal = subidaUrl;
        }
      }

      const servicioData = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        precio: Number(form.precio),
        duracion: Number(form.duracion),
        categoria: form.categoria.trim(),
        foto_url: urlFinal || null,
        activo: form.activo,
      };

      if (servicioEditando) {
        const { data, error } = await supabase
          .from('servicios')
          .update(servicioData)
          .eq('id', servicioEditando.id)
          .select()
          .single();

        if (error) throw error;
        setServicios((prev) => prev.map((s) => (s.id === servicioEditando.id ? data : s)));
      } else {
        const { data, error } = await supabase
          .from('servicios')
          .insert(servicioData)
          .select()
          .single();

        if (error) throw error;
        setServicios((prev) => [...prev, data]);
      }

      setModalAbierto(false);
      if (onActualizar) onActualizar();
    } catch (err: any) {
      alert('Error al guardar servicio: ' + err.message);
    } finally {
      setGuardando(false);
    }
  };

  const toggleActivo = async (s: Servicio) => {
    const nuevoEstado = !s.activo;
    try {
      const { error } = await supabase
        .from('servicios')
        .update({ activo: nuevoEstado })
        .eq('id', s.id);

      if (error) throw error;
      setServicios((prev) =>
        prev.map((item) => (item.id === s.id ? { ...item, activo: nuevoEstado } : item))
      );
      if (onActualizar) onActualizar();
    } catch (err: any) {
      alert('Error al actualizar estado: ' + err.message);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Gestión de Servicios y Precios
          </h2>
          <p className="text-xs text-slate-500">
            Administra el catálogo de servicios, duración y valores vigentes
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Nuevo Servicio
        </button>
      </div>

      {/* Tabla de Servicios */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
                <th className="py-3 px-4">Imagen</th>
                <th className="py-3 px-4">Servicio</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Duración</th>
                <th className="py-3 px-4">Precio</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {servicios.map((s) => (
                <tr key={s.id} className={`hover:bg-slate-50 ${!s.activo ? 'opacity-60 bg-slate-50/50' : ''}`}>
                  <td className="py-3 px-4">
                    <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                      {s.foto_url ? (
                        <img src={s.foto_url} alt={s.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{s.nombre}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1 max-w-md">
                      {s.descripcion || 'Sin descripción'}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {s.categoria || 'General'}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-600 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                      {s.duracion || 60} min
                    </span>
                  </td>

                  <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                    {formatCurrency(s.precio)}
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleActivo(s)}
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border transition-colors ${
                        s.activo
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {s.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => abrirEditar(s)}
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

      {/* MODAL CREAR / EDITAR SERVICIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 my-8"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {servicioEditando ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Completa los datos del servicio y su imagen opcional.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Kapping Gel"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Categoría</label>
                <input
                  type="text"
                  placeholder="Ej. Semipermanente, Esculpidas, Kapping..."
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Precio ($ ARS) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duración (minutos) *</label>
                  <input
                    type="number"
                    min="15"
                    step="5"
                    required
                    value={form.duracion}
                    onChange={(e) => setForm({ ...form, duracion: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalles del servicio..."
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Foto del Servicio (Supabase Storage)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setArchivoFoto(e.target.files[0]);
                    }
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                />
                {form.foto_url && !archivoFoto && (
                  <p className="text-[11px] text-slate-400 mt-1 truncate">
                    URL actual: {form.foto_url}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activoCheck"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-4 h-4 accent-slate-900 rounded"
                />
                <label htmlFor="activoCheck" className="font-semibold text-slate-700 text-xs">
                  Servicio activo (visible para reservar)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || subiendoFoto}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
              >
                {guardando || subiendoFoto ? 'Guardando...' : 'Guardar Servicio'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
