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
    <div className="space-y-6">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-extrabold text-pink-950">
            Base de Clientes
          </h2>
          <p className="text-xs text-pink-700/80 font-medium">
            Ficha de clientas, datos de contacto e historial de atenciones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-1.5 rounded-full bg-pink-100/80 border border-pink-200 text-xs font-bold text-pink-800 shadow-2xs">
            Total Clientes: {clientes.length}
          </div>

          <button
            onClick={cargarClientes}
            disabled={cargando}
            className="p-2 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 text-pink-600 shadow-2xs"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-white p-4 rounded-2xl border border-pink-200 shadow-xs">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar por DNI, Nombre, Apellido o Teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-pink-200 bg-pink-50/40 text-pink-950 placeholder:text-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-300 font-medium"
          />
          <SearchIcon className="w-4 h-4 text-pink-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Tabla de Clientes */}
      {cargando ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-pink-200 flex items-center justify-center gap-2">
          <div className="w-5 h-5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-pink-700">Cargando base de clientes...</span>
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border-2 border-dashed border-pink-200">
          <UserIcon className="w-8 h-8 text-pink-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-pink-900">No se encontraron clientes.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-pink-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-pink-50/80 text-pink-700 uppercase tracking-wider text-[10px] border-b border-pink-200">
                  <th className="py-3 px-4">Nombre Completo</th>
                  <th className="py-3 px-4">DNI</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Correo</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100">
                {clientesFiltrados.map((c) => (
                  <tr key={c.id} className="hover:bg-pink-50/40">
                    <td className="py-3 px-4 font-bold text-pink-950">
                      {c.nombre} {c.apellido}
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-pink-800">
                      {c.dni}
                    </td>

                    <td className="py-3 px-4 text-pink-800 font-medium">
                      {c.telefono}
                    </td>

                    <td className="py-3 px-4 text-pink-500">
                      {c.correo || '-'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => abrirHistorialCliente(c)}
                          className="px-3 py-1 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-700 font-bold text-[11px] transition-colors border border-pink-200"
                        >
                          Ver Historial
                        </button>

                        <button
                          onClick={() => abrirEditar(c)}
                          className="p-1.5 rounded-lg border border-pink-200 hover:bg-pink-100 text-pink-600"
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
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleGuardarEdicion}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-pink-100"
          >
            <h3 className="font-serif text-lg font-extrabold text-pink-950 mb-1">
              Editar Datos de Clienta
            </h3>
            <p className="text-xs text-pink-600 mb-4">
              Modifica los datos personales y de contacto.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.nombre}
                    onChange={(e) => setFormEdit({ ...formEdit, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-pink-900 mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.apellido}
                    onChange={(e) => setFormEdit({ ...formEdit, apellido: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">DNI (Identificador Único) *</label>
                <input
                  type="text"
                  required
                  value={formEdit.dni}
                  onChange={(e) => setFormEdit({ ...formEdit, dni: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 font-mono font-bold text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={formEdit.telefono}
                  onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>

              <div>
                <label className="block font-bold text-pink-900 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={formEdit.correo}
                  onChange={(e) => setFormEdit({ ...formEdit, correo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-pink-50/30 text-pink-950"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalEditar(null)}
                className="px-4 py-2 rounded-full border border-pink-200 text-pink-700 font-bold text-xs hover:bg-pink-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoEdit}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-sm transition-all"
              >
                {guardandoEdit ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL VER HISTORIAL DE CLIENTA */}
      {clienteHistorial && (
        <div className="fixed inset-0 z-50 bg-pink-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border-2 border-pink-100 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-serif text-lg font-extrabold text-pink-950">
                  Historial de Turnos de {clienteHistorial.nombre} {clienteHistorial.apellido}
                </h3>
                <p className="text-xs text-pink-600 font-medium">
                  DNI: {clienteHistorial.dni} | Tel: {clienteHistorial.telefono}
                </p>
              </div>

              <button
                onClick={() => setClienteHistorial(null)}
                className="p-1.5 rounded-lg border border-pink-200 hover:bg-pink-100 text-pink-600"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {cargandoTurnosCliente ? (
                <div className="p-8 text-center text-xs text-pink-600 font-bold">
                  Cargando turnos asociados...
                </div>
              ) : turnosCliente.length === 0 ? (
                <div className="p-8 text-center text-pink-400 font-medium text-xs">
                  Esta clienta aún no tiene turnos registrados.
                </div>
              ) : (
                <div className="space-y-3">
                  {turnosCliente.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-2xl border border-pink-200 bg-pink-50/40 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-pink-950">
                          {t.servicio?.nombre || 'Servicio'}
                        </div>
                        <div className="text-[11px] text-pink-600 font-medium mt-0.5">
                          {formatShortDate(t.fecha_hora)} a las {formatTimeOnly(t.fecha_hora)} hs
                          {t.profesional && ` • Atendió: ${t.profesional.nombre} ${t.profesional.apellido}`}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-serif font-extrabold text-pink-950 block">
                          {formatCurrency(t.precio_cobrado)}
                        </span>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase mt-0.5 ${
                            t.estado === 'completado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.estado === 'confirmado'
                              ? 'bg-pink-100 text-pink-800'
                              : t.estado === 'pendiente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-500'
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

            <div className="mt-6 pt-3 border-t border-pink-100 flex justify-end">
              <button
                type="button"
                onClick={() => setClienteHistorial(null)}
                className="px-6 py-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 text-white font-bold text-xs shadow-xs"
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
