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
    <div className="space-y-6">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-extrabold text-pink-950">
            Gestión de Servicios & Precios
          </h2>
          <p className="text-xs text-pink-700/80 font-medium">
            Administra los tratamientos visibles en el catálogo y sus precios vigentes
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm shadow-pink-200 transition-all"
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
            className={`bg-white rounded-3xl border overflow-hidden shadow-sm flex flex-col justify-between transition-all ${
              s.activo ? 'border-pink-200 shadow-pink-100/50' : 'border-pink-100 opacity-60 bg-pink-50/30'
            }`}
          >
            {/* Foto */}
            <div className="relative aspect-[16/9] bg-pink-50 overflow-hidden">
              {s.foto_url ? (
                <img
                  src={s.foto_url}
                  alt={s.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-pink-300">
                  <ImageIcon className="w-8 h-8" />
                </div>
              )}
              <div className="absolute top-2.5 left-2.5">
                <span className="px-3 py-0.5 rounded-full bg-white/95 text-pink-700 border border-pink-100 text-[10px] font-bold uppercase shadow-2xs">
                  {s.categoria || 'Manicuría'}
                </span>
              </div>
            </div>

            {/* Datos */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-serif font-bold text-pink-950 text-base">
                    {s.nombre}
                  </h3>
                  <span className="font-serif font-extrabold text-pink-700 text-base">
                    {formatCurrency(s.precio)}
                  </span>
                </div>

                <p className="text-xs text-pink-800/70 line-clamp-2 mb-3">
                  {s.descripcion || 'Sin descripción'}
                </p>
              </div>

              <div className="pt-3 border-t border-pink-100 flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] text-pink-500 font-semibold">
                  <ClockIcon className="w-3 h-3 text-pink-400" />
                  {s.duracion || 60} min
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActivo(s)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                      s.activo
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-pink-100 text-pink-600 hover:bg-pink-200'
                    }`}
                  >
                    {s.activo ? 'Activo' : 'Inactivo'}
                  </button>

                  <button
                    onClick={() => abrirEditar(s)}
                    className="p-1.5 rounded-lg border border-pink-200 hover:bg-pink-100 text-pink-600"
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
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-pink-100 my-8"
          >
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              {servicioEditando ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Completa los detalles y sube una foto al bucket de almacenamiento.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-pink-900 mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Kapping Gel con Francesita"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Categoría</label>
                <input
                  type="text"
                  placeholder="Ej. Semipermanente, Esculpidas, Kapping, Nail Art..."
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Precio ($ ARS) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-bold text-pink-950"
                  />
                </div>

                <div>
                  <label className="block font-bold text-pink-900 mb-1">Duración (minutos) *</label>
                  <input
                    type="number"
                    min="15"
                    step="5"
                    required
                    value={form.duracion}
                    onChange={(e) => setForm({ ...form, duracion: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-semibold text-pink-950"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalles sobre el procedimiento, materiales e instrumental..."
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">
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
                  className="w-full text-xs text-pink-700 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200"
                />
                {form.foto_url && !archivoFoto && (
                  <p className="text-[11px] text-pink-400 mt-1 truncate">
                    Foto actual: {form.foto_url}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activoCheck"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-4 h-4 accent-pink-500 rounded-sm"
                />
                <label htmlFor="activoCheck" className="font-bold text-pink-900 text-xs">
                  Servicio activo (disponible para reservar en la web)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || subiendoFoto}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm transition-all"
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
