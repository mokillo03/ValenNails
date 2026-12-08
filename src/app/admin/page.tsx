'use client';

import React, { useState, useEffect } from 'react';
import TabTurnos from '@/components/admin/TabTurnos';
import TabCaja from '@/components/admin/TabCaja';
import TabHistorial from '@/components/admin/TabHistorial';
import TabServicios from '@/components/admin/TabServicios';
import TabProfesionales from '@/components/admin/TabProfesionales';
import TabClientes from '@/components/admin/TabClientes';
import TabEstilo from '@/components/admin/TabEstilo';
import { Servicio, Profesional } from '@/types/database';
import { supabase } from '@/lib/supabase';
import {
  CalendarIcon,
  DollarSignIcon,
  ClockIcon,
  SparklesIcon,
  UserIcon,
  PaletteIcon,
} from '@/components/icons';

const TABS = [
  { id: 'turnos', label: 'Turnos y Agenda', icon: CalendarIcon },
  { id: 'caja', label: 'Caja y Finanzas', icon: DollarSignIcon },
  { id: 'historial', label: 'Historial de Trabajos', icon: ClockIcon },
  { id: 'servicios', label: 'Servicios', icon: SparklesIcon },
  { id: 'profesionales', label: 'Profesionales y Horarios', icon: UserIcon },
  { id: 'clientes', label: 'Base de Clientes', icon: UserIcon },
  { id: 'estilo', label: 'Estilo', icon: PaletteIcon },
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
      
      {/* Navegación por Pestañas con estética Vaalen Nails */}
      <div className="bg-[#FFFFFF] rounded-2xl p-1.5 border border-[#F3E6E3] shadow-2xs flex overflow-x-auto gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActiva = tabActiva === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                isActiva
                  ? 'bg-[#E5988B] text-white shadow-2xs'
                  : 'text-[#6E6563] hover:text-[#8C4A3E] hover:bg-[#FCECE8]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActiva ? 'text-white' : 'text-[#E5988B]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido de la Pestaña Activa */}
      {cargandoBase ? (
        <div className="p-12 text-center bg-[#FFFFFF] rounded-2xl border border-[#F3E6E3] flex items-center justify-center gap-2.5">
          <div className="w-5 h-5 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-[#6E6563]">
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

          {tabActiva === 'estilo' && <TabEstilo />}
        </div>
      )}

    </div>
  );
}
