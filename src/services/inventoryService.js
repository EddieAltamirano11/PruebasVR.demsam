/**
 * Servicio de Inventario Bibliográfico de Culturas Vivas de Nayarit
 *
 * Administra exclusivamente los libros correspondientes a las culturas vivas
 * (Wixárika, Náayeri / Cora, O'dam / Tepehuano, Mexicanero) que se recomiendan
 * o existen en la base de datos de la Biblioteca Pública Solón Argüello.
 */

import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { getCultures, DEFAULT_CULTURAS } from './culturalService';

export const DEFAULT_INVENTORY_BOOKS = [
  {
    id: 'lib-wix-relatos-huicholes',
    titulo: 'Relatos Huicholes',
    autor: 'Lucila Mondragón, Jacqueline Tello y Argelia Valdez (Compiladoras)',
    cultura_id: 'e841c27e-1cd8-47ad-8794-eb5ca0f7d943',
    cultura: 'Wixárika',
    isbn: '968-29-8518-8',
    codigo: '968-29-8518-8',
    stock: 4,
    disponible: true,
    recomendado: true,
    anio: 1996,
    editorial: 'Consejo Nacional para la Cultura y las Artes (CONACULTA)',
    seccion: 'Sala de Culturas Vivas & VR (SEC-VR-01)',
    sinopsis: 'Recopilación bilingüe (wixárika - español) de la tradición oral y riqueza mítica del pueblo wixárika: el origen del sol y la luna, el fuego sagrado de Tatewari, el diluvio y la creación cósmica.',
    portada_url: '/portadas/portada_relatos_huicholes.jpg'
  },
  {
    id: 'lib-wix-cultura-desafios',
    titulo: 'La cultura wixárika ante los desafíos del mundo actual',
    autor: 'Sarah Corona Berkin & Rozenn Le Mûr (Coordinadoras)',
    cultura_id: 'e841c27e-1cd8-47ad-8794-eb5ca0f7d943',
    cultura: 'Wixárika',
    isbn: '978-607-8423-62-0',
    codigo: '978-607-8423-62-0',
    stock: 3,
    disponible: true,
    recomendado: true,
    anio: 2015,
    editorial: 'Consejo Nacional para la Cultura y las Artes (CONACULTA)',
    seccion: 'Sala de Culturas Vivas & VR (SEC-VR-01)',
    sinopsis: 'Análisis antropológico sobre la identidad, comunicación intercultural y negociación de la comunidad wixárika ante la modernidad, la educación y los retos contemporáneos.',
    portada_url: '/portadas/portada_cultura_wixarika_desafios.jpg'
  }
];

const LEGACY_SEED_IDS = new Set([
  'lib-wix-01',
  'lib-cora-01',
  'lib-wix-02',
  'lib-tep-01',
  'lib-wix-03',
  'lib-mex-01',
  'lib-wix-04',
  'lib-cora-02',
  'lib-tep-02',
  '31941e66-2db5-451c-9cea-fa7abd84106c',
  '386514d5-051c-43a9-835c-447b1b81c96c',
  'd4f07e59-af42-4ed2-adb1-231188211b5f',
  'e3b6991f-a5aa-4dbb-81c0-1327f044e5d8',
  '026642bd-81a1-4fed-910f-ea9d925d8cec',
  '67938f42-d141-42f2-ac22-5cdc7f2b50c5',
  '7c2ce220-cf79-4c4f-9bbf-0177a45cf904',
  '86827ab4-a775-412c-8ca3-38b2598ce74a',
  'd8f3ab75-b6d5-46a3-b6c4-f87b2c91f07d',
  'c3364e0d-7245-4201-959d-740d9b0ef52d'
]);

export function isLegacySeed(b) {
  if (!b) return true;
  if (b.id && LEGACY_SEED_IDS.has(b.id)) return true;
  return false;
}

const STORAGE_KEY = 'bibliovr_libros_inventario';
// ¿La última lectura encontró libros reales en la base de datos?
let databaseHasBooks = true;
const listeners = new Set();

function notifyListeners(books) {
  listeners.forEach((listener) => {
    try {
      listener(books);
    } catch (err) {
      console.warn('[inventoryService] Error en listener:', err);
    }
  });
}

export function clearInventoryBooks() {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  notifyListeners([]);
}

function loadLocalBooks() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((b) => !isLegacySeed(b));
          if (filtered.length > 0) return filtered;
        }
      }
    }
  } catch (err) {
    console.warn('[inventoryService] Error leyendo localStorage:', err);
  }
  return [...DEFAULT_INVENTORY_BOOKS];
}

function saveLocalBooks(books) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    }
  } catch (err) {
    console.warn('[inventoryService] Error guardando localStorage:', err);
  }
  notifyListeners(books);
}

/**
 * Consulta los libros del inventario filtrando EXCLUSIVAMENTE
 * aquellos pertenecientes a las culturas vivas recomendadas o existentes en la BD.
 */
export async function getInventoryBooks() {
  const cultures = await getCultures();
  const validCultureIds = new Set(cultures.map((c) => c.id));
  const validCultureNames = new Set(
    cultures.flatMap((c) => [
      c.nombre?.toLowerCase(),
      c.variante?.toLowerCase()
    ]).filter(Boolean)
  );

  let rawBooks = [];
  let fromDatabase = false;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('libros')
        .select('*, culturas(id, nombre), secciones(id, nombre, codigo)')
        .order('created_at', { ascending: true });

      if (!error && Array.isArray(data)) {
        fromDatabase = true;
        rawBooks = data
          .filter((b) => !isLegacySeed(b))
          .map((b) => ({
            id: b.id,
            titulo: b.titulo || 'Sin título',
            autor: b.autor || 'Autor no especificado',
            cultura_id: b.culturas?.id || b.cultura_id || null,
            cultura: b.culturas?.nombre || b.cultura || 'Wixárika (Huichol)',
            isbn: b.isbn || b.codigo || '',
            codigo: b.secciones?.codigo || b.codigo || b.isbn || 'SEC-VR-01',
            stock: typeof b.stock === 'number' ? b.stock : 1,
            disponible: b.disponible !== false && (b.stock === null || b.stock > 0),
            recomendado: b.recomendado !== undefined && b.recomendado !== null ? Boolean(b.recomendado) : true,
            anio: b.anio_publicacion || b.anio || 2024,
            editorial: b.editorial || 'Fondo Cultural de Nayarit',
            seccion: b.secciones?.nombre || b.seccion || 'Sala de Culturas Vivas & VR',
            seccion_id: b.seccion_id || null,
            sinopsis: b.sinopsis || b.descripcion || '',
            portada_url: b.portada_url || null,
            archivo_digital_url: b.archivo_digital_url || null
          }));
      }
    } catch (err) {
      console.info('[inventoryService] Usando catálogo local de Culturas Vivas:', err?.message);
    }
  }

  // Con la base de datos disponible, el panel muestra lo mismo que el museo: los libros guardados o,
  // si todavía no hay ninguno, el catálogo base. La copia local solo se usa sin conexión.
  if (fromDatabase) {
    databaseHasBooks = rawBooks.length > 0;
    if (!databaseHasBooks) rawBooks = [...DEFAULT_INVENTORY_BOOKS];
  } else if (rawBooks.length === 0) {
    rawBooks = loadLocalBooks();
  }

  // Filtrar: libros de culturas vivas recomendadas o registrados en la base de datos (excluyendo semillas dummy anteriores)
  const filtered = rawBooks
    .filter((b) => !isLegacySeed(b))
    .filter((book) => {
      if (isSupabaseConfigured && book.id) return true;
      if (book.cultura_id && validCultureIds.has(book.cultura_id)) return true;
      if (book.cultura) {
        const lower = book.cultura.toLowerCase();
        for (const validName of validCultureNames) {
          if (lower.includes(validName) || validName.includes(lower)) return true;
        }
      }
      return false;
    });

  saveLocalBooks(filtered);
  return filtered;
}

// ---------------------------------------------------------------------------
// Escritura en Supabase
// ---------------------------------------------------------------------------
// La tabla public.libros genera su propio id (UUID). Las columnas `recomendado` y `sinopsis` se
// agregan con la migración supabase/migrations/20261202_libros_recomendado_sinopsis.sql; mientras no
// se aplique, se guardan los demás campos y esos dos se omiten (sin perder el libro).
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isDatabaseId = (id) => UUID_RE.test(String(id || ''));

const OPTIONAL_COLUMNS = ['recomendado', 'sinopsis'];
let optionalColumnsMissing = false;

function isMissingColumnError(error) {
  return Boolean(error) && (error.code === 'PGRST204' || error.code === '42703' || /column/i.test(error.message || ''));
}

/** Convierte un libro del inventario a las columnas de public.libros. */
export function toDatabaseRow(book) {
  const row = {
    titulo: book.titulo,
    autor: book.autor,
    cultura_id: isDatabaseId(book.cultura_id) ? book.cultura_id : null,
    isbn: book.isbn || null,
    stock: book.stock,
    disponible: book.disponible,
    anio_publicacion: Number.parseInt(book.anio, 10) || null,
    editorial: book.editorial || null,
    recomendado: book.recomendado !== false,
    sinopsis: book.sinopsis || null
  };
  // Siempre se manda: así "Quitar" la portada también se guarda
  row.portada_url = book.portada_url || null;
  if (book.archivo_digital_url) row.archivo_digital_url = book.archivo_digital_url;
  return row;
}

// Las reglas de la base de datos (RLS) no marcan error: simplemente no cambian ninguna fila
function permissionError() {
  const err = new Error('permission denied: row-level security');
  err.code = '42501';
  return err;
}

/**
 * Cuando la base de datos bloquea un cambio, averigua qué rol le reconoce a la sesión actual para
 * explicarlo al administrador (el panel puede decir "Administrador" aunque el perfil no exista).
 */
export async function explainPermissionError(err) {
  if (!err || (err.code !== '42501' && !/row-level security|permission/i.test(err.message || ''))) return err;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) {
      err.userMessage = 'Tu sesión expiró. Cierra sesión y vuelve a entrar.';
      return err;
    }
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();
    const { data: isStaff } = await supabase.rpc('es_personal_biblioteca');
    if (profileError || !profile) {
      err.userMessage =
        'La base de datos no encontró tu perfil en la tabla profiles, por eso no te reconoce como administrador.';
    } else if (isStaff === false) {
      err.userMessage = `La base de datos tiene tu rol como "${profile.role ?? 'vacío'}"; para guardar libros debe ser exactamente "admin" o "bibliotecario".`;
    } else {
      err.userMessage = `Tu rol es "${profile.role}", pero una regla de la tabla libros bloqueó el cambio. Revisa las reglas (RLS) de libros.`;
    }
  } catch {
    // Sin más detalle: se usa el mensaje general
  }
  return err;
}

function withoutOptional(row) {
  const copy = { ...row };
  OPTIONAL_COLUMNS.forEach((c) => delete copy[c]);
  return copy;
}

/**
 * Ejecuta una escritura con `build(row)` y revisa el resultado: si faltan las columnas opcionales,
 * reintenta sin ellas; si las reglas de la base de datos no dejan escribir (0 filas), lanza error.
 */
async function writeRow(row, build) {
  const first = optionalColumnsMissing ? withoutOptional(row) : row;
  let { data, error } = await build(first);
  if (error && !optionalColumnsMissing && isMissingColumnError(error)) {
    optionalColumnsMissing = true;
    ({ data, error } = await build(withoutOptional(row)));
  }
  if (error) throw await explainPermissionError(error); // conserva el código (23505, 42501...)
  if (!Array.isArray(data) || data.length === 0) throw await explainPermissionError(permissionError());
  return data[0];
}

const insertRow = (row) => writeRow(row, (r) => supabase.from('libros').insert(r).select('id'));

/**
 * La primera vez que el administrador guarda algo y la base de datos aún no tiene libros, se suben
 * también los libros del catálogo base: así no desaparecen del museo al llegar el primer libro real.
 */
async function ensureBaseCatalogInDatabase(exceptId) {
  if (databaseHasBooks) return;
  for (const base of DEFAULT_INVENTORY_BOOKS) {
    if (base.id !== exceptId) await insertRow(toDatabaseRow(base));
  }
  databaseHasBooks = true;
}
const updateRow = (id, row) => writeRow(row, (r) => supabase.from('libros').update(r).eq('id', id).select('id'));

function normalizeBook(bookData, cultures, base = {}) {
  const matchedCulture =
    cultures.find((c) => c.id === bookData.cultura_id || c.nombre?.toLowerCase() === bookData.cultura?.toLowerCase()) ||
    cultures[0] ||
    DEFAULT_CULTURAS[0];
  const stockNumber = Math.max(0, parseInt(bookData.stock ?? base.stock, 10) || 0);
  return {
    ...base,
    titulo: bookData.titulo?.trim() || base.titulo || 'Sin título',
    autor: bookData.autor?.trim() || base.autor || 'Autor no especificado',
    cultura_id: matchedCulture.id,
    cultura: matchedCulture.nombre,
    isbn: bookData.isbn?.trim() ?? base.isbn ?? '',
    codigo: bookData.codigo?.trim() || bookData.isbn?.trim() || base.codigo || 'SEC-VR-01',
    stock: stockNumber,
    disponible: stockNumber > 0 && (bookData.disponible ?? base.disponible) !== false,
    recomendado: bookData.recomendado !== undefined ? Boolean(bookData.recomendado) : base.recomendado !== false,
    anio: parseInt(bookData.anio ?? base.anio, 10) || new Date().getFullYear(),
    editorial: bookData.editorial?.trim() || base.editorial || 'Fondo Editorial Indígena de Nayarit',
    seccion: bookData.seccion?.trim() || base.seccion || 'Sala de Culturas Vivas & VR (SEC-VR-01)',
    sinopsis: bookData.sinopsis?.trim() ?? base.sinopsis ?? '',
    portada_url: bookData.portada_url !== undefined ? bookData.portada_url || null : base.portada_url || null,
    archivo_digital_url: bookData.archivo_digital_url || base.archivo_digital_url || null
  };
}

/**
 * Agrega un nuevo libro al inventario. Con Supabase se guarda en public.libros (de ahí lo lee el
 * menú "Libros recomendados" del museo); si falla, se lanza el error para avisar al administrador.
 */
export async function addBookToInventory(bookData) {
  const cultures = await getCultures();
  const book = normalizeBook(bookData, cultures);

  if (isSupabaseConfigured) {
    await ensureBaseCatalogInDatabase();
    const created = await insertRow(toDatabaseRow(book));
    const saved = { ...book, id: created.id };
    await getInventoryBooks();
    return saved;
  }

  const saved = { ...book, id: bookData.id || `lib-${Date.now()}` };
  saveLocalBooks([saved, ...loadLocalBooks()]);
  return saved;
}

/**
 * Actualiza la información o inventario de un libro. Un libro del catálogo base (que aún no está en
 * la base de datos) se guarda como registro nuevo para que el museo también lo vea.
 */
export async function updateBookInInventory(id, updatedFields) {
  const current = loadLocalBooks();
  const existing = current.find((b) => b.id === id);
  if (!existing) return null;

  const cultures = await getCultures();
  const updatedBook = { ...normalizeBook({ ...existing, ...updatedFields }, cultures, existing), id };

  if (isSupabaseConfigured) {
    if (isDatabaseId(id)) {
      await updateRow(id, toDatabaseRow(updatedBook));
    } else {
      await ensureBaseCatalogInDatabase(id);
      const created = await insertRow(toDatabaseRow(updatedBook));
      updatedBook.id = created.id;
    }
    await getInventoryBooks();
    return updatedBook;
  }

  saveLocalBooks(current.map((b) => (b.id === id ? updatedBook : b)));
  return updatedBook;
}

/**
 * Quita / Elimina un libro del inventario
 */
export async function removeBookFromInventory(id) {
  if (isSupabaseConfigured && isDatabaseId(id)) {
    const { data, error } = await supabase.from('libros').delete().eq('id', id).select('id');
    if (error) throw await explainPermissionError(error);
    if (!Array.isArray(data) || data.length === 0) throw await explainPermissionError(permissionError());
    await getInventoryBooks();
    return true;
  }

  if (isSupabaseConfigured && !databaseHasBooks) {
    // Quitar un libro del catálogo base: se suben los demás para que el museo deje de mostrar ese
    await ensureBaseCatalogInDatabase(id);
    await getInventoryBooks();
    return true;
  }

  saveLocalBooks(loadLocalBooks().filter((b) => b.id !== id));
  return true;
}

/**
 * Ajusta rápidamente el stock (ejemplares en inventario) sumando o restando unidades
 */
export async function adjustStock(id, delta) {
  const current = loadLocalBooks();
  const book = current.find((b) => b.id === id);
  if (!book) return null;

  const newStock = Math.max(0, (book.stock || 0) + delta);
  return updateBookInInventory(id, {
    stock: newStock,
    disponible: newStock > 0
  });
}

/**
 * Conmuta el estado de recomendación en la sala VR
 */
export async function toggleRecommendation(id) {
  const current = loadLocalBooks();
  const book = current.find((b) => b.id === id);
  if (!book) return null;

  return updateBookInInventory(id, {
    recomendado: !book.recomendado
  });
}

/**
 * Suscripción reactiva para componentes que listen cambios en el inventario
 */
export function subscribeInventory(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
