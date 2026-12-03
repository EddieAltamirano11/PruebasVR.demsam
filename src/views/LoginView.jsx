import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BiblioLogo } from '../components/BiblioLogo';
import {
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';

export function LoginView({ onBackToMuseum }) {
  const { signIn, resetPassword } = useAuth();

  // Solo iniciar sesión o recuperar contraseña: las cuentas nuevas las crea el administrador
  // desde el panel (pestaña "Cuentas").
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else if (mode === 'forgot') {
        await resetPassword(email);
        setSuccessMsg(
          'Enlace de recuperación enviado. Revisa tu bandeja de entrada o spam en Gmail.'
        );
      }
    } catch (err) {
      const msg = err.message || '';
      if (msg.includes('Failed to fetch') || msg.includes('fetch') || msg.includes('NetworkError')) {
        setErrorMsg(
          'No se pudo conectar con el servidor de Supabase (Failed to fetch). Puede deberse a que el servidor de desarrollo Vite necesita reiniciarse para recargar el archivo .env, a bloqueadores de red (Brave Shields/AdBlock) o a falta de conexión.'
        );
      } else if (msg.includes('Email not confirmed')) {
        setErrorMsg('Debes confirmar tu correo en Gmail antes de iniciar sesión.');
      } else if (msg.includes('Invalid login credentials')) {
        setErrorMsg('Correo o contraseña incorrectos.');
      } else {
        setErrorMsg(msg || 'Error al conectar con el servicio de autenticación.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#0B1A30] relative overflow-hidden select-none">
      {/* Círculos de luz ambiental decorativos */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#E5A00D]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#4A0E0E]/20 blur-3xl pointer-events-none" />

      {/* Tarjeta Central de Autenticación */}
      <div className="relative w-full max-w-md bg-[#0F223D] border border-slate-700/60 rounded-2xl p-8 shadow-2xl text-slate-100 z-10">
        {/* Barra superior dorada */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#E5A00D] rounded-t-2xl" />

        {/* Logotipo y Título de Marca */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-2 p-2 rounded-2xl bg-[#0B1A30] border border-[#E5A00D]/30 shadow-md">
            <BiblioLogo size={42} />
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#E5A00D] text-[#0B1A30] border border-amber-400 shadow-sm shadow-amber-500/20 mb-2">
            <ShieldCheck size={12} className="text-[#0B1A30]" />
            <span>Acceso Administrativo Restringido</span>
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            BiblioVR <span className="text-[#E5A00D]">Admin</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Biblioteca Pública Profesor Solón Argüello · Tepic, Nayarit
          </p>
        </div>

        <>
            {/* AVISOS DE ERROR O ÉXITO */}
            {errorMsg && (
              <div className="p-3.5 mb-4 text-xs text-rose-300 bg-rose-950/80 border border-rose-800/80 rounded-xl space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 text-rose-400 mt-0.5" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              </div>
            )}
            {successMsg && (
              <div className="flex items-center gap-2 p-3 mb-4 text-xs text-emerald-300 bg-emerald-950/70 border border-emerald-800/80 rounded-xl">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* FORMULARIO */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="usuario@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-[#0B1A30] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#E5A00D] transition-colors"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Contraseña
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setErrorMsg('');
                          setSuccessMsg('');
                        }}
                        className="text-xs text-[#E5A00D] hover:underline"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Mínimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-[#0B1A30] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#E5A00D] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-white"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Botón de Envío */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 flex items-center justify-center gap-2 font-bold text-[#0B1A30] bg-[#E5A00D] hover:bg-amber-400 rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all cursor-pointer text-xs uppercase tracking-wider"
              >
                <span>
                  {loading
                    ? 'Procesando...'
                    : mode === 'login'
                    ? 'Ingresar al Sistema'
                    : 'Enviar Enlace de Recuperación'}
                </span>
                {!loading && <ArrowRight size={15} />}
              </button>
            </form>

            {/* Botón Volver de 'forgot' */}
            {mode === 'forgot' && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  ← Volver a Iniciar Sesión
                </button>
              </div>
            )}

            {/* Regreso a la pantalla de inicio del museo */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col items-center gap-2 text-center">
              {onBackToMuseum && (
                <button
                  type="button"
                  onClick={onBackToMuseum}
                  className="text-xs text-slate-400 hover:text-[#38bdf8] transition-colors underline cursor-pointer"
                >
                  ← Volver al inicio del museo
                </button>
              )}
            </div>
        </>
      </div>
    </div>
  );
}

export default LoginView;
