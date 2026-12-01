import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Orden de dibujo de los paneles: después de toda la sala (que usa renderOrder 0)
const PANEL_ORDER = 1000;

/**
 * Dibuja su contenido SIEMPRE encima de la sala 3D (menús, fichas, tutorial VR).
 * Las ventanas son planos grandes a 3–4 m del centro; en sus orillas pueden quedar detrás de
 * mesas o pedestales del museo, que las tapaban. Aquí, justo antes de dibujar el panel, se borra
 * el búfer de profundidad: el panel conserva su propio orden interno (capas en Z) pero nada de la
 * sala lo tapa. Funciona en 2D, en el modo visor (cada ojo) y en WebXR.
 *
 * three.js ordena por el renderOrder del Group más cercano a cada malla, así que se asigna a
 * todos los grupos internos (incluidos los que se crean después, como el texto de troika).
 */
export function DrawOnTop({ children }) {
  const contentRef = useRef();

  const depthClear = useMemo(() => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.001, 0.001),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false })
    );
    mesh.frustumCulled = false;
    mesh.onBeforeRender = (renderer) => renderer.clearDepth();
    return mesh;
  }, []);

  useFrame(() => {
    contentRef.current?.traverse((o) => {
      if (o.isGroup && o.renderOrder !== PANEL_ORDER) o.renderOrder = PANEL_ORDER;
    });
  });

  return (
    <>
      <group renderOrder={PANEL_ORDER - 1}>
        <primitive object={depthClear} />
      </group>
      <group ref={contentRef} renderOrder={PANEL_ORDER}>
        {children}
      </group>
    </>
  );
}

export default DrawOnTop;
