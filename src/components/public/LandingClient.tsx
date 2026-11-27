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
    // Carga de datos frescos en cliente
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
    <div className="min-h-screen flex flex-col bg-[#FAF7F5]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <CatalogoServicios
          servicios={servicios}
          onSeleccionarServicio={handleSeleccionarServicio}
        />
        <ReservaWizard
          servicios={servicios}
          profesionales={profesionales}
          servicioSeleccionadoInicial={servicioSeleccionado}
        />
      </main>
      <Footer />
    </div>
  );
}
