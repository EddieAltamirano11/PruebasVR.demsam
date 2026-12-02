import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const _zee = new THREE.Vector3(0, 0, 1);
const _euler = new THREE.Euler();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)); // -PI/2 en eje X
const _fwd = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _parentEuler = new THREE.Euler();

/** Ángulo horizontal (yaw) de una dirección: 0 = mirando a +Z (Bienvenida). */
const yawOf = (v) => Math.atan2(v.x, v.z);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Orientación de la cámara a partir del sensor (sin aplicar todavía el ajuste de calibración). */
function deviceQuaternion(target, dev, alphaOffset, screenAngleDeg) {
  const alpha = dev.alpha ? THREE.MathUtils.degToRad(dev.alpha) + alphaOffset : alphaOffset;
  const beta = dev.beta ? THREE.MathUtils.degToRad(dev.beta) : 0;
  const gamma = dev.gamma ? THREE.MathUtils.degToRad(dev.gamma) : 0;
  const orient = THREE.MathUtils.degToRad(screenAngleDeg);
  _euler.set(beta, alpha, -gamma, 'YXZ');
  target.setFromEuler(_euler);
  target.multiply(_q1);
  target.multiply(_q0.setFromAxisAngle(_zee, -orient));
  return target;
}

export function VRDeviceOrientation({ onRecenterRef, carObj, followActive }) {
  const { camera } = useThree();
  const orientationData = useRef(null);
  const screenAngle = useRef(0);
  const alphaOffset = useRef(0);
  const hasCalibrated = useRef(false);

  // Funcion para recentrar la vista hacia el frente del escenario o del auto
  // La calibración se hace en el siguiente cuadro, midiendo hacia dónde mira REALMENTE la cámara
  // (incluido el giro del rig padre, que en VR está a 180°). Antes se fijaba 180° solo con el
  // sensor y, sumado al giro del rig, la vista arrancaba en Deidades en vez de Bienvenida.
  const pendingRecenter = useRef(false);
  const recenter = () => {
    pendingRecenter.current = true;
  };

  useEffect(() => {
    if (onRecenterRef) {
      onRecenterRef.current = recenter;
    }
  });

  useEffect(() => {
    const updateScreenAngle = () => {
      if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
        screenAngle.current = window.screen.orientation.angle;
      } else if (typeof window.orientation === 'number') {
        screenAngle.current = window.orientation;
      } else {
        screenAngle.current = 0;
      }
    };

    const handleOrientation = (event) => {
      // Verificar si hay datos validos del sensor
      if (event.beta !== null && event.gamma !== null) {
        orientationData.current = event;

        if (!hasCalibrated.current) {
          pendingRecenter.current = true;
          hasCalibrated.current = true;
        }
      }
    };

    updateScreenAngle();
    window.addEventListener('orientationchange', updateScreenAngle);
    window.addEventListener('resize', updateScreenAngle);
    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);

    return () => {
      window.removeEventListener('orientationchange', updateScreenAngle);
      window.removeEventListener('resize', updateScreenAngle);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      orientationData.current = null;
    };
  }, []);

  useFrame(() => {
    if (!orientationData.current) return;
    const dev = orientationData.current;

    if (pendingRecenter.current) {
      pendingRecenter.current = false;
      // Mirada actual sin ajuste, en coordenadas del mundo (sumando el giro del rig)
      deviceQuaternion(camera.quaternion, dev, 0, screenAngle.current);
      _fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
      let parentYaw = 0;
      if (camera.parent) {
        camera.parent.getWorldQuaternion(_parentQuat);
        parentYaw = _parentEuler.setFromQuaternion(_parentQuat, 'YXZ').y;
      }
      // Objetivo en el mundo: Bienvenida (+Z), o el frente del auto (+X) en el prototipo anterior
      const targetWorldYaw = followActive && carObj ? Math.PI / 2 : 0;
      alphaOffset.current = wrapAngle(targetWorldYaw - parentYaw - yawOf(_fwd));
    }

    deviceQuaternion(camera.quaternion, dev, alphaOffset.current, screenAngle.current);
  });

  return null;
}
