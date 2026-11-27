import React from 'react';
import Link from 'next/link';
import { ClockIcon, PhoneIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Hero() {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                Portal de Reservas Online
              </span>
              <span className="text-xs text-slate-500">
                • {STUDIO_CONFIG.address}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {STUDIO_CONFIG.name} — Gestión de Turnos y Servicios
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Selecciona un servicio, elige profesional y horario disponible para registrar tu turno en el sistema.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <ClockIcon className="w-4 h-4 text-slate-500" />
              <div>
                <span className="font-semibold block text-slate-900">Lun a Sáb</span>
                <span className="text-slate-500">09:00 a 20:00 hs</span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <PhoneIcon className="w-4 h-4 text-slate-500" />
              <div>
                <span className="font-semibold block text-slate-900">Contacto</span>
                <span className="text-slate-500">{STUDIO_CONFIG.phone}</span>
              </div>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5" />
              Panel de Gestión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
