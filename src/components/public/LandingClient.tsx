'use client';

import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import CatalogoServicios from './CatalogoServicios';
import ReservaWizard from './ReservaWizard';
import MapaUbicacion from './MapaUbicacion';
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
  const [heroVideoUrl, setHeroVideoUrl] = useState<string | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.45);

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const [resServicios, resProfesionales, resEstilo] = await Promise.all([
          supabase.from('servicios').select('*').eq('activo', true).order('categoria, nombre'),
          supabase.from('profesionales').select('*').eq('activo', true).order('nombre'),
          fetch('/api/estilo', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);

        if (resServicios.data && resServicios.data.length > 0) {
          setServicios(resServicios.data);
        }
        if (resProfesionales.data && resProfesionales.data.length > 0) {
          setProfesionales(resProfesionales.data);
        }
        if (resEstilo) {
          setHeroVideoUrl(resEstilo.heroVideoUrl ?? null);
          if (typeof resEstilo.overlayOpacity === 'number') {
            setOverlayOpacity(resEstilo.overlayOpacity);
          }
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
        <Hero heroVideoUrl={heroVideoUrl} overlayOpacity={overlayOpacity} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          <CatalogoServicios
            servicios={servicios}
            onSeleccionarServicio={handleSeleccionarServicio}
          />
          <ReservaWizard
            servicios={servicios}
            profesionales={profesionales}
            servicioSeleccionadoInicial={servicioSeleccionado}
          />
          <MapaUbicacion />
        </div>
      </main>
      <Footer />
    </div>
  );
}
