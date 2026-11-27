import React from 'react';
import Link from 'next/link';
import { SparklesIcon, PhoneIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Footer() {
  return (
    <footer id="contacto" className="bg-[#FCE7F3] text-pink-950 pt-16 pb-12 border-t-2 border-pink-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-pink-200/80">
          
          {/* Columna Marca */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-400 to-rose-300 flex items-center justify-center text-white shadow-xs border border-white">
                <SparklesIcon className="w-4 h-4 text-white" />
              </div>
              <span className="font-serif text-xl font-extrabold tracking-wide text-pink-950">
                {STUDIO_CONFIG.name}
              </span>
            </div>
            <p className="text-xs text-pink-900/75 leading-relaxed">
              {STUDIO_CONFIG.description}
            </p>
            <p className="text-xs font-semibold text-pink-700">
              {STUDIO_CONFIG.address}
            </p>
          </div>

          {/* Columna Horarios */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              Horarios de Atención
            </h4>
            <ul className="text-xs space-y-2 text-pink-900/80">
              <li className="flex justify-between">
                <span>Lunes a Viernes:</span>
                <span className="text-pink-950 font-bold">09:00 - 20:00 hs</span>
              </li>
              <li className="flex justify-between">
                <span>Sábados:</span>
                <span className="text-pink-950 font-bold">09:30 - 19:00 hs</span>
              </li>
              <li className="flex justify-between">
                <span>Domingos:</span>
                <span className="text-pink-400 font-medium">Cerrado</span>
              </li>
            </ul>
          </div>

          {/* Columna Contacto */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              Contacto Directo
            </h4>
            <div className="text-xs space-y-2.5 text-pink-900/80">
              <p className="flex items-center gap-2 font-medium">
                <PhoneIcon className="w-3.5 h-3.5 text-pink-500" />
                <span>{STUDIO_CONFIG.phone}</span>
              </p>
              <p className="flex items-center gap-2 font-medium">
                <span className="text-pink-500 font-extrabold">IG</span>
                <span>{STUDIO_CONFIG.instagram}</span>
              </p>
            </div>
          </div>

          {/* Columna Administración */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              Acceso Exclusivo
            </h4>
            <p className="text-xs text-pink-900/75">
              Panel de gestión para profesionales y administración del salón.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-pink-50 text-pink-700 text-xs font-bold border border-pink-200 shadow-xs transition-all"
            >
              <LockIcon className="w-3.5 h-3.5 text-pink-500" />
              Ingresar al Panel
            </Link>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-pink-700/80 font-medium gap-4">
          <p>© 2026 {STUDIO_CONFIG.name}. Todos los derechos reservados.</p>
          <p>Desarrollado con Next.js, Tailwind CSS & Supabase</p>
        </div>
      </div>
    </footer>
  );
}
