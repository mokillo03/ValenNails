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

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF5F9] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-pink-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-pink-600 font-bold">Verificando credenciales...</p>
      </div>
    );
  }

  if (!user) {
    router.replace('/admin/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FFF5F9] flex flex-col text-pink-950">
      {/* Header Admin */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-pink-200/80 shadow-xs shadow-pink-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Admin */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-400 to-rose-300 flex items-center justify-center text-white shadow-xs">
                <SparklesIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-serif font-extrabold text-pink-950 text-lg leading-tight block">
                  {STUDIO_CONFIG.name}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-pink-500 block -mt-0.5">
                  Panel de Administración
                </span>
              </div>
            </div>

            {/* Usuario & Acciones */}
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex text-xs font-bold text-pink-700 hover:text-pink-900 px-3.5 py-1.5 rounded-full border border-pink-200 bg-pink-50/70 hover:bg-pink-100 transition-colors"
              >
                Ver Web ↗
              </Link>

              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-pink-950 leading-tight">
                  {user.email}
                </p>
                <p className="text-[10px] text-emerald-600 font-semibold">
                  Sesión Activa
                </p>
              </div>

              <button
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pink-100/80 hover:bg-rose-500 hover:text-white text-pink-800 text-xs font-bold transition-all border border-pink-200"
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
