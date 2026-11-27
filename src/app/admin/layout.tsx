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
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-2.5">
        <div className="w-6 h-6 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-600 font-medium">Cargando sesión...</p>
      </div>
    );
  }

  if (!user) {
    router.replace('/admin/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900">
      {/* Header Admin */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Admin */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-white font-bold text-xs">
                VN
              </div>
              <div>
                <span className="font-bold text-white text-base leading-none block">
                  {STUDIO_CONFIG.name}
                </span>
                <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                  Sistema de Administración
                </span>
              </div>
            </div>

            {/* Usuario & Acciones */}
            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Portal Público ↗
              </Link>

              <div className="hidden sm:block text-right px-2">
                <p className="text-xs font-semibold text-white leading-tight">
                  {user.email}
                </p>
                <p className="text-[10px] text-emerald-400 font-medium">
                  Administrador
                </p>
              </div>

              <button
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white text-xs font-semibold transition-colors border border-slate-700"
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
