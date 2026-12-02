import { describe, it, expect } from 'vitest';
import { splitTracks, gridRows, panelLayout } from './panelGrid.js';

describe('Cuadrícula de paneles 3D', () => {
  it('reparte el espacio sobrante entre las pistas fr', () => {
    const [a, b, c] = splitTracks(10, [2, '1fr', '3fr'], { gap: 0 });
    expect(a.size).toBe(2);
    expect(b.size).toBeCloseTo(2);
    expect(c.size).toBeCloseTo(6);
    expect(c.end).toBeCloseTo(10);
  });

  it('las filas no se traslapan', () => {
    const rows = gridRows(2.76, [0.5, 0.02, '1fr', 0.48, 0.40], { gap: 0.1 });
    for (let i = 1; i < rows.length; i++) expect(rows[i].top).toBeLessThanOrEqual(rows[i - 1].bottom);
  });

  it('el botón Menú y la X quedan a la misma altura y dentro del panel', () => {
    [[6.4, 3.5], [7.6, 4.3]].forEach(([w, h]) => {
      const l = panelLayout(w, h);
      expect(l.menu.y).toBe(l.close.y);
      expect(l.header.top).toBeLessThan(h / 2);
      expect(l.close.x + 0.25).toBeLessThan(w / 2);
      expect(l.menu.x - 0.46).toBeGreaterThan(-w / 2);
      expect(l.body.top).toBeLessThan(l.header.bottom);
    });
  });
});
