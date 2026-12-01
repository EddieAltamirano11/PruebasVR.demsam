import { describe, it, expect } from 'vitest';
import { collectImageUrls, collectVideoUrls, toAbsoluteUrl } from './assetPreloader.js';

describe('Precarga de imágenes y videos de los menús', () => {
  it('incluye las imágenes de fichas, platillos, referencias, portadas y pósters, sin repetidos', () => {
    const urls = collectImageUrls([{ portadaUrl: 'https://example.com/portada.jpg' }]);
    expect(new Set(urls).size).toBe(urls.length);
    const has = (frag) => urls.some((u) => u.includes(frag));
    expect(has('/gastronomia/gastro_tortillas.png')).toBe(true);
    expect(has('/texturas/tatewari_nierika.png')).toBe(true);
    expect(has('i.ytimg.com/vi/')).toBe(true); // miniaturas de los videos de referencia
    expect(has('/videos/tambor_poster.jpg')).toBe(true);
    expect(has('/portadas/')).toBe(true);
    expect(has('example.com/portada.jpg')).toBe(true); // portadas de Supabase
  });

  it('precarga los videos en la calidad que usa el reproductor (720p)', () => {
    const videos = collectVideoUrls();
    expect(videos.length).toBeGreaterThanOrEqual(2);
    videos.forEach((u) => expect(u).toMatch(/720p\.mp4$/));
  });

  it('"./x" y "/x" apuntan al mismo archivo (misma entrada de caché)', () => {
    expect(toAbsoluteUrl('./videos/a.jpg', 'https://museo.test/')).toBe(toAbsoluteUrl('/videos/a.jpg', 'https://museo.test/'));
  });
});
