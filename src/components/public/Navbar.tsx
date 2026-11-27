'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Nombre del Sistema */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-white">
              VN
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white block leading-none">
                {STUDIO_CONFIG.name}
              </span>
              <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                Sistema de Turnos y Gestión
              </span>
            </div>
          </Link>

          {/* Navegación */}
          <nav className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium">
            <a
              href="#reservar"
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <CalendarIcon className="w-4 h-4" />
              Reservar Turno
            </a>
            <a
              href="#servicios"
              className="hidden sm:inline-block text-slate-300 hover:text-white transition-colors"
            >
              Catálogo de Servicios
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5 text-slate-400" />
              Administración
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
