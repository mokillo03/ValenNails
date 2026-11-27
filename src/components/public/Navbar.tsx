'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SparklesIcon, CalendarIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F5]/90 backdrop-blur-md border-b border-rose-100/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-400 to-amber-200 flex items-center justify-center text-white shadow-sm shadow-rose-200 group-hover:scale-105 transition-transform">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-serif text-2xl tracking-wide font-bold bg-gradient-to-r from-stone-900 via-rose-950 to-stone-800 bg-clip-text text-transparent">
                {STUDIO_CONFIG.name}
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-rose-500 font-semibold -mt-1">
                Studio & Nail Art
              </span>
            </div>
          </Link>

          {/* Nav links desktop */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600">
            <a href="#servicios" className="hover:text-rose-600 transition-colors">
              Servicios
            </a>
            <a href="#nosotras" className="hover:text-rose-600 transition-colors">
              Nosotras
            </a>
            <a href="#contacto" className="hover:text-rose-600 transition-colors">
              Ubicación & Contacto
            </a>
            <Link
              href="/admin"
              className="flex items-center gap-1.5 text-stone-400 hover:text-stone-700 transition-colors text-xs font-semibold px-2.5 py-1 rounded-md border border-stone-200/60 hover:bg-white"
            >
              <LockIcon className="w-3.5 h-3.5" />
              Panel Staff
            </Link>
          </nav>

          {/* CTA Reservar */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#reservar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-rose-600 text-white text-sm font-medium shadow-md shadow-rose-200 hover:from-rose-600 hover:to-rose-700 active:scale-95 transition-all"
            >
              <CalendarIcon className="w-4 h-4" />
              Reservar Turno
            </a>
          </div>

          {/* Botón mobile */}
          <div className="md:hidden flex items-center gap-2">
            <a
              href="#reservar"
              className="px-3.5 py-1.5 rounded-full bg-rose-500 text-white text-xs font-medium shadow-sm hover:bg-rose-600"
            >
              Reservar
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-rose-50"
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
          <div className="md:hidden py-4 border-t border-rose-100 flex flex-col gap-3">
            <a
              href="#servicios"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm text-stone-700 hover:bg-rose-50 rounded-lg"
            >
              Servicios & Precios
            </a>
            <a
              href="#nosotras"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm text-stone-700 hover:bg-rose-50 rounded-lg"
            >
              El Estudio
            </a>
            <a
              href="#contacto"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm text-stone-700 hover:bg-rose-50 rounded-lg"
            >
              Contacto & Ubicación
            </a>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-xs font-semibold text-rose-700 flex items-center gap-2 hover:bg-rose-50 rounded-lg"
            >
              <LockIcon className="w-3.5 h-3.5" />
              Acceso Administración
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
