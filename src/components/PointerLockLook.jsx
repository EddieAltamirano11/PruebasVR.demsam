import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { pointerHitsInteractiveObject } from '../utils/scenePicking.js';

/**
 * Configuración del control "tipo juego" de la Experiencia 2D con mouse.
 * - sensitivity: radianes de giro por píxel de movimiento del mouse.
 * - maxPitch: inclinación máxima arriba/abajo (para no voltear la vista).
 */
export const POINTER_LOOK = {
  sensitivity: 0.0011, // ~0.06° por píxel (la mitad del valor inicial, que se sentía demasiado sensible)
  maxPitch: THREE.MathUtils.degToRad(55), // igual que el límite de OrbitControls en 2D
  // Un solo evento mousemove > 250 px suele ser un pico falso de Pointer Lock en Chromium/Windows
  // cuando recentra el cursor interno; se descarta completo para evitar "latigazos" en la vista.
  spikeThreshold: 250,
  // Límite de desplazamiento por evento (~5° máx. por evento) para mantener el giro predecible.
  maxDelta: 80
};

/** true si el cursor está capturado por `element` (Pointer Lock activo). */
export function isPointerLockedTo(element) {
  return typeof document !== 'undefined' && Boolean(element) && document.pointerLockElement === element;
}

/**
 * Filtra picos anómalos de Pointer Lock y limita el salto por evento de mousemove.
 * Devuelve { x: 0, y: 0 } cuando el evento es un pico falso (cursor warp) o no numérico.
 */
export function sanitizeMouseDelta(movementX, movementY, cfg = POINTER_LOOK) {
  if (!Number.isFinite(movementX) || !Number.isFinite(movementY)) return { x: 0, y: 0 };
  if (Math.abs(movementX) > cfg.spikeThreshold || Math.abs(movementY) > cfg.spikeThreshold) {
    return { x: 0, y: 0 };
  }
  return {
    x: THREE.MathUtils.clamp(movementX, -cfg.maxDelta, cfg.maxDelta),
    y: THREE.MathUtils.clamp(movementY, -cfg.maxDelta, cfg.maxDelta)
  };
}

/**
 * Solicita Pointer Lock sin aceleración del sistema operativo (Windows Raw Input).
 * Si el navegador o SO no soporta `unadjustedMovement`, reintenta automáticamente
 * con `requestPointerLock()` estándar.
 */
export function requestPointerLockUnadjusted(el) {
  if (typeof el?.requestPointerLock !== 'function') return;
  const requestStandard = () => {
    try {
      const fallback = el.requestPointerLock();
      if (fallback && typeof fallback.catch === 'function') fallback.catch(() => {});
    } catch {
      // Sin Pointer Lock (iframe sin permiso, navegador antiguo): se mantiene el arrastre normal
    }
  };
  try {
    const result = el.requestPointerLock({ unadjustedMovement: true });
    if (result && typeof result.catch === 'function') {
      result.catch((err) => {
        if (err?.name === 'NotSupportedError') requestStandard();
      });
    }
  } catch {
    requestStandard();
  }
}

/**
 * Nueva dirección de la mirada tras mover el mouse (movementX/Y en píxeles).
 * Mover a la derecha gira a la derecha; mover hacia abajo inclina hacia abajo.
 * Devuelve un vector unitario nuevo (no modifica `dir`).
 */
export function rotateLookDirection(dir, movementX, movementY, cfg = POINTER_LOOK) {
  const d = dir.clone().normalize();
  let yaw = Math.atan2(d.x, d.z);
  let pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
  yaw -= movementX * cfg.sensitivity;
  pitch = THREE.MathUtils.clamp(pitch - movementY * cfg.sensitivity, -cfg.maxPitch, cfg.maxPitch);
  const cp = Math.cos(pitch);
  return new THREE.Vector3(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp);
}

/**
 * Experiencia 2D con mouse "como en un juego":
 * - Un clic directo sobre un objeto interactivo lo selecciona. Un clic en el fondo captura el cursor.
 * - Mover el mouse gira la vista en primera persona (la cámara no se desplaza).
 * - Los clics se disparan en el punto central (lo resuelve GazeReticle).
 * - Cualquier tecla (o Esc) libera el cursor para usar los botones de la barra superior.
 * La vista gira moviendo el objetivo de OrbitControls alrededor de la cámara, así que la
 * navegación a salas y el arrastre con el cursor libre siguen funcionando igual.
 */
export function PointerLockLook({ enabled, orbitRef, onUserLook, getInteractiveObjects }) {
  const { gl, camera } = useThree();
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const onUserLookRef = useRef(onUserLook);
  onUserLookRef.current = onUserLook;
  const armedRef = useRef(false);
  const justLockedRef = useRef(false);

  useEffect(() => {
    const el = gl.domElement;
    const dir = new THREE.Vector3();

    // "Armado": la vista solo sigue al mouse después de un clic en la escena. Cualquier tecla lo
    // desarma al instante (aunque el navegador tarde en soltar el cursor o no lo suelte), y
    // también al soltar el cursor por cualquier motivo. Volver a mirar requiere otro clic.
    const onPointerDown = (e) => {
      if (!enabledRef.current || e.pointerType !== 'mouse' || e.button !== 0) return;
      if (isPointerLockedTo(el)) {
        armedRef.current = true;
        return;
      }
      if (e.target !== el) return; // clics en botones o ventanas HTML no activan el control
      if (typeof el.requestPointerLock !== 'function') return;
      if (pointerHitsInteractiveObject(e, el, camera, getInteractiveObjects())) return;
      armedRef.current = true;
      // Este clic solo captura el cursor: no debe llegar a OrbitControls (empezaría un arrastre
      // cuyo "soltar" se bloquea con el cursor capturado; al liberarlo con una tecla, el arrastre
      // seguía activo y la vista se movía sin hacer clic) ni a los objetos de la escena.
      e.stopPropagation();
      requestPointerLockUnadjusted(el);
    };

    const onMouseMove = (e) => {
      const controls = orbitRef?.current;
      if (!enabledRef.current || !armedRef.current || !controls || !isPointerLockedTo(el)) return;
      if (!e.movementX && !e.movementY) return;
      if (justLockedRef.current) {
        justLockedRef.current = false;
        if (Math.abs(e.movementX) > 40 || Math.abs(e.movementY) > 40) return;
      }
      const { x: dx, y: dy } = sanitizeMouseDelta(e.movementX, e.movementY);
      if (!dx && !dy) return;
      onUserLookRef.current?.(dx, dy);
      dir.copy(controls.target).sub(camera.position);
      const dist = dir.length() || 1;
      const next = rotateLookDirection(dir, dx, dy);
      controls.target.copy(camera.position).addScaledVector(next, dist);
      controls.update();
    };

    // Cualquier tecla desactiva el control del mouse y libera el cursor (Esc lo hace el navegador)
    const onKeyDown = () => {
      if (!armedRef.current && !isPointerLockedTo(el)) return;
      armedRef.current = false;
      if (isPointerLockedTo(el)) document.exitPointerLock?.();
    };

    const onLockChange = () => {
      const locked = isPointerLockedTo(el);
      if (!locked) {
        armedRef.current = false;
        justLockedRef.current = false;
      } else {
        justLockedRef.current = true;
      }
    };

    // En fase de captura sobre window: llega aunque la retícula detenga la propagación del clic
    window.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('mousemove', onMouseMove);
    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerlockchange', onLockChange);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [gl, camera, orbitRef, getInteractiveObjects]);

  // Al entrar a VR (o desactivarse) se libera el cursor
  useEffect(() => {
    if (!enabled && isPointerLockedTo(gl.domElement)) document.exitPointerLock?.();
  }, [enabled, gl]);

  // Mientras el cursor está capturado, el arrastre de OrbitControls no aplica
  useEffect(() => {
    const el = gl.domElement;
    const onChange = () => {
      const controls = orbitRef?.current;
      if (controls) controls.enableRotate = !isPointerLockedTo(el);
    };
    document.addEventListener('pointerlockchange', onChange);
    return () => document.removeEventListener('pointerlockchange', onChange);
  }, [gl, orbitRef]);

  return null;
}

export default PointerLockLook;
