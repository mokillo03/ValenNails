import React from 'react';
import Link from 'next/link';
import { PhoneIcon, LockIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function Footer() {
  return (
    <footer id="contacto" className="bg-[#FFFFFF] text-[#6E6563] py-10 border-t border-[#F3E6E3] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-[#F3E6E3] text-xs">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/logo.png"
              alt={STUDIO_CONFIG.name}
              className="h-12 w-12 rounded-xl object-contain border border-[#F3E6E3] bg-white p-0.5"
            />
            <div>
              <span className="font-serif font-bold text-[#2D2928] text-base block">
                {STUDIO_CONFIG.name} — Salón de Uñas
              </span>
              <span className="text-[#6E6563] mt-0.5 block">
                <a
                  href={STUDIO_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#8C4A3E] hover:underline transition-colors"
                >
                  {STUDIO_CONFIG.address}
                </a>{' '}
                | Lun a Sáb de 09:00 a 20:00 hs
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-[#2D2928] font-medium">
              <PhoneIcon className="w-3.5 h-3.5 text-[#E5988B]" />
              {STUDIO_CONFIG.phone}
            </span>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDF9F8] hover:bg-[#FCECE8] text-[#2D2928] hover:text-[#8C4A3E] font-semibold border border-[#F3E6E3] transition-colors"
            >
              <LockIcon className="w-3.5 h-3.5 text-[#8C4A3E]" />
              Acceso Administración
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#6E6563] gap-2">
          <p>© 2026 {STUDIO_CONFIG.name}. Todos los derechos reservados.</p>
          <p>Salón de Uñas & Manicuría Profesional</p>
        </div>
      </div>
    </footer>
  );
}
