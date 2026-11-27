'use client';

import React, { useState, useEffect } from 'react';
import { Cliente, Turno } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatShortDate, formatTimeOnly } from '@/lib/date-utils';
import {
  UserIcon,
  SearchIcon,
  EditIcon,
  RefreshCwIcon,
} from '@/components/icons';

export default function TabClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const [modalEditar, setModalEditar] = useState<Cliente | null>(null);
  const [formEdit, setFormEdit] = useState({
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    correo: '',
  });
  const [guardandoEdit, setGuardandoEdit] = useState(false);

  const [clienteHistorial, setClienteHistorial] = useState<Cliente | null>(null);
  const [turnosCliente, setTurnosCliente] = useState<Turno[]>([]);
  const [cargandoTurnosCliente, setCargandoTurnosCliente] = useState(false);

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    setCargando(true);
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('apellido', { ascending: true });

      if (error) throw error;
      setClientes(data || []);
    } catch (err: any) {
      console.error('Error cargando clientes:', err);
    } finally {
      setCargando(false);
    }
  };

  const clientesFiltrados = clientes.filter((c) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    const nombreCompleto = `${c.nombre} ${c.apellido}`.toLowerCase();
    const dni = (c.dni || '').toLowerCase();
    const tel = (c.telefono || '').toLowerCase();
    const correo = (c.correo || '').toLowerCase();
    return (
      nombreCompleto.includes(q) ||
      dni.includes(q) ||
      tel.includes(q) ||
      correo.includes(q)
    );
  });

  const abrirEditar = (c: Cliente) => {
    setModalEditar(c);
    setFormEdit({
      nombre: c.nombre,
      apellido: c.apellido,
      dni: c.dni,
      telefono: c.telefono,
      correo: c.correo || '',
    });
  };

  const handleGuardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalEditar) return;
    setGuardandoEdit(true);
    try {
      const { data, error } = await supabase
        .from('clientes')
        .update({
          nombre: formEdit.nombre.trim(),
          apellido: formEdit.apellido.trim(),
          dni: formEdit.dni.trim(),
          telefono: formEdit.telefono.trim(),
          correo: formEdit.correo.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', modalEditar.id)
        .select()
        .single();

      if (error) throw error;

      setClientes((prev) => prev.map((c) => (c.id === modalEditar.id ? data : c)));
      setModalEditar(null);
    } catch (err: any) {
      alert('Error al actualizar cliente: ' + err.message);
    } finally {
      setGuardandoEdit(false);
    }
  };

  const abrirHistorialCliente = async (c: Cliente) => {
    setClienteHistorial(c);
    setCargandoTurnosCliente(true);
    try {
      const { data, error } = await supabase
        .from('turnos')
        .select(`
          *,
          servicio:servicios(nombre, categoria),
          profesional:profesionales(nombre, apellido)
        `)
        .eq('cliente_id', c.id)
        .order('fecha_hora', { ascending: false });

      if (error) throw error;
      setTurnosCliente(data || []);
    } catch (err: any) {
      alert('Error al cargar historial del cliente: ' + err.message);
    } finally {
      setCargandoTurnosCliente(false);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#2D2928]">
            Base de Clientes
          </h2>
          <p className="text-xs text-[#6E6563]">
            Padrón de clientas registradas por DNI e historial de turnos asociados
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-[#FCECE8] border border-[#E5988B]/50 text-xs font-bold text-[#8C4A3E]">
            Total Clientas: {clientes.length}
          </div>

          <button
            onClick={cargarClientes}
            disabled={cargando}
            className="p-2.5 rounded-xl border border-[#F3E6E3] bg-[#FFFFFF] hover:bg-[#FCECE8] text-[#8C4A3E]"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#F3E6E3] shadow-2xs">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar por DNI, Nombre, Apellido o Teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-xs pl-8 pr-4 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928] focus:outline-none focus:ring-2 focus:ring-[#E5988B]"
          />
          <SearchIcon className="w-4 h-4 text-[#8C4A3E] absolute left-2.5 top-3" />
        </div>
      </div>

      {/* Tabla de Clientes */}
      {cargando ? (
        <div className="p-10 text-center bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-[#6E6563]">Cargando base de clientes...</span>
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="p-10 text-center bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3]">
          <UserIcon className="w-6 h-6 text-[#E5988B] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#2D2928]">No se encontraron clientas.</p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FDF9F8] text-[#6E6563] uppercase tracking-wider text-[11px] border-b border-[#F3E6E3]">
                  <th className="py-3.5 px-4">Nombre Completo</th>
                  <th className="py-3.5 px-4">DNI</th>
                  <th className="py-3.5 px-4">Teléfono</th>
                  <th className="py-3.5 px-4">Correo</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E6E3]">
                {clientesFiltrados.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FDF9F8]">
                    <td className="py-3 px-4 font-serif font-bold text-[#2D2928] text-sm">
                      {c.nombre} {c.apellido}
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-[#8C4A3E]">
                      {c.dni}
                    </td>

                    <td className="py-3 px-4 text-[#2D2928]">
                      {c.telefono}
                    </td>

                    <td className="py-3 px-4 text-[#6E6563]">
                      {c.correo || '-'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => abrirHistorialCliente(c)}
                          className="px-3 py-1 rounded-xl bg-[#FCECE8] hover:bg-[#E5988B] text-[#8C4A3E] hover:text-white font-semibold text-[11px] transition-colors border border-[#E5988B]/40"
                        >
                          Ver Historial
                        </button>

                        <button
                          onClick={() => abrirEditar(c)}
                          className="p-1.5 rounded-xl border border-[#F3E6E3] hover:bg-[#FCECE8] text-[#8C4A3E]"
                          title="Editar datos"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CLIENTE */}
      {modalEditar && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleGuardarEdicion}
            className="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#F3E6E3]"
          >
            <h3 className="text-base font-serif font-bold text-[#2D2928] mb-1">
              Editar Datos de la Clienta
            </h3>
            <p className="text-xs text-[#6E6563] mb-4">
              Actualiza la información personal y de contacto.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.nombre}
                    onChange={(e) => setFormEdit({ ...formEdit, nombre: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#2D2928] mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.apellido}
                    onChange={(e) => setFormEdit({ ...formEdit, apellido: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">DNI *</label>
                <input
                  type="text"
                  required
                  value={formEdit.dni}
                  onChange={(e) => setFormEdit({ ...formEdit, dni: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] font-mono font-bold text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={formEdit.telefono}
                  onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D2928] mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={formEdit.correo}
                  onChange={(e) => setFormEdit({ ...formEdit, correo: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] text-[#2D2928]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalEditar(null)}
                className="px-4 py-2 rounded-xl border border-[#F3E6E3] text-[#6E6563] font-semibold text-xs hover:bg-[#FDF9F8]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoEdit}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
              >
                {guardandoEdit ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL VER HISTORIAL DE CLIENTE */}
      {clienteHistorial && (
        <div className="fixed inset-0 z-50 bg-[#2D2928]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] rounded-2xl max-w-xl w-full p-6 shadow-xl border border-[#F3E6E3] max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-serif font-bold text-[#2D2928]">
                  Historial de Turnos — {clienteHistorial.nombre} {clienteHistorial.apellido}
                </h3>
                <p className="text-xs text-[#6E6563]">
                  DNI: {clienteHistorial.dni} | Tel: {clienteHistorial.telefono}
                </p>
              </div>

              <button
                onClick={() => setClienteHistorial(null)}
                className="p-1.5 rounded-xl border border-[#F3E6E3] hover:bg-[#FCECE8] text-[#8C4A3E] text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {cargandoTurnosCliente ? (
                <div className="p-8 text-center text-xs text-[#6E6563]">
                  Cargando turnos asociados...
                </div>
              ) : turnosCliente.length === 0 ? (
                <div className="p-8 text-center text-[#6E6563] text-xs">
                  Esta clienta aún no tiene turnos registrados.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {turnosCliente.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#2D2928]">
                          {t.servicio?.nombre || 'Servicio'}
                        </div>
                        <div className="text-[11px] text-[#6E6563] mt-0.5">
                          {formatShortDate(t.fecha_hora)} a las {formatTimeOnly(t.fecha_hora)} hs
                          {t.profesional && ` • Profesional: ${t.profesional.nombre} ${t.profesional.apellido}`}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-serif font-bold text-[#2D2928] block">
                          {formatCurrency(t.precio_cobrado)}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase mt-0.5 ${
                            t.estado === 'completado'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : t.estado === 'confirmado'
                              ? 'bg-[#FCECE8] text-[#8C4A3E] border border-[#E5988B]/40'
                              : t.estado === 'pendiente'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-stone-100 text-stone-500 border border-stone-200'
                          }`}
                        >
                          {t.estado}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-[#F3E6E3] flex justify-end">
              <button
                type="button"
                onClick={() => setClienteHistorial(null)}
                className="px-5 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white font-semibold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
