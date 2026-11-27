'use client';

import React, { useState, useEffect } from 'react';
import TabTurnos from '@/components/admin/TabTurnos';
import TabCaja from '@/components/admin/TabCaja';
import TabHistorial from '@/components/admin/TabHistorial';
import TabServicios from '@/components/admin/TabServicios';
import TabProfesionales from '@/components/admin/TabProfesionales';
import TabClientes from '@/components/admin/TabClientes';
import { Servicio, Profesional } from '@/types/database';
import { supabase } from '@/lib/supabase';
import {
  CalendarIcon,
  DollarSignIcon,
  ClockIcon,
  SparklesIcon,
  UserIcon,
} from '@/components/icons';

const TABS = [
  { id: 'turnos', label: 'Turnos & Agenda', icon: CalendarIcon },
  { id: 'caja', label: 'Caja & Finanzas', icon: DollarSignIcon },
  { id: 'historial', label: 'Historial Trabajos', icon: ClockIcon },
  { id: 'servicios', label: 'Servicios', icon: SparklesIcon },
  { id: 'profesionales', label: 'Profesionales & Horarios', icon: UserIcon },
  { id: 'clientes', label: 'Base Clientes', icon: UserIcon },
];

export default function AdminDashboardPage() {
  const [tabActiva, setTabActiva] = useState('turnos');
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [cargandoBase, setCargandoBase] = useState(true);

  useEffect(() => {
    cargarDatosBase();
  }, []);

  const cargarDatosBase = async () => {
    try {
      const [resServicios, resProfesionales] = await Promise.all([
        supabase.from('servicios').select('*').order('categoria, nombre'),
        supabase.from('profesionales').select('*').order('nombre'),
      ]);

      if (resServicios.data) setServicios(resServicios.data);
      if (resProfesionales.data) setProfesionales(resProfesionales.data);
    } catch (err) {
      console.error('Error cargando servicios/profesionales:', err);
    } finally {
      setCargandoBase(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Navegación por Pestañas en Rosa Pastel */}
      <div className="bg-white rounded-2xl p-1.5 border border-pink-200 shadow-sm shadow-pink-100/50 flex overflow-x-auto scrollbar-none gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActiva = tabActiva === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActiva
                  ? 'bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-sm shadow-pink-200'
                  : 'text-pink-800 hover:text-pink-950 hover:bg-pink-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActiva ? 'text-white' : 'text-pink-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido de la Pestaña Activa */}
      {cargandoBase ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-pink-200 flex items-center justify-center gap-3 shadow-xs">
          <div className="w-5 h-5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-pink-700">
            Cargando datos del salón...
          </span>
        </div>
      ) : (
        <div>
          {tabActiva === 'turnos' && (
            <TabTurnos
              servicios={servicios}
              profesionales={profesionales}
            />
          )}

          {tabActiva === 'caja' && <TabCaja />}

          {tabActiva === 'historial' && (
            <TabHistorial profesionales={profesionales} />
          )}

          {tabActiva === 'servicios' && (
            <TabServicios
              serviciosIniciales={servicios}
              onActualizar={cargarDatosBase}
            />
          )}

          {tabActiva === 'profesionales' && (
            <TabProfesionales
              profesionalesIniciales={profesionales}
              onActualizar={cargarDatosBase}
            />
          )}

          {tabActiva === 'clientes' && <TabClientes />}
        </div>
      )}

    </div>
  );
}
