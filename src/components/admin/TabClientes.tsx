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
          <h2 className="text-xl font-bold text-slate-900">
            Base de Clientes
          </h2>
          <p className="text-xs text-slate-500">
            Padrón de clientes registrados por DNI e historial de turnos asociados
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700">
            Total Clientes: {clientes.length}
          </div>

          <button
            onClick={cargarClientes}
            disabled={cargando}
            className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
            title="Refrescar"
          >
            <RefreshCwIcon className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar por DNI, Nombre, Apellido o Teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-xs pl-8 pr-4 py-2 rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <SearchIcon className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Tabla de Clientes */}
      {cargando ? (
        <div className="p-10 text-center bg-white rounded-lg border border-slate-200 flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-slate-600">Cargando base de clientes...</span>
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-lg border border-slate-200">
          <UserIcon className="w-6 h-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">No se encontraron clientes.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <th className="py-3 px-4">Nombre Completo</th>
                  <th className="py-3 px-4">DNI</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Correo</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {clientesFiltrados.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {c.nombre} {c.apellido}
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                      {c.dni}
                    </td>

                    <td className="py-3 px-4 text-slate-700">
                      {c.telefono}
                    </td>

                    <td className="py-3 px-4 text-slate-500">
                      {c.correo || '-'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => abrirHistorialCliente(c)}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-[11px] transition-colors border border-slate-200"
                        >
                          Ver Historial
                        </button>

                        <button
                          onClick={() => abrirEditar(c)}
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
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
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleGuardarEdicion}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Editar Datos del Cliente
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Actualiza la información personal y de contacto.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.nombre}
                    onChange={(e) => setFormEdit({ ...formEdit, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={formEdit.apellido}
                    onChange={(e) => setFormEdit({ ...formEdit, apellido: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">DNI *</label>
                <input
                  type="text"
                  required
                  value={formEdit.dni}
                  onChange={(e) => setFormEdit({ ...formEdit, dni: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={formEdit.telefono}
                  onChange={(e) => setFormEdit({ ...formEdit, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={formEdit.correo}
                  onChange={(e) => setFormEdit({ ...formEdit, correo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalEditar(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoEdit}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
              >
                {guardandoEdit ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL VER HISTORIAL DE CLIENTE */}
      {clienteHistorial && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Historial de Turnos — {clienteHistorial.nombre} {clienteHistorial.apellido}
                </h3>
                <p className="text-xs text-slate-500">
                  DNI: {clienteHistorial.dni} | Tel: {clienteHistorial.telefono}
                </p>
              </div>

              <button
                onClick={() => setClienteHistorial(null)}
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {cargandoTurnosCliente ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Cargando turnos asociados...
                </div>
              ) : turnosCliente.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Este cliente aún no tiene turnos registrados.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {turnosCliente.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {t.servicio?.nombre || 'Servicio'}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {formatShortDate(t.fecha_hora)} a las {formatTimeOnly(t.fecha_hora)} hs
                          {t.profesional && ` • Profesional: ${t.profesional.nombre} ${t.profesional.apellido}`}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">
                          {formatCurrency(t.precio_cobrado)}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase mt-0.5 ${
                            t.estado === 'completado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.estado === 'confirmado'
                              ? 'bg-blue-100 text-blue-800'
                              : t.estado === 'pendiente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-600'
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

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setClienteHistorial(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold text-xs"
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
