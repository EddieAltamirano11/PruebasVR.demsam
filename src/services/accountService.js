/**
 * Creación de cuentas del panel administrativo.
 *
 * Ya no hay registro público: solo un administrador, desde la pestaña "Cuentas", crea cuentas nuevas.
 * La cuenta se crea con un cliente de Supabase aparte que no guarda sesión; si se usara el cliente
 * principal, Supabase podría cambiar la sesión al usuario recién creado y el administrador quedaría
 * desconectado.
 */
import { createClient } from '@supabase/supabase-js';
import { supabase, supabaseUrl, supabaseAnonKey, isSupabaseConfigured } from '../lib/supabaseClient';

export const ACCOUNT_ROLES = [
  { id: 'admin', label: 'Administrador' },
  { id: 'bibliotecario', label: 'Bibliotecario' }
];

let signupClient = null;
function getSignupClient() {
  if (!signupClient) {
    signupClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: 'bibliovr-alta-de-cuentas'
      }
    });
  }
  return signupClient;
}

/** Solo el rol administrador ve y usa la creación de cuentas. */
export function canCreateAccounts(role) {
  return role === 'admin';
}

/**
 * Crea una cuenta. Devuelve { email, rol, roleSaved, needsConfirmation }.
 * - roleSaved: false si la base de datos no permitió guardar el rol (queda como "visitor", sin permisos).
 * - needsConfirmation: true si Supabase envió un correo para confirmar la cuenta.
 */
export async function createAccount({ fullName, email, password, rol = 'admin' }) {
  if (!isSupabaseConfigured) {
    throw new Error('El servicio de cuentas no está disponible en este momento.');
  }
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim();
  if (!cleanName) throw new Error('Escribe el nombre completo.');
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) throw new Error('Escribe un correo válido.');
  if (String(password || '').length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
  if (!ACCOUNT_ROLES.some((r) => r.id === rol)) throw new Error('Rol no válido.');

  const { data, error } = await getSignupClient().auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { full_name: cleanName, rol },
      emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/` : undefined
    }
  });
  if (error) {
    if (/already registered/i.test(error.message)) throw new Error('Ese correo ya tiene una cuenta.');
    throw error;
  }
  // Con confirmación por correo, Supabase no avisa si el correo ya existía: devuelve un usuario sin identidades
  if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('Ese correo ya tiene una cuenta.');
  }

  // El disparador de la base de datos crea el perfil con el rol por defecto; con la sesión del
  // administrador se asigna el rol elegido (si las reglas de la base de datos lo permiten).
  // Columnas reales de public.profiles: id, full_name, email, role, created_at.
  let roleSaved = false;
  if (data?.user?.id) {
    const { data: rows, error: roleError } = await supabase
      .from('profiles')
      .update({ role: rol, full_name: cleanName })
      .eq('id', data.user.id)
      .select('id');
    roleSaved = !roleError && Array.isArray(rows) && rows.length > 0;
  }

  return { email: cleanEmail, rol, roleSaved, needsConfirmation: !data?.session };
}

/** Rol del usuario con sesión (la columna real es `role`; `rol` se conserva por compatibilidad). */
export function resolveRole(profile, user, fallback = 'admin') {
  return profile?.role || profile?.rol || user?.user_metadata?.role || user?.user_metadata?.rol || fallback;
}

/** Nombre para mostrar del usuario con sesión (columna real: `full_name`). */
export function resolveDisplayName(profile, user, fallback = 'Administrador') {
  return profile?.full_name || profile?.nombre_completo || user?.user_metadata?.full_name || fallback;
}
