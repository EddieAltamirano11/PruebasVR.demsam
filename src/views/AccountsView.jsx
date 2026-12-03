import React, { useState } from 'react';
import { UserPlus, Mail, Lock, User, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ACCOUNT_ROLES, canCreateAccounts, createAccount, resolveRole } from '../services/accountService';

/**
 * Pestaña "Cuentas" del panel administrativo: solo el administrador crea cuentas nuevas.
 * Los demás roles no ven la pestaña; si llegaran aquí, solo ven un aviso.
 */
export function AccountsView() {
  const { user, profile } = useAuth();
  const role = resolveRole(profile, user);

  const [form, setForm] = useState({ fullName: '', email: '', password: '', rol: 'admin' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success' | 'error', text }

  if (!canCreateAccounts(role)) {
    return (
      <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex items-start gap-3">
        <ShieldAlert className="shrink-0 text-[#b45309]" size={22} />
        <p className="text-sm text-slate-600">Solo un administrador puede crear cuentas.</p>
      </div>
    );
  }

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await createAccount(form);
      const roleLabel = ACCOUNT_ROLES.find((r) => r.id === res.rol)?.label || res.rol;
      const parts = [`Cuenta creada para ${res.email}.`];
      if (res.needsConfirmation) parts.push('Le llegará un correo para confirmarla antes de entrar.');
      parts.push(
        res.roleSaved
          ? `Rol: ${roleLabel}.`
          : `No se pudo guardar el rol "${roleLabel}": la cuenta quedó como visitante (sin permisos). Cámbialo en la tabla profiles de Supabase.`
      );
      setResult({ type: res.roleSaved ? 'success' : 'error', text: parts.join(' ') });
      setForm({ fullName: '', email: '', password: '', rol: form.rol });
    } catch (err) {
      setResult({ type: 'error', text: err?.message || 'No se pudo crear la cuenta.' });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full pl-10 pr-3 py-3 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E5A00D] focus:ring-2 focus:ring-[#E5A00D]/30';

  return (
    <div className="max-w-xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-1">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1A30] text-[#E5A00D]">
            <UserPlus size={20} />
          </span>
          <h3 className="text-xl font-extrabold text-[#0B1A30]">Crear cuenta</h3>
        </div>
        <p className="text-sm text-slate-500 mb-6">Solo los administradores pueden dar de alta cuentas nuevas.</p>

        {result && (
          <div
            role={result.type === 'error' ? 'alert' : 'status'}
            className={`mb-5 flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
              result.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {result.type === 'success' ? (
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
            )}
            <span>{result.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Nombre completo</span>
            <span className="relative block">
              <User size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input type="text" required value={form.fullName} onChange={update('fullName')} className={inputClass} />
            </span>
          </label>
          <label className="block">
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Correo electrónico</span>
            <span className="relative block">
              <Mail size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input type="email" required value={form.email} onChange={update('email')} className={inputClass} />
            </span>
          </label>
          <label className="block">
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Contraseña (mínimo 6 caracteres)</span>
            <span className="relative block">
              <Lock size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={update('password')}
                className={inputClass}
              />
            </span>
          </label>
          <label className="block">
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Rol</span>
            <select
              value={form.rol}
              onChange={update('rol')}
              className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:border-[#E5A00D]"
            >
              {ACCOUNT_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-[#E5A00D] text-[#0B1A30] font-bold text-base shadow-md hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creando…' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AccountsView;
