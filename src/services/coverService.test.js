import { describe, it, expect } from 'vitest';
import { validateCoverFile, isValidCoverUrl, uploadCover } from './coverService.js';
import { toDatabaseRow } from './inventoryService.js';

describe('Portadas de libros', () => {
  it('acepta solo imágenes JPG, PNG o WEBP de hasta 10 MB', () => {
    expect(validateCoverFile({ type: 'image/jpeg', size: 1000 })).toBe('');
    expect(validateCoverFile({ type: 'image/webp', size: 1000 })).toBe('');
    expect(validateCoverFile({ type: 'application/pdf', size: 1000 })).toMatch(/JPG, PNG o WEBP/);
    expect(validateCoverFile({ type: 'image/png', size: 11 * 1024 * 1024 })).toMatch(/10 MB/);
    expect(validateCoverFile(null)).toMatch(/Elige/);
  });

  it('las direcciones deben ser https o rutas del sitio (http lo bloquea el navegador)', () => {
    expect(isValidCoverUrl('')).toBe(true);
    expect(isValidCoverUrl('/portadas/portada_relatos_huicholes.jpg')).toBe(true);
    expect(isValidCoverUrl('https://covers.openlibrary.org/b/id/1-M.jpg')).toBe(true);
    expect(isValidCoverUrl('http://ejemplo.com/a.jpg')).toBe(false);
    expect(isValidCoverUrl('portada.jpg')).toBe(false);
  });

  it('sin conexión a la base de datos no intenta subir', async () => {
    await expect(uploadCover({ type: 'image/jpeg', size: 10 })).rejects.toThrow(/conexión/);
  });

  it('quitar la portada se guarda como vacío en la base de datos', () => {
    expect(toDatabaseRow({ titulo: 'T', portada_url: '' }).portada_url).toBeNull();
    expect(toDatabaseRow({ titulo: 'T', portada_url: 'https://x/y.jpg' }).portada_url).toBe('https://x/y.jpg');
  });
});
