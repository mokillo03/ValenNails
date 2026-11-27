'use client';

import React from 'react';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { SparklesIcon, LogOutIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Si estamos en /admin/login, permitir visualización sin guard
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // Mientras verifica sesión
  if (loading) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-rose-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-stone-500 font-medium">Verificando credenciales...</p>
      </div>
    );
  }

  // Si no está autenticado, redirigir a login
  if (!user) {
    router.replace('/admin/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F5F3F0] flex flex-col">
      {/* Header Admin */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Admin */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-amber-300 flex items-center justify-center text-white">
                <SparklesIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-serif font-bold text-stone-900 text-lg leading-tight block">
                  {STUDIO_CONFIG.name}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block -mt-0.5">
                  Panel de Administración
                </span>
              </div>
            </div>

            {/* Usuario & Acciones */}
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex text-xs font-semibold text-stone-500 hover:text-stone-900 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors"
              >
                Ver Web ↗
              </Link>

              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-stone-800 leading-tight">
                  {user.email}
                </p>
                <p className="text-[10px] text-emerald-600 font-medium">
                  Sesión Activa
                </p>
              </div>

              <button
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-rose-50 hover:text-rose-600 text-stone-700 text-xs font-semibold transition-all border border-stone-200"
                title="Cerrar Sesión"
              >
                <LogOutIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salir</span>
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
