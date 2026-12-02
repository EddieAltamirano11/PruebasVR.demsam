import React from 'react';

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

/**
 * Sombra suave detrás de un botón 3D (abajo a la derecha) para que se perciba como un botón
 * que se puede presionar y no como un panel plano. No cambia los colores del botón.
 * Dos capas: una sombra marcada y un halo más grande y tenue que imita el difuminado.
 */
export function ButtonShadow({ width, height, offset = 0.045, z = -0.008, opacity = 0.45 }) {
  return (
    <group position={[offset, -offset * 1.25, z]}>
      <mesh renderOrder={-1}>
        <planeGeometry args={[width + 0.05, height + 0.05]} />
        <meshBasicMaterial color="#2b1d12" transparent opacity={opacity * 0.45} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.0005]} renderOrder={-1}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#2b1d12" transparent opacity={opacity} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Bisel de botón en relieve: borde claro arriba/izquierda (luz) y oscuro abajo/derecha (sombra),
 * sobre la cara del botón. Junto con ButtonShadow hace que se lea como un botón que se puede
 * presionar. `thickness` es el ancho del borde en metros.
 */
export function ButtonBevel({ width, height, thickness, z = 0.0015 }) {
  const t = thickness ?? Math.min(0.05, Math.max(0.018, Math.min(width, height) * 0.05));
  const light = { color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false };
  const dark = { color: '#5c381e', transparent: true, opacity: 0.38, depthWrite: false };
  return (
    <group position={[0, 0, z]}>
      {/* Luz: arriba e izquierda */}
      <mesh position={[0, height / 2 - t / 2, 0]}>
        <planeGeometry args={[width, t]} />
        <meshBasicMaterial {...light} />
      </mesh>
      <mesh position={[-width / 2 + t / 2, 0, 0]}>
        <planeGeometry args={[t, height]} />
        <meshBasicMaterial {...light} />
      </mesh>
      {/* Sombra: abajo y derecha */}
      <mesh position={[0, -height / 2 + t / 2, 0.0005]}>
        <planeGeometry args={[width, t]} />
        <meshBasicMaterial {...dark} />
      </mesh>
      <mesh position={[width / 2 - t / 2, 0, 0.0005]}>
        <planeGeometry args={[t, height]} />
        <meshBasicMaterial {...dark} />
      </mesh>
    </group>
  );
}

export default ButtonShadow;
