import React from 'react';
import Link from 'next/link';
import { SparklesIcon, PhoneIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Footer() {
  return (
    <footer id="contacto" className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          
          {/* Columna Marca */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-400 to-amber-200 flex items-center justify-center text-stone-900">
                <SparklesIcon className="w-4 h-4 text-stone-900" />
              </div>
              <span className="font-serif text-xl font-bold tracking-wide text-white">
                {STUDIO_CONFIG.name}
              </span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              {STUDIO_CONFIG.description}
            </p>
            <p className="text-xs text-stone-500">
              {STUDIO_CONFIG.address}
            </p>
          </div>

          {/* Columna Horarios */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Horarios de Atención
            </h4>
            <ul className="text-xs space-y-2 text-stone-400">
              <li className="flex justify-between">
                <span>Lunes a Viernes:</span>
                <span className="text-white font-medium">09:00 - 20:00 hs</span>
              </li>
              <li className="flex justify-between">
                <span>Sábados:</span>
                <span className="text-white font-medium">09:30 - 19:00 hs</span>
              </li>
              <li className="flex justify-between">
                <span>Domingos:</span>
                <span className="text-stone-500">Cerrado</span>
              </li>
            </ul>
          </div>

          {/* Columna Contacto */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Contacto Directo
            </h4>
            <div className="text-xs space-y-2.5 text-stone-400">
              <p className="flex items-center gap-2">
                <PhoneIcon className="w-3.5 h-3.5 text-rose-400" />
                <span>{STUDIO_CONFIG.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="text-rose-400 font-bold">IG</span>
                <span>{STUDIO_CONFIG.instagram}</span>
              </p>
            </div>
          </div>

          {/* Columna Administración */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Acceso Exclusivo
            </h4>
            <p className="text-xs text-stone-400">
              Panel de gestión para profesionales y administración del salón.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5 text-rose-400" />
              Ingresar al Panel
            </Link>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-4">
          <p>© 2026 {STUDIO_CONFIG.name}. Todos los derechos reservados.</p>
          <p>Desarrollado con Next.js & Supabase</p>
        </div>
      </div>
    </footer>
  );
}
