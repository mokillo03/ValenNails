import React from 'react';
import LandingClient from '@/components/public/LandingClient';
import { Servicio, Profesional } from '@/types/database';

// Datos de partida elegantes que se hidratan y refrescan con Supabase en el cliente
const DEFAULT_SERVICIOS: Servicio[] = [
  {
    id: 1,
    nombre: 'Esmaltado Semipermanente Clásico',
    descripcion: 'Manicura rusa combinada, limado, nivelación de lámina y color a elección con brillo extremo por hasta 21 días.',
    precio: 12000,
    duracion: 60,
    categoria: 'Semipermanente',
    foto_url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  {
    id: 2,
    nombre: 'Kapping Gel Fortalecedor',
    descripcion: 'Fina capa de gel sobre tu uña natural para protegerla de quiebres y permitir un crecimiento saludable y uniforme.',
    precio: 15500,
    duracion: 75,
    categoria: 'Kapping',
    foto_url: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  {
    id: 3,
    nombre: 'Esculpidas en Gel / Acrigel',
    descripcion: 'Extensión y esculpido artesanal con molde o tips para unas uñas largas, estilizadas y super resistentes.',
    precio: 22000,
    duracion: 120,
    categoria: 'Esculpidas',
    foto_url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  {
    id: 4,
    nombre: 'Nail Art Exclusivo & Tendencias',
    descripcion: 'Diseño a mano alzada, francesitas modernas, degradados, polvos cromados, glitter encapsulado y pedrería.',
    precio: 6000,
    duracion: 30,
    categoria: 'Nail Art',
    foto_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  {
    id: 5,
    nombre: 'Spa de Manos & Retiro Seguro',
    descripcion: 'Retiro cuidadoso de producto sin dañar la uña natural, exfoliación aromática con sales, nutrición y masaje con óleos.',
    precio: 8500,
    duracion: 45,
    categoria: 'Spa & Cuidado',
    foto_url: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
];

const DEFAULT_PROFESIONALES: Profesional[] = [
  {
    id: 1,
    nombre: 'Valentina',
    apellido: 'Pérez',
    especialidad: 'Máster en Kapping & Gel',
    telefono: '3875551234',
    dni: '38123456',
    activo: true,
  },
  {
    id: 2,
    nombre: 'Camila',
    apellido: 'Morales',
    especialidad: 'Especialista en Nail Art & Diseños',
    telefono: '3875555678',
    dni: '39123456',
    activo: true,
  },
];

export default function HomePage() {
  return (
    <LandingClient
      serviciosIniciales={DEFAULT_SERVICIOS}
      profesionalesIniciales={DEFAULT_PROFESIONALES}
    />
  );
}
