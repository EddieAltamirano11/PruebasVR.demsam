import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { WixarikaVRButton } from './WixarikaVRButton.jsx';
import { useMuseumModelUrl } from '../../services/museumModelLoader.js';

/**
 * Botones de pared "Referencias" y "Menú".
 *
 * El GLB solo trae dos anclas vacías (posición a la pared y orientación hacia el centro). Aquí se
 * dibuja encima el mismo WixarikaVRButton que usan todos los menús (naranja, sombra, borde azul al
 * apuntarlo), para que todos los botones del museo se vean iguales.
 */
export const WALL_BUTTONS = [
  { id: 'btn-wall-references', anchor: 'boton_bienvenida_acerca_de', label: 'Referencias', iconName: 'book-open', action: 'about' },
  { id: 'btn-wall-menu', anchor: 'boton_bienvenida_menu', label: 'Menú', iconName: 'menu', action: 'menu' }
];

// Proporción parecida a la de los botones de menú: letra de 0.24 m y espacio entre ícono y texto
const WALL_BUTTON_SIZE = [2.30, 0.50];
// Separación de la pared para que la sombra no se mezcle con el muro
const WALL_OFFSET = 0.04;

export function WixarikaWallButtons({ onOpenAbout, onOpenMenu, registerMesh, unregisterMesh, hoveredId, fuseProgress }) {
  const modelUrl = useMuseumModelUrl();
  const { scene } = useGLTF(modelUrl);

  const placements = useMemo(() => {
    scene.updateMatrixWorld(true);
    return WALL_BUTTONS.map((btn) => {
      const anchor = scene.getObjectByName(btn.anchor);
      if (!anchor) return null;
      const position = new THREE.Vector3();
      const quaternion = new THREE.Quaternion();
      anchor.getWorldPosition(position);
      anchor.getWorldQuaternion(quaternion);
      // El frente del ancla (+Z) mira al centro del museo
      position.add(new THREE.Vector3(0, 0, WALL_OFFSET).applyQuaternion(quaternion));
      return { ...btn, position: position.toArray(), quaternion: quaternion.toArray() };
    }).filter(Boolean);
  }, [scene]);

  return placements.map((btn) => (
    <group key={btn.id} position={btn.position} quaternion={btn.quaternion}>
      <WixarikaVRButton
        id={btn.id}
        label={btn.label}
        iconName={btn.iconName}
        // Mismo tamaño relativo de ícono que los botones de menú (0.14 m en botones de 0.30 m de alto)
        iconSize={WALL_BUTTON_SIZE[1] * 0.47}
        variant="cantera"
        width={WALL_BUTTON_SIZE[0]}
        height={WALL_BUTTON_SIZE[1]}
        onClick={btn.action === 'menu' ? onOpenMenu : onOpenAbout}
        registerMesh={registerMesh}
        unregisterMesh={unregisterMesh}
        hoveredId={hoveredId}
        fuseProgress={fuseProgress}
      />
    </group>
  ));
}

export default WixarikaWallButtons;
