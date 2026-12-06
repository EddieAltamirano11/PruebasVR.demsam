import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from './VRText.jsx';
import * as THREE from 'three';
import { WixarikaVRButton } from './WixarikaVRButton.jsx';
import { LucideVRIcon } from './LucideVRIcon.jsx';

const PANEL_W = 4.1;
const PANEL_H = 2.65;
const DISTANCE = 2.85; // m frente al visitante (cabe completo dentro de las lentes con margen)
const REFOLLOW_ANGLE = THREE.MathUtils.degToRad(50); // si se aleja más, el panel vuelve al frente

/**
 * Tutorial VR mínimo: frases cortas, letra grande y video de demostración en bucle por cada paso.
 * Incluye que también se puede usar el botón del visor (Homido Grab / Cardboard).
 */
export const VR_TUTORIAL_STEPS = [
  'Mueve la cabeza para mirar.',
  'Mira una imagen 2 segundos para abrirla.',
  'O pulsa el botón del visor.'
];

/** Ícono de Lucide de cada paso (mismo orden que VR_TUTORIAL_STEPS): mirar, esperar, pulsar. */
export const VR_TUTORIAL_ICONS = ['eye', 'timer', 'hand-pointer'];

/** Videos cortos en bucle y silencio para cada paso de VR_TUTORIAL_STEPS. */
export const VR_TUTORIAL_VIDEOS = [
  { src: './videos/tutorial/vr-1-mover-cabeza.mp4', poster: './videos/tutorial/vr-1-mover-cabeza_poster.jpg' },
  { src: './videos/tutorial/vr-2-mirar-2s.mp4', poster: './videos/tutorial/vr-2-mirar-2s_poster.jpg' },
  { src: './videos/tutorial/vr-3-boton-visor.mp4', poster: './videos/tutorial/vr-3-boton-visor_poster.jpg' }
];

function TutorialVRVideoPlane({ src, poster, width = 0.96, height = 0.54, position = [0, 0, 0] }) {
  const videoElRef = useRef(null);
  const videoTexRef = useRef(null);
  const hasFrameRef = useRef(false);
  const [videoTexture, setVideoTexture] = useState(null);
  const [posterTexture, setPosterTexture] = useState(null);
  const [hasFrame, setHasFrame] = useState(false);

  // Cargar imagen poster para evitar pantalla negra mientras inicia el video
  useEffect(() => {
    if (!poster || typeof document === 'undefined') {
      setPosterTexture(null);
      return;
    }
    let mounted = true;
    let loaded = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      poster,
      (tex) => {
        if (!mounted) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        loaded = tex;
        setPosterTexture(tex);
      },
      undefined,
      () => {
        if (mounted) setPosterTexture(null);
      }
    );
    return () => {
      mounted = false;
      if (loaded) loaded.dispose();
    };
  }, [poster]);

  // Crear elemento <video> en silencio y bucle automático + VideoTexture
  useEffect(() => {
    if (!src || typeof document === 'undefined') return undefined;

    const el = document.createElement('video');
    el.src = src;
    el.loop = true;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    el.preload = 'auto';
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    videoElRef.current = el;

    let vTex = null;
    try {
      vTex = new THREE.VideoTexture(el);
      vTex.colorSpace = THREE.SRGBColorSpace;
      vTex.minFilter = THREE.LinearFilter;
      vTex.magFilter = THREE.LinearFilter;
      vTex.generateMipmaps = false;
      videoTexRef.current = vTex;
      setVideoTexture(vTex);
    } catch (_err) {
      videoTexRef.current = null;
    }

    const markReady = () => {
      if (el.readyState >= 2 && !hasFrameRef.current) {
        hasFrameRef.current = true;
        setHasFrame(true);
      }
    };

    const onStopMedia = () => {
      if (!el.paused) el.pause();
    };

    el.addEventListener('loadeddata', markReady);
    el.addEventListener('canplay', markReady);
    el.addEventListener('playing', markReady);
    window.addEventListener('wixarika:stop-media', onStopMedia);

    Promise.resolve(el.play?.()).catch(() => {});

    return () => {
      hasFrameRef.current = false;
      setHasFrame(false);
      el.removeEventListener('loadeddata', markReady);
      el.removeEventListener('canplay', markReady);
      el.removeEventListener('playing', markReady);
      window.removeEventListener('wixarika:stop-media', onStopMedia);
      try {
        el.pause();
        el.removeAttribute('src');
        el.load();
      } catch (_err) {
        // Ignorar al desmontar
      }
      if (vTex) vTex.dispose();
      videoTexRef.current = null;
      videoElRef.current = null;
    };
  }, [src]);

  useFrame(() => {
    const el = videoElRef.current;
    const tex = videoTexRef.current;
    if (hasFrameRef.current && tex && el && !el.paused && el.readyState >= 2) {
      tex.needsUpdate = true;
    }
  });

  const activeMap = hasFrame && videoTexture ? videoTexture : posterTexture;

  return (
    <group position={position}>
      {/* Marco dorado del video */}
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[width + 0.025, height + 0.025]} />
        <meshBasicMaterial color="#c69214" />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={activeMap || null}
          color={activeMap ? '#ffffff' : '#0b1a30'}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Tutorial inicial de la Experiencia VR (panel 3D frente al visitante).
 * Se coloca frente a la mirada al iniciar y, si el visitante gira mucho, vuelve suavemente
 * al frente para que siempre pueda leerse. Cada paso incluye un video corto en bucle.
 * Se cierra con el botón "Comenzar" (mirada o botón del visor).
 */
export function WixarikaVRTutorialPanel({ onClose, registerMesh, unregisterMesh, hoveredId }) {
  const { camera } = useThree();
  const groupRef = useRef();
  const bgRef = useRef();
  const placed = useRef(false);
  const elapsed = useRef(0);
  const goal = useRef(new THREE.Vector3());
  const camPos = useRef(new THREE.Vector3());
  const camDir = useRef(new THREE.Vector3());
  const toPanel = useRef(new THREE.Vector3());

  // El fondo bloquea la retícula para no seleccionar cuadros que queden detrás del panel
  useEffect(() => {
    const mesh = bgRef.current;
    if (mesh) {
      mesh.userData = { id: 'vr-tutorial-backdrop-blocker', isBlocker: true };
      registerMesh?.(mesh);
    }
    return () => {
      if (mesh) unregisterMesh?.(mesh);
    };
  }, [registerMesh, unregisterMesh]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    elapsed.current += delta;

    camera.updateWorldMatrix(true, false);
    camera.getWorldPosition(camPos.current);
    camera.getWorldDirection(camDir.current);
    camDir.current.y = 0;
    if (camDir.current.lengthSq() < 1e-4) return;
    camDir.current.normalize();

    const frontOfGaze = () =>
      goal.current.copy(camPos.current).addScaledVector(camDir.current, DISTANCE).setY(camPos.current.y);

    // Esperar un instante a que el giroscopio / WebXR entregue la orientación real
    if (!placed.current) {
      if (elapsed.current < 0.35) {
        group.visible = false;
        return;
      }
      frontOfGaze();
      group.position.copy(goal.current);
      group.visible = true;
      placed.current = true;
    } else {
      toPanel.current.copy(group.position).sub(camPos.current).setY(0).normalize();
      if (toPanel.current.angleTo(camDir.current) > REFOLLOW_ANGLE) frontOfGaze();
      group.position.lerp(goal.current, Math.min(1, delta * 3));
    }
    group.lookAt(camPos.current.x, group.position.y, camPos.current.z);
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Marco y fondo */}
      <mesh position={[0, 0, -0.003]}>
        <planeGeometry args={[PANEL_W + 0.06, PANEL_H + 0.06]} />
        <meshBasicMaterial color="#5c381e" />
      </mesh>
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[PANEL_W + 0.025, PANEL_H + 0.025]} />
        <meshBasicMaterial color="#c69214" />
      </mesh>
      <mesh ref={bgRef}>
        <planeGeometry args={[PANEL_W, PANEL_H]} />
        <meshBasicMaterial color="#faf6eb" />
      </mesh>

      {VR_TUTORIAL_STEPS.map((line, i) => {
        const media = VR_TUTORIAL_VIDEOS[i];
        return (
          <group key={line} position={[0, 0.72 - i * 0.66, 0.004]}>
            {/* Tarjeta cantera suave por paso */}
            <mesh position={[0, 0, -0.001]}>
              <planeGeometry args={[3.74, 0.60]} />
              <meshBasicMaterial color="#f3ebd6" />
            </mesh>
            <LucideVRIcon
              name={VR_TUTORIAL_ICONS[i] || 'eye'}
              size={0.18}
              color="#b45309"
              position={[-1.68, 0, 0.002]}
              strokeWidth={2.4}
            />
            <Text
              position={[-1.48, 0, 0.002]}
              fontSize={0.13}
              color="#1c1917"
              anchorX="left"
              anchorY="middle"
              maxWidth={2.05}
            >
              {line}
            </Text>
            {media && (
              <TutorialVRVideoPlane
                src={media.src}
                poster={media.poster}
                width={0.96}
                height={0.54}
                position={[1.22, 0, 0.003]}
              />
            )}
          </group>
        );
      })}

      <WixarikaVRButton
        id="btn-vr-tutorial-start"
        label="Comenzar"
        variant="cantera"
        width={1.35}
        height={0.30}
        position={[0, -1.09, 0.01]}
        onClick={onClose}
        registerMesh={registerMesh}
        unregisterMesh={unregisterMesh}
        hoveredId={hoveredId}
        showDiamonds={false}
      />
    </group>
  );
}

export default WixarikaVRTutorialPanel;
