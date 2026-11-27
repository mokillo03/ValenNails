import React from 'react';
import Link from 'next/link';
import { PhoneIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Footer() {
  return (
    <footer id="contacto" className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-800 text-xs">
          <div>
            <span className="font-bold text-white text-sm block">
              {STUDIO_CONFIG.name} — Sistema de Gestión
            </span>
            <span className="text-slate-400 mt-0.5 block">
              {STUDIO_CONFIG.address} | Lun a Sáb de 09:00 a 20:00 hs
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <PhoneIcon className="w-3.5 h-3.5 text-slate-400" />
              {STUDIO_CONFIG.phone}
            </span>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5 text-slate-400" />
              Acceso Administración
            </Link>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <p>© 2026 {STUDIO_CONFIG.name}. Sistema Web de Gestión.</p>
          <p>Next.js • TypeScript • Tailwind CSS • Supabase</p>
        </div>
      </div>
    </footer>
  );
}
