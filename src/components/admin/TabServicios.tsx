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

  // Formulario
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

      // Si seleccionó un archivo nuevo para subir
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
        // Actualizar
        const { data, error } = await supabase
          .from('servicios')
          .update(servicioData)
          .eq('id', servicioEditando.id)
          .select()
          .single();

        if (error) throw error;
        setServicios((prev) => prev.map((s) => (s.id === servicioEditando.id ? data : s)));
      } else {
        // Crear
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
    <div className="space-y-6">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Gestión de Servicios & Precios
          </h2>
          <p className="text-xs text-stone-500">
            Administra los tratamientos visibles en el catálogo y sus precios vigentes
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-all"
        >
          <PlusIcon className="w-4 h-4" />
          Nuevo Servicio
        </button>
      </div>

      {/* Grid de Servicios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {servicios.map((s) => (
          <div
            key={s.id}
            className={`bg-white rounded-3xl border overflow-hidden shadow-xs flex flex-col justify-between transition-all ${
              s.activo ? 'border-stone-200' : 'border-stone-200/60 opacity-60 bg-stone-50'
            }`}
          >
            {/* Foto */}
            <div className="relative aspect-[16/9] bg-stone-100 overflow-hidden">
              {s.foto_url ? (
                <img
                  src={s.foto_url}
                  alt={s.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300">
                  <ImageIcon className="w-8 h-8" />
                </div>
              )}
              <div className="absolute top-2.5 left-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-stone-800 text-[10px] font-bold uppercase shadow-xs">
                  {s.categoria || 'Manicuría'}
                </span>
              </div>
            </div>

            {/* Datos */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-serif font-bold text-stone-900 text-base">
                    {s.nombre}
                  </h3>
                  <span className="font-serif font-extrabold text-stone-900 text-base">
                    {formatCurrency(s.precio)}
                  </span>
                </div>

                <p className="text-xs text-stone-500 line-clamp-2 mb-3">
                  {s.descripcion || 'Sin descripción'}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] text-stone-400 font-medium">
                  <ClockIcon className="w-3 h-3 text-stone-400" />
                  {s.duracion || 60} min
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActivo(s)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                      s.activo
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
                    }`}
                  >
                    {s.activo ? 'Activo' : 'Inactivo'}
                  </button>

                  <button
                    onClick={() => abrirEditar(s)}
                    className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-600"
                    title="Editar"
                  >
                    <EditIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* MODAL CREAR / EDITAR SERVICIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 my-8"
          >
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-1">
              {servicioEditando ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Completa los detalles y sube una foto al bucket de almacenamiento.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Kapping Gel con Francesita"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Categoría</label>
                <input
                  type="text"
                  placeholder="Ej. Semipermanente, Esculpidas, Kapping, Nail Art..."
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Precio ($ ARS) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Duración (minutos) *</label>
                  <input
                    type="number"
                    min="15"
                    step="5"
                    required
                    value={form.duracion}
                    onChange={(e) => setForm({ ...form, duracion: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalles sobre el procedimiento, materiales e instrumental..."
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {/* Subida de Imagen a Supabase Storage */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">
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
                  className="w-full text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                />
                {form.foto_url && !archivoFoto && (
                  <p className="text-[11px] text-stone-400 mt-1 truncate">
                    Foto actual: {form.foto_url}
                  </p>
                )}
              </div>

              {/* Switch Activo */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activoCheck"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded-sm"
                />
                <label htmlFor="activoCheck" className="font-bold text-stone-700 text-xs">
                  Servicio activo (disponible para reservar en la web)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-medium text-xs hover:bg-stone-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || subiendoFoto}
                className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-all"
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
