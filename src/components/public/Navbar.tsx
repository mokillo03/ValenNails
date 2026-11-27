'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SparklesIcon, CalendarIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#FFF5F9]/90 backdrop-blur-md border-b border-pink-200/80 shadow-xs shadow-pink-100/50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-300 via-pink-400 to-rose-300 flex items-center justify-center text-white shadow-md shadow-pink-200/80 group-hover:scale-105 transition-transform border border-white/60">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-serif text-2xl tracking-wide font-extrabold bg-gradient-to-r from-pink-800 via-rose-700 to-pink-600 bg-clip-text text-transparent">
                {STUDIO_CONFIG.name}
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-pink-500 font-bold -mt-1">
                Studio & Nail Art
              </span>
            </div>
          </Link>

          {/* Nav links desktop */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-pink-900/80">
            <a href="#servicios" className="hover:text-pink-600 transition-colors">
              Servicios
            </a>
            <a href="#reservar" className="hover:text-pink-600 transition-colors">
              Turnos Online
            </a>
            <a href="#contacto" className="hover:text-pink-600 transition-colors">
              Ubicación & Contacto
            </a>
            <Link
              href="/admin"
              className="flex items-center gap-1.5 text-pink-600 hover:text-pink-800 transition-colors text-xs font-bold px-3.5 py-1.5 rounded-full bg-pink-100/70 border border-pink-200 hover:bg-pink-200/60"
            >
              <LockIcon className="w-3.5 h-3.5 text-pink-500" />
              Panel Staff
            </Link>
          </nav>

          {/* CTA Reservar */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#reservar"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white text-sm font-bold shadow-md shadow-pink-200 active:scale-95 transition-all border border-pink-300/40"
            >
              <CalendarIcon className="w-4 h-4" />
              Reservar Turno
            </a>
          </div>

          {/* Botón mobile */}
          <div className="md:hidden flex items-center gap-2">
            <a
              href="#reservar"
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 text-white text-xs font-bold shadow-sm shadow-pink-200"
            >
              Reservar
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-pink-700 hover:text-pink-900 rounded-xl hover:bg-pink-100/80"
              aria-label="Abrir menú"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-pink-200/70 flex flex-col gap-2 bg-[#FFF5F9]">
            <a
              href="#servicios"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-sm font-semibold text-pink-900 hover:bg-pink-100/70 rounded-xl"
            >
              Servicios & Precios
            </a>
            <a
              href="#reservar"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-sm font-semibold text-pink-900 hover:bg-pink-100/70 rounded-xl"
            >
              Reservar Turno Online
            </a>
            <a
              href="#contacto"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-sm font-semibold text-pink-900 hover:bg-pink-100/70 rounded-xl"
            >
              Contacto & Ubicación
            </a>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 text-xs font-bold text-pink-700 flex items-center gap-2 bg-pink-100/60 hover:bg-pink-200/60 rounded-xl mt-1"
            >
              <LockIcon className="w-3.5 h-3.5 text-pink-500" />
              Acceso Administración
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
