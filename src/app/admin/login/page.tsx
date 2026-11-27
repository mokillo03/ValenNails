'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { LockIcon, MailIcon, AlertCircleIcon } from '@/components/icons';
import { STUDIO_CONFIG } from '@/lib/constants';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        router.push('/admin');
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(
        err.message === 'Invalid login credentials'
          ? 'Correo o contraseña incorrectos. Verifica tus credenciales.'
          : err.message || 'Error al iniciar sesión'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF9F8] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#F3E6E3] p-8 sm:p-10">
        
        {/* Header con Logo Oficial */}
        <div className="mb-6 text-center">
          <img
            src="/images/logo.png"
            alt={STUDIO_CONFIG.name}
            className="w-24 h-24 rounded-2xl object-contain mx-auto mb-3 border border-[#F3E6E3] bg-white p-1 shadow-2xs"
          />
          <h1 className="text-2xl font-serif font-bold text-[#2D2928]">
            {STUDIO_CONFIG.name}
          </h1>
          <p className="text-xs text-[#6E6563] mt-1">
            Panel de Administración — Ingresa tus credenciales
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircleIcon className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#2D2928] mb-1.5">
              Correo Electrónico
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="admin@vaalennails.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
              />
              <MailIcon className="w-4 h-4 text-[#8C4A3E] absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D2928] mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#F3E6E3] bg-[#FDF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E5988B] text-sm text-[#2D2928]"
              />
              <LockIcon className="w-4 h-4 text-[#8C4A3E] absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full py-3 rounded-xl bg-[#E5988B] hover:bg-[#D68274] disabled:opacity-50 text-white font-semibold text-sm shadow-2xs transition-colors mt-2 flex items-center justify-center gap-2"
          >
            {cargando ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-6 text-center pt-5 border-t border-[#F3E6E3]">
          <Link
            href="/"
            className="text-xs font-semibold text-[#8C4A3E] hover:text-[#2D2928] transition-colors"
          >
            ← Volver a la página principal
          </Link>
        </div>

      </div>
    </div>
  );
}
