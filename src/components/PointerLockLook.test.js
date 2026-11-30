import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import {
  rotateLookDirection,
  sanitizeMouseDelta,
  requestPointerLockUnadjusted,
  POINTER_LOOK
} from './PointerLockLook.jsx';

const forward = () => new THREE.Vector3(0, 0, -1); // mirando al norte (-Z)

describe('Experiencia 2D · vista tipo juego con el mouse capturado', () => {
  it('sin movimiento la mirada no cambia', () => {
    const d = rotateLookDirection(forward(), 0, 0);
    expect(d.x).toBeCloseTo(0, 6);
    expect(d.y).toBeCloseTo(0, 6);
    expect(d.z).toBeCloseTo(-1, 6);
  });

  it('mover el mouse a la derecha gira a la derecha; hacia arriba mira hacia arriba', () => {
    expect(rotateLookDirection(forward(), 50, 0).x).toBeGreaterThan(0); // derecha = +X mirando a -Z
    expect(rotateLookDirection(forward(), -50, 0).x).toBeLessThan(0);
    expect(rotateLookDirection(forward(), 0, -50).y).toBeGreaterThan(0); // movementY < 0 = mouse arriba
    expect(rotateLookDirection(forward(), 0, 50).y).toBeLessThan(0);
  });

  it('la inclinación se limita para no voltear la vista', () => {
    const up = rotateLookDirection(forward(), 0, -100000);
    expect(Math.asin(up.y)).toBeCloseTo(POINTER_LOOK.maxPitch, 6);
    expect(up.length()).toBeCloseTo(1, 6);
  });

  it('filtra picos falsos de Pointer Lock y limita saltos por evento', () => {
    // Movimiento normal pasa sin cambios
    expect(sanitizeMouseDelta(25, -15)).toEqual({ x: 25, y: -15 });
    // Movimiento rápido válido pero mayor a maxDelta se limita suavemente
    expect(sanitizeMouseDelta(140, -120)).toEqual({
      x: POINTER_LOOK.maxDelta,
      y: -POINTER_LOOK.maxDelta
    });
    // Pico anómalo (cursor warp en Chromium/Windows) se descarta por completo
    expect(sanitizeMouseDelta(600, 5)).toEqual({ x: 0, y: 0 });
    expect(sanitizeMouseDelta(-10, -400)).toEqual({ x: 0, y: 0 });
    // Valores no numéricos se descartan
    expect(sanitizeMouseDelta(NaN, 10)).toEqual({ x: 0, y: 0 });
  });

  it('pide Pointer Lock sin aceleración y cae al modo estándar si no está soportado', async () => {
    const calls = [];
    const el = {
      requestPointerLock: vi.fn((opts) => {
        calls.push(opts);
        if (opts?.unadjustedMovement) {
          return Promise.reject(Object.assign(new Error('not supported'), { name: 'NotSupportedError' }));
        }
        return Promise.resolve();
      })
    };
    requestPointerLockUnadjusted(el);
    await Promise.resolve();
    await Promise.resolve();
    expect(calls).toEqual([{ unadjustedMovement: true }, undefined]);
  });

  it('no reintenta Pointer Lock ante SecurityError (ej. justo tras pulsar Esc)', async () => {
    const el = {
      requestPointerLock: vi.fn(() =>
        Promise.reject(Object.assign(new Error('denied'), { name: 'SecurityError' }))
      )
    };
    requestPointerLockUnadjusted(el);
    await Promise.resolve();
    await Promise.resolve();
    expect(el.requestPointerLock).toHaveBeenCalledTimes(1);
    expect(el.requestPointerLock).toHaveBeenCalledWith({ unadjustedMovement: true });
  });
});
