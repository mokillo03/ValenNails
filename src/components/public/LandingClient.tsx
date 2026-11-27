'use client';

import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import CatalogoServicios from './CatalogoServicios';
import ReservaWizard from './ReservaWizard';
import Footer from './Footer';
import { Servicio, Profesional } from '@/types/database';
import { supabase } from '@/lib/supabase';

interface Props {
  serviciosIniciales: Servicio[];
  profesionalesIniciales: Profesional[];
}

export default function LandingClient({ serviciosIniciales, profesionalesIniciales }: Props) {
  const [servicios, setServicios] = useState<Servicio[]>(serviciosIniciales);
  const [profesionales, setProfesionales] = useState<Profesional[]>(profesionalesIniciales);
  const [servicioSeleccionado, setServicioSeleccionado] = useState<Servicio | null>(null);

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const [resServicios, resProfesionales] = await Promise.all([
          supabase.from('servicios').select('*').eq('activo', true).order('categoria, nombre'),
          supabase.from('profesionales').select('*').eq('activo', true).order('nombre'),
        ]);

        if (resServicios.data && resServicios.data.length > 0) {
          setServicios(resServicios.data);
        }
        if (resProfesionales.data && resProfesionales.data.length > 0) {
          setProfesionales(resProfesionales.data);
        }
      } catch (err) {
        console.warn('Usando datos iniciales:', err);
      }
    };

    fetchFreshData();
  }, []);

  const handleSeleccionarServicio = (servicio: Servicio) => {
    setServicioSeleccionado(servicio);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9F8] text-[#2D2928]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          <ReservaWizard
            servicios={servicios}
            profesionales={profesionales}
            servicioSeleccionadoInicial={servicioSeleccionado}
          />
          <CatalogoServicios
            servicios={servicios}
            onSeleccionarServicio={handleSeleccionarServicio}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
