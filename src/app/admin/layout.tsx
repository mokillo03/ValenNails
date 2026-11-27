'use client';

import React from 'react';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOutIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDF9F8] flex flex-col items-center justify-center gap-2.5">
        <div className="w-6 h-6 border-2 border-[#E5988B] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[#6E6563] font-medium">Cargando panel de administración...</p>
      </div>
    );
  }

  if (!user) {
    router.replace('/admin/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FDF9F8] flex flex-col text-[#2D2928]">
      {/* Header Admin Blanco con Borde #F3E6E3 */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] text-[#2D2928] border-b border-[#F3E6E3] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo Oficial Admin */}
            <div className="flex items-center gap-3.5">
              <img
                src="/images/logo.png"
                alt={STUDIO_CONFIG.name}
                className="w-12 h-12 rounded-xl object-contain border border-[#F3E6E3] bg-white p-0.5 shadow-2xs"
              />
              <div>
                <span className="font-serif font-bold text-[#2D2928] text-lg leading-none block">
                  {STUDIO_CONFIG.name}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-[#8C4A3E] font-semibold block mt-1">
                  Panel de Administración
                </span>
              </div>
            </div>

            {/* Usuario & Acciones */}
            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex text-xs font-semibold text-[#6E6563] hover:text-[#2D2928] px-3.5 py-2 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] hover:bg-[#FCECE8] transition-colors"
              >
                Ver Sitio Web ↗
              </Link>

              <div className="hidden sm:block text-right px-2">
                <p className="text-xs font-semibold text-[#2D2928] leading-tight">
                  {user.email}
                </p>
                <p className="text-[10px] text-[#8C4A3E] font-semibold">
                  Sesión Activa
                </p>
              </div>

              <button
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FCECE8] hover:bg-[#E5988B] text-[#8C4A3E] hover:text-white text-xs font-semibold transition-colors border border-[#E5988B]/40"
                title="Cerrar Sesión"
              >
                <LogOutIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </AuthProvider>
  );
}
