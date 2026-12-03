/**
 * Portadas de libros en Supabase Storage (bucket público "portadas").
 *
 * Antes de subir, la foto se reduce a un máximo de 800 px de alto y se guarda como JPG: una foto de
 * celular pesa varios MB y el menú del museo la carga como textura en 3D.
 * El bucket y sus reglas se crean con supabase/migrations/20261204_portadas_storage.sql.
 */
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export const COVERS_BUCKET = 'portadas';
export const MAX_COVER_BYTES = 10 * 1024 * 1024; // archivo original (antes de reducir)
const MAX_COVER_HEIGHT = 800;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Revisa el archivo elegido; devuelve un mensaje de error o '' si está bien. */
export function validateCoverFile(file) {
  if (!file) return 'Elige una imagen.';
  if (!ACCEPTED_TYPES.includes(file.type)) return 'La portada debe ser una imagen JPG, PNG o WEBP.';
  if (file.size > MAX_COVER_BYTES) return 'La imagen pesa más de 10 MB. Elige una más ligera.';
  return '';
}

/** URL válida para portada: https (el sitio publicado bloquea imágenes http) o una ruta del propio sitio. */
export function isValidCoverUrl(value) {
  const url = String(value || '').trim();
  if (!url) return true; // vacío = sin portada
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Reduce la imagen (si el navegador puede) y la devuelve como Blob JPG. */
async function shrinkImage(file) {
  if (typeof globalThis.createImageBitmap !== 'function' || typeof document === 'undefined') return file;
  try {
    const bitmap = await globalThis.createImageBitmap(file);
    const scale = Math.min(1, MAX_COVER_HEIGHT / bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // PNG con transparencia: fondo blanco en lugar de negro
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return blob || file;
  } catch {
    return file;
  }
}

function randomName() {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${id}.jpg`;
}

/** Sube la portada y devuelve su URL pública. */
export async function uploadCover(file) {
  const problem = validateCoverFile(file);
  if (problem) throw new Error(problem);
  if (!isSupabaseConfigured) throw new Error('No hay conexión con la base de datos para subir la portada.');

  const blob = await shrinkImage(file);
  const path = randomName();
  const { error } = await supabase.storage
    .from(COVERS_BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
  if (error) {
    const msg = error.message || '';
    if (/bucket not found/i.test(msg)) {
      throw new Error('Falta crear el espacio de portadas en Supabase (migración 20261204_portadas_storage.sql).');
    }
    if (/row-level security|unauthorized|permission/i.test(msg)) {
      throw new Error('Tu cuenta no tiene permiso para subir portadas. Debe tener rol admin o bibliotecario.');
    }
    throw new Error(`No se pudo subir la portada. ${msg}`);
  }
  const { data } = supabase.storage.from(COVERS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
