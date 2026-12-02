import React, { useMemo } from 'react';
import * as THREE from 'three';

/** Azul de resaltado de lo seleccionado (botones de menús y objetos del museo). */
export const HOVER_BLUE = '#2563eb';

/**
 * Colores de TODO lo que se puede presionar en los paneles 3D: el mismo naranja del botón
 * "Menú principal" de la interfaz, con texto e íconos azul marino. Los paneles informativos
 * siguen en cantera clara, así los botones se distinguen de títulos y tarjetas de texto.
 */
export const BUTTON_COLORS = {
  bg: '#E5A00D',
  bgHover: '#f5b82e',
  border: '#9a5b05',
  text: '#0B1A30'
};

const shadowTextures = new Map();

/**
 * Textura de sombra difuminada (como `box-shadow` en CSS): un rectángulo redondeado negro
 * desenfocado con transparencia. Se genera una sola vez por proporción de botón.
 */
function getShadowTexture(aspect) {
  const key = Math.round(aspect * 10) / 10;
  if (shadowTextures.has(key)) return shadowTextures.get(key);
  if (typeof document === 'undefined') return null;
  const h = 128;
  const w = Math.min(1024, Math.max(64, Math.round(h * key)));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // Difuminado: rectángulos redondeados apilados, cada uno más adentro y con poca opacidad.
  // Al sumarse, el centro queda opaco y la orilla se desvanece (funciona en cualquier navegador).
  const fade = h * 0.32; // ancho de la zona que se desvanece (px)
  const steps = 48;
  ctx.fillStyle = 'rgba(0, 0, 0, ' + (1 / steps) * 1.6 + ')';
  for (let k = 0; k < steps; k++) {
    const inset = (fade * k) / steps;
    const rw = w - inset * 2;
    const rh = h - inset * 2;
    if (rw <= 0 || rh <= 0) break;
    const r = Math.min(fade - inset + 6, rh / 2, rw / 2);
    ctx.beginPath();
    ctx.moveTo(inset + r, inset);
    ctx.arcTo(inset + rw, inset, inset + rw, inset + rh, r);
    ctx.arcTo(inset + rw, inset + rh, inset, inset + rh, r);
    ctx.arcTo(inset, inset + rh, inset, inset, r);
    ctx.arcTo(inset, inset, inset + rw, inset, r);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  shadowTextures.set(key, tex);
  return tex;
}

/**
 * Sombra difuminada debajo de un botón 3D, como la sombra típica de los botones en una página web:
 * suave, sin bordes duros y un poco desplazada hacia abajo. No cambia los colores del botón.
 * - `offset`: cuánto baja la sombra (m).
 * - `spread`: cuánto se extiende el difuminado alrededor del botón (m).
 * - `z`: justo detrás del botón (su marco está entre -0.001 y -0.003) pero DELANTE del fondo del
 *   panel, que queda unos 5 mm más atrás: si la sombra quedara detrás del panel, el panel la taparía.
 */
export function ButtonShadow({ width, height, offset = 0.035, spread = 0.09, z = -0.0042, opacity = 0.38 }) {
  const w = width + spread * 2;
  const h = height + spread * 2;
  const texture = useMemo(() => getShadowTexture(w / h), [w, h]);
  if (!texture) return null;
  return (
    // Sin renderOrder forzado: three.js la ordena por distancia y se dibuja DESPUÉS del fondo del panel
    // (que es ligeramente transparente). Con renderOrder -1 el fondo se pintaba encima y la tapaba.
    <mesh position={[0, -offset, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} color="#000000" transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export default ButtonShadow;
