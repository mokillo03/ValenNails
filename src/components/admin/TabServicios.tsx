'use client';

import React, { useState } from 'react';
import { Servicio } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { formatCurrency } from '@/lib/date-utils';
import { parseServicioFotos, serializeServicioFotos } from '@/lib/service-images';
import {
  PlusIcon,
  EditIcon,
  ClockIcon,
  SparklesIcon,
  XIcon,
  ImageIcon,
} from '@/components/icons';

interface Props {
  serviciosIniciales: Servicio[];
  onActualizar?: () => void;
}

interface FotoItem {
  id: string;
  url: string;
  file?: File;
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
    activo: true,
  });

  const [fotosModal, setFotosModal] = useState<FotoItem[]>([]);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const limpiarPreviews = (items: FotoItem[]) => {
    items.forEach((item) => {
      if (item.file && item.url.startsWith('blob:')) {
        URL.revokeObjectURL(item.url);
      }
    });
  };

  const cerrarModal = () => {
    limpiarPreviews(fotosModal);
    setFotosModal([]);
    setModalAbierto(false);
  };

  const abrirCrear = () => {
    limpiarPreviews(fotosModal);
    setServicioEditando(null);
    setForm({
      nombre: '',
      descripcion: '',
      precio: 10000,
      duracion: 60,
      categoria: 'Semipermanente',
      activo: true,
    });
    setFotosModal([]);
    setModalAbierto(true);
  };

  const abrirEditar = (s: Servicio) => {
    limpiarPreviews(fotosModal);
    setServicioEditando(s);
    setForm({
      nombre: s.nombre,
      descripcion: s.descripcion || '',
      precio: s.precio,
      duracion: s.duracion,
      categoria: s.categoria,
      activo: s.activo,
    });
    const urls = parseServicioFotos(s.foto_url);
    setFotosModal(
      urls.map((url, idx) => ({
        id: `existing-${idx}-${Date.now()}`,
        url,
      }))
    );
    setModalAbierto(true);
  };

  const handleAgregarArchivos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const nuevos: FotoItem[] = Array.from(files).map((file, idx) => ({
      id: `new-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setFotosModal((prev) => [...prev, ...nuevos]);
    e.target.value = '';
  };

  const handleQuitarFoto = (id: string) => {
    setFotosModal((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.file && target.url.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleHacerPortada = (id: string) => {
    setFotosModal((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      if (idx <= 0) return prev;
      const copia = [...prev];
      const [elegida] = copia.splice(idx, 1);
      return [elegida, ...copia];
    });
  };

  const subirArchivo = async (file: File): Promise<string | null> => {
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
      alert(`Error al subir "${file.name}" a Supabase Storage: ${err.message}`);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;

    setGuardando(true);
    try {
      const urlsFinales: string[] = [];
      const tieneNuevos = fotosModal.some((f) => Boolean(f.file));
      if (tieneNuevos) setSubiendoFoto(true);

      for (const item of fotosModal) {
        if (item.file) {
          const urlSubida = await subirArchivo(item.file);
          if (urlSubida) {
            urlsFinales.push(urlSubida);
          }
        } else if (item.url) {
          urlsFinales.push(item.url);
        }
      }

      setSubiendoFoto(false);

      const fotoUrlSerializada = serializeServicioFotos(urlsFinales);

      const servicioData = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        precio: Number(form.precio),
        duracion: Number(form.duracion),
        categoria: form.categoria.trim(),
        foto_url: fotoUrlSerializada,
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

      cerrarModal();
      if (onActualizar) onActualizar();
    } catch (err: any) {
      alert('Error al guardar servicio: ' + err.message);
    } finally {
      setSubiendoFoto(false);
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
          <h2 className="text-xl font-serif font-bold text-[#2D2928]">
            Gestión de Servicios y Precios
          </h2>
          <p className="text-xs text-[#6E6563]">
            Administra el catálogo de servicios, galerías de fotos, duración y valores vigentes
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs shadow-2xs transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Nuevo Servicio
        </button>
      </div>

      {/* Tabla de Servicios */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FDF9F8] text-[#6E6563] uppercase tracking-wider text-[11px] border-b border-[#F3E6E3]">
                <th className="py-3.5 px-4">Fotos</th>
                <th className="py-3.5 px-4">Servicio</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Duración</th>
                <th className="py-3.5 px-4">Precio</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E6E3]">
              {servicios.map((s) => {
                const fotos = parseServicioFotos(s.foto_url);
                const portada = fotos[0] || null;

                return (
                  <tr key={s.id} className={`hover:bg-[#FDF9F8] ${!s.activo ? 'opacity-60 bg-[#FDF9F8]/60' : ''}`}>
                    <td className="py-3 px-4">
                      <div className="relative w-12 h-12 rounded-xl bg-[#FCECE8] border border-[#F3E6E3] overflow-hidden flex items-center justify-center">
                        {portada ? (
                          <img src={portada} alt={s.nombre} className="w-full h-full object-cover" />
                        ) : (
                          <SparklesIcon className="w-4 h-4 text-[#E5988B]" />
                        )}
                        {fotos.length > 1 && (
                          <span className="absolute bottom-0.5 right-0.5 px-1.5 py-0.5 rounded-md bg-[#2D2928]/80 text-white text-[9px] font-bold leading-none">
                            +{fotos.length - 1}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-serif font-bold text-[#2D2928] text-sm">{s.nombre}</div>
                      <div className="text-[11px] text-[#6E6563] line-clamp-1 max-w-md">
                        {s.descripcion || 'Sin descripción'}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCECE8] text-[#8C4A3E] border border-[#E5988B]/40 font-semibold text-[11px]">
                        {s.categoria || 'General'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-[#6E6563] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5 text-[#E5988B]" />
                        {s.duracion || 60} min
                      </span>
                    </td>

                    <td className="py-3 px-4 font-serif font-bold text-[#2D2928] text-sm">
                      {formatCurrency(s.precio)}
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleActivo(s)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border transition-colors ${
                          s.activo
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-stone-100 text-stone-500 border-stone-200 hover:bg-stone-200'
                        }`}
                      >
                        {s.activo ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => abrirEditar(s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#F3E6E3] hover:bg-[#FCECE8] text-[#8C4A3E] font-semibold text-xs transition-colors"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                        Editar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CREAR / EDITAR SERVICIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#F3E6E3] my-8"
          >
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              {servicioEditando ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Completa los datos del servicio y agrega una o varias fotos para el carrousel del catálogo.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Kapping Gel"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Categoría</label>
                <input
                  type="text"
                  placeholder="Ej. Semipermanente, Esculpidas, Kapping..."
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Precio ($ ARS) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-bold text-[#2D2928]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Duración (minutos) *</label>
                  <input
                    type="number"
                    min="15"
                    step="5"
                    required
                    value={form.duracion}
                    onChange={(e) => setForm({ ...form, duracion: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalles del servicio..."
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              {/* Galería Múltiple de Fotos */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-semibold text-[#2D2928]">
                    Fotos del Servicio (Carrousel)
                  </label>
                  <span className="text-[11px] text-[#8C4A3E] font-medium">
                    {fotosModal.length === 0
                      ? 'Sin fotos'
                      : fotosModal.length === 1
                      ? '1 foto'
                      : `${fotosModal.length} fotos`}
                  </span>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAgregarArchivos}
                  className="w-full text-xs text-[#6E6563] file:mr-3 file:py-1.5 file:px-3.5 file:rounded-xl file:border file:border-[#E5988B]/40 file:text-xs file:font-semibold file:bg-[#FCECE8] file:text-[#8C4A3E] hover:file:bg-[#E5988B] hover:file:text-white"
                />
                <p className="text-[11px] text-[#6E6563]">
                  Puedes seleccionar varias imágenes a la vez o ir agregando más. La primera foto será la portada.
                </p>

                {fotosModal.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                    {fotosModal.map((foto, idx) => (
                      <div
                        key={foto.id}
                        className="relative group aspect-square rounded-xl overflow-hidden border border-[#F3E6E3] bg-[#FCECE8]"
                      >
                        <img
                          src={foto.url}
                          alt={`Foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {idx === 0 ? (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-[#E5988B] text-white text-[9px] font-bold">
                            Portada
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleHacerPortada(foto.id)}
                            className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-white/90 hover:bg-[#FCECE8] text-[#8C4A3E] text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Usar como portada"
                          >
                            Portada
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleQuitarFoto(foto.id)}
                          aria-label="Quitar foto"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#2D2928]/80 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
                        >
                          <XIcon className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-[#F3E6E3] bg-[#FDF9F8] flex items-center justify-center gap-2 text-[#6E6563] text-[11px]">
                    <ImageIcon className="w-4 h-4 text-[#E5988B]" />
                    <span>Si no subes fotos se mostrará el placeholder de Vaalen Nails.</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activoCheck"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-4 h-4 accent-[#E5988B] rounded"
                />
                <label htmlFor="activoCheck" className="font-semibold text-[#2D2928] text-xs">
                  Servicio activo (visible para reservar)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={cerrarModal}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || subiendoFoto}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs disabled:opacity-50"
              >
                {subiendoFoto ? 'Subiendo fotos...' : guardando ? 'Guardando...' : 'Guardar Servicio'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
