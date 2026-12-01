import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Text } from './VRText.jsx';
import { SoundFX } from '../../services/audioService.js';
import { TsikuriDiamond } from './TsikuriDiamond.jsx';
import { LucideVRIcon } from './LucideVRIcon.jsx';
import { BadgeCloseButton } from './BadgeCloseButton.jsx';

// Color ceremonial unificado para elementos del museo
const UNIFIED_ICON_COLOR = '#b45309';

// La ficha se alejó dos veces 15 % (3.28 m → 3.77 m → 4.34 m): se escala lo mismo para conservar
// su tamaño aparente, y la letra se agrandó encima de eso (se ve más grande que al inicio).
export const ARTWORK_MODAL_SCALE = 1.15 * 1.15;
export const ARTWORK_MODAL_FONTS = { titleMin: 0.22, titleMax: 0.32, subtitle: 0.17, description: 0.215 };
const MIN_PANEL_HEIGHT = 2.975;
const TOP_PAD = 0.42; // espacio sobre el título (deja lugar a la X)
const BOTTOM_PAD = 0.3;
const BOX_PAD = 0.13; // margen interno del recuadro de la descripción

/**
 * Subcomponente para renderizar la fotografía de la obra.
 * Prioriza la textura directa ya cargada en la escena 3D (artwork.texture);
 * si no está disponible, la carga desde la URL pública oficial.
 * Escala Y=-1 para orientar la imagen al derecho (en glTF las texturas tienen flipY=false).
 */
function ArtworkPhoto({ texture: directTexture, url, width = 1.88, height = 2.60 }) {
  const [loadedTexture, setLoadedTexture] = useState(null);

  useEffect(() => {
    if (directTexture) {
      setLoadedTexture(null);
      return;
    }
    if (!url) return;

    // Normalizar ruta para evitar problemas con rutas relativas
    const cleanUrl = url.startsWith('.') ? url.replace(/^\./, '') : url;
    const loader = new THREE.TextureLoader();
    let isMounted = true;

    loader.load(
      cleanUrl,
      (tex) => {
        if (!isMounted) return;
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = 8;
        setLoadedTexture(tex);
      },
      undefined,
      (err) => console.warn('Error cargando fotografía de cuadro:', err)
    );

    return () => {
      isMounted = false;
    };
  }, [directTexture, url]);

  const activeTex = directTexture || loadedTexture;

  return (
    <mesh position={[0, 0, 0.004]} scale={[1, -1, 1]}>
      <planeGeometry args={[width, height]} />
      {activeTex ? (
        <meshBasicMaterial
          map={activeTex}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      ) : (
        <meshBasicMaterial color="#e7dec8" side={THREE.DoubleSide} />
      )}
    </mesh>
  );
}


/**
 * WixarikaArtworkModal - Ventana Monumental para Cuadros de Deidades y Fiestas
 * Dimensiones exactas al menú principal: 6.40m × 3.50m.
 *
 * Estricta distribución en dos columnas:
 * - 1/3 Izquierda (~2.13m): Fotografía de la obra a gran escala con marco ceremonial
 *   y placa inferior con el alias sagrado de la deidad o fiesta.
 * - 2/3 Derecha (~4.27m):
 *   1. Encabezado con título monumental (nombre una sola vez) y subtítulo ceremonial.
 *   2. Recuadro de descripción amplio (arriba de las viñetas) con tipografía maximizada 1.6x para VR.
 *   3. Viñetas de atributos alineadas a la izquierda (debajo del recuadro) en letra grande.
 *   4. Cero texto de bibliografía/fuente para aprovechar todo el espacio vertical.
 * - Fondo sólido de cantera clara con marco de nogal y bisel de oro (side: DoubleSide).
 * - Paleta estricta de dos colores tipográficos: #1c1917 (Stone-900) y #78350f (Ámbar sagrado).
 */
export function WixarikaArtworkModal({
  artwork,
  position = [0, 2.25, 0],
  rotation = [0, 0, 0],
  onClose,
  registerMesh,
  unregisterMesh,
  hoveredId,
  fuseProgress = 0
}) {
  // Ancho fijo (7.04 m); la altura crece lo necesario para la descripción con letra grande
  const panelWidth = 7.04;
  const bgMeshRef = useRef();
  // Altura real (medida por troika) de título, subtítulo y descripción para apilar sin encimarse
  const [titleHeight, setTitleHeight] = useState(null);
  const [subtitleHeight, setSubtitleHeight] = useState(null);
  const [descHeight, setDescHeight] = useState(null);
  useEffect(() => {
    setTitleHeight(null);
    setSubtitleHeight(null);
    setDescHeight(null);
  }, [artwork?.id, artwork?.title]);

  // Registro del fondo del modal como bloqueador visual y de raycast
  useEffect(() => {
    const mesh = bgMeshRef.current;
    if (mesh) {
      mesh.userData = {
        id: 'artwork-modal-backdrop-blocker',
        isBlocker: true,
        onClick: () => {},
        onSelect: () => {}
      };
      if (registerMesh) registerMesh(mesh);
    }
    return () => {
      if (mesh && unregisterMesh) unregisterMesh(mesh);
    };
  }, [registerMesh, unregisterMesh]);

  if (!artwork) return null;

  // Distribución horizontal: 8% adicional para la imagen (izq) y 2% adicional para el texto (der)
  // Ancho original izq: 6.40/3 = 2.133m + 8% (0.512m) = 2.645m
  // Ancho original der: 6.40*2/3 = 4.267m + 2% (0.128m) = 4.395m
  const leftColWidth = (6.40 / 3) + (6.40 * 0.08); // 2.645m
  const rightColWidth = (6.40 * 2 / 3) + (6.40 * 0.02); // 4.395m

  const leftColX = -panelWidth / 2 + leftColWidth / 2; // -3.52 + 1.3225 = -2.1975m
  const dividerX = -panelWidth / 2 + leftColWidth; // -3.52 + 2.645 = -0.875m
  const rightColX = dividerX + rightColWidth / 2; // -0.875 + 2.1975 = +1.3225m

  // Encabezado: el título se reduce para caber en un renglón si es largo y todo se apila de
  // arriba hacia abajo según la altura medida de cada bloque (con estimaciones mientras se mide).
  const F = ARTWORK_MODAL_FONTS;
  const titleText = artwork.title || '';
  const titleMaxWidth = rightColWidth * 0.76;
  const titleFontSize = THREE.MathUtils.clamp(titleMaxWidth / (Math.max(titleText.length, 1) * 0.62), F.titleMin, F.titleMax);
  const descMaxWidth = rightColWidth * 0.86;
  const descText = artwork.description || '';
  const estDescLines = Math.max(1, Math.ceil(descText.length / (descMaxWidth / (F.description * 0.5))));
  const tH = titleHeight ?? titleFontSize * 1.1;
  const sH = subtitleHeight ?? F.subtitle * 1.25;
  const dH = descHeight ?? estDescLines * F.description * 1.4;
  const boxHeight = dH + BOX_PAD * 2;
  const contentHeight = TOP_PAD + tH + 0.07 + sH + 0.07 + 0.11 + boxHeight + BOTTOM_PAD;
  const panelHeight = Math.max(MIN_PANEL_HEIGHT, contentHeight);

  const titleTop = panelHeight / 2 - TOP_PAD;
  const subtitleTop = titleTop - tH - 0.07;
  const dividerY = subtitleTop - sH - 0.07;
  const boxTop = dividerY - 0.11;
  const boxCenterY = boxTop - boxHeight / 2;
  const measure = (setter) => (troika) => {
    const b = troika?.textRenderInfo?.blockBounds;
    if (b) setter(b[3] - b[1]);
  };

  return (
    <group position={position} rotation={rotation} scale={ARTWORK_MODAL_SCALE}>
      {/* 1. Marco exterior ceremonial de madera de nogal */}
      <mesh position={[0, 0, -0.004]}>
        <planeGeometry args={[panelWidth + 0.08, panelHeight + 0.08]} />
        <meshBasicMaterial color="#5c381e" side={THREE.DoubleSide} />
      </mesh>

      {/* 2. Bisel perimetral de oro bruñido */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[panelWidth + 0.03, panelHeight + 0.03]} />
        <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
      </mesh>

      {/* 3. Superficie principal sólida e impermeable de Cantera Clara (actúa como bloqueador de raycast) */}
      <mesh ref={bgMeshRef} position={[0, 0, 0]}>
        <planeGeometry args={[panelWidth, panelHeight]} />
        <meshBasicMaterial color="#faf6eb" side={THREE.DoubleSide} />
      </mesh>

      {/* 4. Rombos protectores Tsikuri en las 4 esquinas del panel */}
      <group position={[0, 0, 0.004]}>
        <TsikuriDiamond
          size={0.110}
          position={[-panelWidth / 2 + 0.110, panelHeight / 2 - 0.110, 0]}
          colors={['#c69214', UNIFIED_ICON_COLOR, '#ffffff']}
        />
        <TsikuriDiamond
          size={0.110}
          position={[panelWidth / 2 - 0.110, panelHeight / 2 - 0.110, 0]}
          colors={['#c69214', UNIFIED_ICON_COLOR, '#ffffff']}
        />
        <TsikuriDiamond
          size={0.110}
          position={[-panelWidth / 2 + 0.110, -panelHeight / 2 + 0.110, 0]}
          colors={['#c69214', UNIFIED_ICON_COLOR, '#ffffff']}
        />
        <TsikuriDiamond
          size={0.110}
          position={[panelWidth / 2 - 0.110, -panelHeight / 2 + 0.110, 0]}
          colors={['#c69214', UNIFIED_ICON_COLOR, '#ffffff']}
        />
      </group>

      {/* Línea divisoria vertical ceremonial de oro entre columnas */}
      <mesh position={[dividerX, 0, 0.002]}>
        <planeGeometry args={[0.008, panelHeight * 0.90]} />
        <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
      </mesh>

      {/* ===================================================================== */}
      {/* COLUMNA IZQUIERDA: FOTOGRAFÍA DE LA OBRA MAXIMIZADA                   */}
      {/* ===================================================================== */}
      <group position={[leftColX, 0, 0.005]}>
        {/* Marco de nogal para la foto */}
        <mesh position={[0, 0, 0.001]}>
          <planeGeometry args={[2.46, 2.46]} />
          <meshBasicMaterial color="#5c381e" side={THREE.DoubleSide} />
        </mesh>
        {/* Marco dorado para la foto */}
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[2.42, 2.42]} />
          <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
        </mesh>

        {/* Fotografía de la obra con textura oficial del cuadro (orientada al derecho) */}
        <group position={[0, 0, 0]}>
          <ArtworkPhoto
            texture={artwork.texture}
            url={artwork.image}
            width={2.38}
            height={2.38}
          />
        </group>
      </group>

      {/* ===================================================================== */}
      {/* COLUMNA DERECHA: INFORMACIÓN, SUBTÍTULO ALIAS Y DESCRIPCIÓN CONCISA   */}
      {/* ===================================================================== */}
      <group position={[rightColX, 0, 0.005]}>
        {/* Botón Badge de Cierre con cruz 'x' en la esquina superior derecha */}
        <BadgeCloseButton
          id="btn-close-artwork-modal"
          size={0.42}
          position={[rightColWidth / 2 - 0.27, panelHeight / 2 - 0.32, 0.01]}
          onClick={onClose}
          registerMesh={registerMesh}
          unregisterMesh={unregisterMesh}
          hoveredId={hoveredId}
          fuseProgress={fuseProgress}
        />

        {/* 1. Encabezado Superior: Título y Subtítulo con el Alias (ej. "HERMANO MAYOR VENADO AZUL") */}
        <group position={[0, 0, 0]}>
          <Text
            position={[0, titleTop, 0]}
            fontSize={titleFontSize}
            color="#1c1917"
            anchorX="center"
            anchorY="top"
            maxWidth={titleMaxWidth}
            textAlign="center"
            lineHeight={1.1}
            onSync={measure(setTitleHeight)}
          >
            {titleText}
          </Text>

          {/* Subtítulo: Texto del alias que antes iba debajo de la foto */}
          <Text
            position={[0, subtitleTop, 0]}
            fontSize={F.subtitle}
            color="#78350f"
            anchorX="center"
            anchorY="top"
            maxWidth={rightColWidth * 0.90}
            textAlign="center"
            letterSpacing={0.03}
            lineHeight={1.25}
            onSync={measure(setSubtitleHeight)}
          >
            {(artwork.alias || artwork.category || 'PATRIMONIO CULTURAL').toUpperCase()}
          </Text>

          {/* Línea divisoria dorada ceremonial debajo del subtítulo */}
          <mesh position={[0, dividerY, 0]}>
            <planeGeometry args={[rightColWidth * 0.94, 0.008]} />
            <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* 2. Recuadro de Descripción: crece con el texto (letra grande) */}
        <group position={[0, boxCenterY, 0]}>
          <mesh position={[0, 0, -0.001]}>
            <planeGeometry args={[rightColWidth * 0.94, boxHeight]} />
            <meshBasicMaterial color="#f4ebd8" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[rightColWidth * 0.94 + 0.03, boxHeight + 0.03]} />
            <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
          </mesh>

          <Text
            position={[-rightColWidth * 0.43, boxHeight / 2 - BOX_PAD, 0.002]}
            fontSize={F.description}
            color="#1c1917"
            anchorX="left"
            anchorY="top"
            maxWidth={descMaxWidth}
            textAlign="left"
            lineHeight={1.40}
            onSync={measure(setDescHeight)}
          >
            {descText}
          </Text>
        </group>
      </group>
    </group>
  );
}

export default WixarikaArtworkModal;
