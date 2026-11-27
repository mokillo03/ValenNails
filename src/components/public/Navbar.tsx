'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#FFFFFF] text-[#2D2928] border-b border-[#F3E6E3] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo e Identidad de Marca */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <img
              src="/images/logo.png"
              alt={STUDIO_CONFIG.name}
              className="h-14 w-14 rounded-xl object-contain border border-[#F3E6E3] bg-white p-0.5 shadow-2xs"
            />
            <div>
              <span className="text-lg font-serif font-bold tracking-tight text-[#2D2928] block leading-none">
                {STUDIO_CONFIG.name}
              </span>
              <span className="text-[11px] uppercase tracking-widest text-[#8C4A3E] font-semibold block mt-1">
                Salón de Uñas
              </span>
            </div>
          </Link>

          {/* Navegación */}
          <nav className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium">
            <a
              href="#reservar"
              className="hidden md:inline-flex items-center gap-1.5 text-[#6E6563] hover:text-[#2D2928] transition-colors"
            >
              Reservar Turno
            </a>
            <a
              href="#servicios"
              className="hidden md:inline-block text-[#6E6563] hover:text-[#2D2928] transition-colors"
            >
              Catálogo de Servicios
            </a>
            <a
              href="#reservar"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E5988B] hover:bg-[#D68274] text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Agendar Cita
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF9F8] hover:bg-[#FCECE8] text-[#2D2928] hover:text-[#8C4A3E] border border-[#F3E6E3] text-xs font-semibold transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5 text-[#8C4A3E]" />
              Administración
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
