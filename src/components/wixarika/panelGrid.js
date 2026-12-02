/**
 * Cuadrícula para paneles 3D (equivalente a CSS grid con `fr`).
 *
 * Los paneles no son responsivos: tienen un tamaño fijo en metros. Para que nada se encime, cada
 * elemento se coloca en una celda calculada aquí en lugar de escribir coordenadas a mano.
 *
 * Una pista es un número (metros fijos) o un texto 'Nfr' (parte proporcional del espacio que sobra).
 */

function parseTrack(track) {
  if (typeof track === 'number') return { fixed: track, fr: 0 };
  const m = /^(\d*\.?\d+)fr$/.exec(String(track).trim());
  if (!m) throw new Error(`Pista de cuadrícula no válida: ${track}`);
  return { fixed: 0, fr: Number(m[1]) };
}

/**
 * Reparte `total` metros entre las pistas. Devuelve, para cada pista, su inicio y fin medidos
 * desde el borde inicial (0) hacia adentro, su tamaño y su centro.
 */
export function splitTracks(total, tracks, { gap = 0, padStart = 0, padEnd = 0 } = {}) {
  const parsed = tracks.map(parseTrack);
  const fixedSum = parsed.reduce((s, t) => s + t.fixed, 0);
  const frSum = parsed.reduce((s, t) => s + t.fr, 0);
  const free = total - padStart - padEnd - gap * Math.max(0, tracks.length - 1) - fixedSum;
  const frSize = frSum > 0 ? Math.max(0, free) / frSum : 0;
  let cursor = padStart;
  return parsed.map((t) => {
    const size = t.fixed + t.fr * frSize;
    const cell = { start: cursor, end: cursor + size, size, center: cursor + size / 2 };
    cursor += size + gap;
    return cell;
  });
}

/** Filas de arriba hacia abajo dentro de un alto centrado en 0: `top`, `bottom`, `y` (centro), `height`. */
export function gridRows(height, tracks, opts) {
  return splitTracks(height, tracks, opts).map((c) => ({
    top: height / 2 - c.start,
    bottom: height / 2 - c.end,
    y: height / 2 - c.center,
    height: c.size
  }));
}

/** Columnas de izquierda a derecha dentro de un ancho centrado en 0: `left`, `right`, `x` (centro), `width`. */
export function gridCols(width, tracks, opts) {
  return splitTracks(width, tracks, opts).map((c) => ({
    left: -width / 2 + c.start,
    right: -width / 2 + c.end,
    x: -width / 2 + c.center,
    width: c.size
  }));
}

/** Margen interior y alto de la barra superior de todos los paneles con botón Menú y X. */
export const PANEL_PAD = 0.10;
export const PANEL_HEADER_HEIGHT = 0.42;
export const PANEL_HEADER_GAP = 0.08;
export const MENU_BUTTON_SIZE = [0.92, 0.30];
export const CLOSE_BUTTON_SIZE = 0.42;

/**
 * Esqueleto común de un panel: barra superior (Menú | título | X) y cuerpo.
 * El botón Menú y la X comparten la misma fila, así que siempre quedan a la misma altura.
 */
export function panelLayout(width, height) {
  const [header, body] = gridRows(height, [PANEL_HEADER_HEIGHT, '1fr'], {
    gap: PANEL_HEADER_GAP,
    padStart: PANEL_PAD,
    padEnd: PANEL_PAD + 0.04
  });
  const [menuCol, titleCol, closeCol] = gridCols(width, [MENU_BUTTON_SIZE[0], '1fr', CLOSE_BUTTON_SIZE + 0.04], {
    gap: 0.16,
    padStart: PANEL_PAD + 0.04,
    padEnd: PANEL_PAD + 0.04
  });
  return {
    header,
    body,
    menu: { x: menuCol.x, y: header.y },
    close: { x: closeCol.x, y: header.y },
    title: { x: titleCol.x, y: header.y, width: titleCol.width },
    // Ancho para un título centrado en x = 0 sin tocar el botón Menú ni la X
    titleCenteredWidth: 2 * Math.min(-titleCol.left, titleCol.right),
    // Línea dorada bajo la barra superior
    dividerY: header.bottom - PANEL_HEADER_GAP / 2
  };
}
