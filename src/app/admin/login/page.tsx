'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { SparklesIcon, LockIcon, MailIcon, AlertCircleIcon } from '@/components/icons';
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
    <div className="min-h-screen bg-gradient-to-br from-[#FFF0F6] via-[#FFF7FA] to-[#FCE7F3] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-xl shadow-pink-200/70 border-2 border-pink-100 p-8 sm:p-10">
        
        {/* Header con Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-400 via-pink-300 to-rose-300 text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-pink-200 border-2 border-white">
            <SparklesIcon className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-serif text-2xl font-extrabold text-pink-950">
            {STUDIO_CONFIG.name} Admin
          </h1>
          <p className="text-xs font-medium text-pink-500 mt-1">
            Ingreso exclusivo para gestión del salón
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircleIcon className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-pink-900 mb-1.5">
              Correo Electrónico
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="admin@valennails.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-pink-200 bg-pink-50/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
              />
              <MailIcon className="w-4 h-4 text-pink-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-pink-900 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-pink-200 bg-pink-50/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-pink-950 placeholder:text-pink-300"
              />
              <LockIcon className="w-4 h-4 text-pink-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-pink-400 via-pink-500 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-pink-200 transition-all mt-4 flex items-center justify-center gap-2"
          >
            {cargando ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Ingresando...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-pink-100">
          <Link
            href="/"
            className="text-xs font-bold text-pink-500 hover:text-pink-700 transition-colors"
          >
            ← Volver a la página principal
          </Link>
        </div>

      </div>
    </div>
  );
}
