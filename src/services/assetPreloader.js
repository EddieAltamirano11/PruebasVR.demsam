/**
 * Precarga de imágenes y videos del museo.
 *
 * Al entrar a un menú, las imágenes (fichas, referencias, portadas, pósters) se cargan con
 * THREE.TextureLoader; si aún no estaban descargadas, el panel se veía un momento sin imagen.
 * Aquí, en cuanto termina de bajar el modelo 3D (que es lo más importante), se descargan todas
 * las imágenes con el mismo modo CORS que usa three.js ('anonymous') y se conservan en memoria:
 * cuando un panel las pide, el navegador las entrega al instante desde su caché.
 * Después, en segundo plano y de una en una, se precargan los videos (calidad 720p, la que usa el
 * reproductor), salvo que el dispositivo tenga activado el ahorro de datos.
 */
import { startMuseumModelDownload } from './museumModelLoader.js';
import { fetchRecommendedBooks } from './bookService.js';
import { resolveVideoSource } from './videoService.js';
import { WIXARIKA_ARTWORKS, WIXARIKA_GASTRONOMY_DISHES, WIXARIKA_WELCOME_PIECES } from '../components/wixarika/wixarikaArtworksData.js';
import { DEFAULT_WIXARIKA_VIDEOS } from '../components/wixarika/WixarikaVRVideoPanel.jsx';
import { DEFAULT_WIXARIKA_BOOKS } from '../components/wixarika/WixarikaVRBookPanel.jsx';
import { WIXARIKA_REFERENCES, getReferenceImage } from '../components/wixarika/WixarikaWelcomeDashboard.jsx';

const IMAGE_CONCURRENCY = 4;
// Imágenes ya cargadas: se guardan para que el navegador no las descarte de su caché en memoria
const loadedImages = new Map();
let started = false;

/** URL absoluta (las rutas './x' y '/x' del proyecto apuntan al mismo archivo). */
export function toAbsoluteUrl(url, base = typeof window !== 'undefined' ? window.location.href : 'http://localhost/') {
  try {
    return new URL(url, base).href;
  } catch {
    return null;
  }
}

/** Lista sin repetidos de todas las imágenes que muestran los paneles del museo. */
export function collectImageUrls(extraBooks = []) {
  const refs = Object.values(WIXARIKA_REFERENCES || {}).flat();
  const urls = [
    ...WIXARIKA_GASTRONOMY_DISHES.map((d) => d.image),
    ...WIXARIKA_ARTWORKS.map((a) => a.image),
    ...WIXARIKA_WELCOME_PIECES.map((a) => a.image),
    ...refs.map((r) => getReferenceImage(r)),
    ...DEFAULT_WIXARIKA_VIDEOS.map((v) => v.poster),
    ...DEFAULT_WIXARIKA_BOOKS.map((b) => b.portadaUrl),
    ...extraBooks.map((b) => b.portadaUrl)
  ];
  return [...new Set(urls.filter(Boolean).map((u) => toAbsoluteUrl(u)).filter(Boolean))];
}

/** Videos (en la calidad que reproduce el panel) a precargar en segundo plano. */
export function collectVideoUrls(quality = '720p') {
  return [...new Set(DEFAULT_WIXARIKA_VIDEOS.map((v) => toAbsoluteUrl(resolveVideoSource(v, quality))).filter(Boolean))];
}

export function preloadImage(url) {
  if (loadedImages.has(url)) return loadedImages.get(url);
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // igual que THREE.TextureLoader, para reutilizar la misma caché
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      loadedImages.delete(url); // se reintentará cuando el panel la pida
      resolve(null);
    };
    img.src = url;
  });
  loadedImages.set(url, promise);
  return promise;
}

async function preloadImages(urls) {
  const queue = [...urls];
  const worker = async () => {
    while (queue.length) await preloadImage(queue.shift());
  };
  await Promise.all(Array.from({ length: Math.min(IMAGE_CONCURRENCY, queue.length) }, worker));
}

const saveDataEnabled = () =>
  typeof navigator !== 'undefined' && Boolean(navigator.connection?.saveData);

async function preloadVideos(urls) {
  for (const url of urls) {
    try {
      // Descarga completa con prioridad baja: queda en la caché HTTP y el reproductor la reutiliza
      const res = await fetch(url, { priority: 'low' });
      if (res.ok && res.body?.getReader) {
        const reader = res.body.getReader();
        for (;;) {
          const { done } = await reader.read();
          if (done) break;
        }
      }
    } catch {
      // Sin conexión o error: el video se cargará normalmente al reproducirlo
    }
  }
}

/**
 * Inicia la precarga (una sola vez): primero el modelo 3D, luego las imágenes y al final los videos.
 */
export function startAssetPreload() {
  if (started || typeof window === 'undefined') return;
  started = true;
  (async () => {
    await startMuseumModelDownload();
    let remoteBooks = [];
    try {
      remoteBooks = (await fetchRecommendedBooks()) || [];
    } catch {
      remoteBooks = [];
    }
    await preloadImages(collectImageUrls(remoteBooks));
    if (!saveDataEnabled()) await preloadVideos(collectVideoUrls());
  })();
}
