import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Text } from './VRText.jsx';
import { ButtonShadow, HOVER_BLUE, BUTTON_COLORS } from './ButtonShadow.jsx';
import { SoundFX } from '../../services/audioService.js';
import { LucideVRIcon } from './LucideVRIcon.jsx';
import { WixarikaVRButton } from './WixarikaVRButton.jsx';
import { BadgeCloseButton } from './BadgeCloseButton.jsx';
import { panelLayout, gridRows, gridCols, CLOSE_BUTTON_SIZE, MENU_BUTTON_SIZE } from './panelGrid.js';
import { WixarikaVRVideoPlayer } from './WixarikaVRVideoPlayer.jsx';
import { DEFAULT_WIXARIKA_VIDEOS } from './WixarikaVRVideoPanel.jsx';
import * as THREE from 'three';
import { DEFAULT_WIXARIKA_BOOKS } from './WixarikaVRBookPanel.jsx';
import { fetchRecommendedBooks } from '../../services/bookService.js';
import { DEVELOPERS } from './developersData.js';
import { SOURCES, REFERENCES_BY_CATEGORY, linkDomain } from './referencesData.js';
import { openExternalLink } from '../../utils/externalLink.js';
import { TUTORIAL_2D_MOUSE_STEPS } from '../Tutorial2D.jsx';
import { VR_TUTORIAL_STEPS } from './WixarikaVRTutorialPanel.jsx';

/**
 * Subcomponente para renderizar la portada del libro con textura segura.
 * Similar a ArtworkPhoto de WixarikaArtworkModal.
 */
export function DashboardBookCover({ url, title = '', width = 1.88, height = 2.60 }) {
  const [loadedTexture, setLoadedTexture] = useState(null);
  // true si el libro no tiene portada o la imagen no se pudo cargar (enlace roto, sin internet)
  const [failed, setFailed] = useState(!url);

  useEffect(() => {
    setLoadedTexture(null);
    if (!url) {
      setFailed(true);
      return undefined;
    }
    setFailed(false);

    const cleanUrl = url.startsWith('.') ? url.replace(/^\./, '') : url;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    let isMounted = true;
    let tex = null;

    loader.load(
      cleanUrl,
      (t) => {
        if (!isMounted) {
          t.dispose();
          return;
        }
        tex = t;
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = 8;
        setLoadedTexture(t);
      },
      undefined,
      () => {
        // Sin aviso técnico: se muestra la portada genérica
        if (isMounted) setFailed(true);
      }
    );

    return () => {
      isMounted = false;
      tex?.dispose();
    };
  }, [url]);

  if (loadedTexture) {
    return (
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={loadedTexture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    );
  }

  // Portada genérica (sin portada o imagen que no cargó): ícono de libro y título
  return (
    <group position={[0, 0, 0.004]}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#f4ebd8" side={THREE.DoubleSide} />
      </mesh>
      {failed && (
        <>
          <LucideVRIcon
            name="book-open"
            size={width * 0.34}
            color={UNIFIED_ICON_COLOR}
            position={[0, height * 0.18, 0.002]}
            strokeWidth={2.2}
          />
          <Text
            position={[0, -height * 0.12, 0.003]}
            fontSize={Math.min(0.15, width * 0.08)}
            color="#1c1917"
            anchorX="center"
            anchorY="top"
            maxWidth={width * 0.84}
            textAlign="center"
            lineHeight={1.2}
          >
            {title}
          </Text>
        </>
      )}
    </group>
  );
}

/**
 * Subcomponente para renderizar la fotografía de referencia en la tarjeta de dos columnas.
 */
function ReferenceCardImage({ url, width = 2.40, height = 1.28, frameColor = '#c69214' }) {
  const [loadedTexture, setLoadedTexture] = useState(null);

  useEffect(() => {
    if (!url) {
      setLoadedTexture(null);
      return undefined;
    }

    const cleanUrl = url.startsWith('.') ? url.replace(/^\./, '') : url;
    const loader = new THREE.TextureLoader();
    let isMounted = true;
    let current = null;

    loader.load(
      cleanUrl,
      (tex) => {
        if (!isMounted) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        current = tex;
        setLoadedTexture(tex);
      },
      undefined,
      (err) => console.warn('Error cargando imagen de referencia:', err)
    );

    return () => {
      isMounted = false;
      current?.dispose();
    };
  }, [url]);

  // Ajuste "contain": respeta la proporción real de la imagen dentro del área disponible
  const imgW = loadedTexture?.image?.width;
  const imgH = loadedTexture?.image?.height;
  let fitW = width;
  let fitH = height;
  if (imgW && imgH) {
    const aspect = imgW / imgH;
    if (width / height > aspect) {
      fitW = height * aspect;
    } else {
      fitH = width / aspect;
    }
  }

  return (
    <group>
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[fitW + 0.024, fitH + 0.024]} />
        <meshBasicMaterial color={frameColor} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.003]}>
        <planeGeometry args={[fitW, fitH]} />
        {loadedTexture ? (
          <meshBasicMaterial map={loadedTexture} toneMapped={false} side={THREE.DoubleSide} />
        ) : (
          <meshBasicMaterial color="#e7dec8" side={THREE.DoubleSide} />
        )}
      </mesh>
    </group>
  );
}

/**
 * Catálogo oficial de Referencias Etnográficas y Bibliográficas
 * Mismas imágenes que los cuadros para Deidades y Fiestas;
 * links genéricos e iconos para Gastronomía según especificación.
 */
/**
 * Referencias de cada categoría, generadas desde las fuentes verificadas (referencesData.js):
 * título = cita (autor y año), referencia = APA 7, enlace = botón "Ver fuente", imagen = portada
 * del documento o miniatura del video.
 */
export const WIXARIKA_REFERENCES = Object.fromEntries(
  Object.entries(REFERENCES_BY_CATEGORY).map(([category, ids]) => [
    category,
    ids
      .filter((id) => SOURCES[id])
      .map((id) => ({
        id: `ref-${id}`,
        sourceId: id,
        title: SOURCES[id].cita,
        reference: SOURCES[id].apa,
        link: SOURCES[id].url,
        image: SOURCES[id].cover || null
      }))
  ])
);

/** Extrae el ID de un enlace de YouTube (watch?v=, youtu.be/, shorts/, embed/). */
export const getYouTubeId = (link) => {
  if (!link) return null;
  const match = String(link).match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

/** Imagen de una referencia: la propia o, para videos de YouTube, su miniatura oficial (CORS habilitado). */
export const getReferenceImage = (item) => {
  if (item?.image) return item.image;
  const ytId = getYouTubeId(item?.link);
  return ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;
};

// Manual de uso: resumen para pantallas táctiles (los pasos de mouse y VR vienen de los tutoriales)
export const MANUAL_TOUCH_LINE = 'En celular: desliza el dedo para mirar y toca una imagen para abrirla.';

// Color unificado ceremonial para TODOS los iconos del menú principal
const UNIFIED_ICON_COLOR = '#b45309';

/**
 * Convierte una URL larga en una etiqueta corta y legible (solo dominio),
 * evitando que enlaces sin espacios desborden la card y se encimen con la vecina.
 */
export const formatReferenceLink = (link) => {
  if (!link) return '';
  try {
    const host = new URL(link).hostname.replace(/^www\./, '');
    return host === 'youtu.be' ? 'youtube.com' : host;
  } catch {
    return link;
  }
};

/**
 * Bloque de texto apilado (título → referencia → enlace) para las cards de referencias.
 * Mide la altura real de cada bloque (troika onSync) y coloca el siguiente justo debajo,
 * de modo que títulos de 2 líneas o referencias largas nunca se enciman entre sí.
 */
/**
 * Texto que reduce su tamaño poco a poco (hasta minScale) si no cabe en maxHeight.
 * onHeight informa la altura final medida para acomodar elementos debajo.
 */
function AutoFitText({ children, fontSize, maxHeight, minScale = 0.7, onHeight, ...textProps }) {
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    setScale(1);
  }, [children]);

  useEffect(() => {
    if (height > maxHeight && scale > minScale) {
      setScale((s) => Math.max(minScale, s * 0.94));
    }
  }, [height, maxHeight, scale, minScale]);

  return (
    <Text
      {...textProps}
      fontSize={fontSize * scale}
      overflowWrap="break-word"
      onSync={(mesh) => {
        const b = mesh?.textRenderInfo?.blockBounds;
        if (!b) return;
        const h = b[3] - b[1];
        setHeight((prev) => (Math.abs(prev - h) > 0.001 ? h : prev));
        onHeight?.(h);
      }}
    >
      {children}
    </Text>
  );
}

/**
 * Cuerpo de una tarjeta de referencia (zona entre el borde superior y el botón "Ver fuente").
 * Primero mide el texto con la letra normal; si no cabe, reduce la portada (hasta REF_IMAGE_MIN) y
 * solo si ni así cabe, ReferenceCardText reduce la letra.
 */
const REF_BASE_TITLE = 0.150;
const REF_BASE_REFERENCE = 0.118;
const REF_TEXT_GAP = 0.05;
const REF_IMAGE_TOP = 1.09;
const REF_IMAGE_MAX = 0.86;
const REF_IMAGE_MIN = 0.5;
const REF_TEXT_BOTTOM = -0.74; // 5 cm sobre el borde superior del botón "Ver fuente" (centro -0.94, alto 0.30)
const REF_DIVIDER_GAP = 0.045; // separación imagen | línea dorada | texto

function ReferenceCardBody({ item, imageUrl, fallbackIcon }) {
  const [natural, setNatural] = useState(null); // { title, reference } a tamaño normal
  const measureNatural = (key) => (mesh) => {
    const b = mesh?.textRenderInfo?.blockBounds;
    if (!b) return;
    const h = b[3] - b[1];
    setNatural((prev) => (prev && Math.abs((prev[key] ?? 0) - h) <= 0.001 ? prev : { ...(prev || {}), [key]: h }));
  };
  const naturalReady = natural && natural.title != null && natural.reference != null;
  const naturalHeight = naturalReady ? natural.title + REF_TEXT_GAP + natural.reference : 0;

  // Espacio total para portada + línea + texto; la portada cede espacio hasta su mínimo
  const totalSpace = REF_IMAGE_TOP - REF_TEXT_BOTTOM - 2 * REF_DIVIDER_GAP;
  const imageH = naturalReady
    ? Math.max(REF_IMAGE_MIN, Math.min(REF_IMAGE_MAX, totalSpace - naturalHeight - 0.02))
    : REF_IMAGE_MAX;
  const imageY = REF_IMAGE_TOP - imageH / 2;
  const dividerY = REF_IMAGE_TOP - imageH - REF_DIVIDER_GAP;
  const textTop = dividerY - REF_DIVIDER_GAP;

  return (
    <group>
      {/* Medición invisible del texto con la letra normal */}
      {!naturalReady && (
        <group visible={false}>
          <Text fontSize={REF_BASE_TITLE} lineHeight={1.12} maxWidth={2.40} overflowWrap="break-word" textAlign="center" onSync={measureNatural('title')}>
            {item.title}
          </Text>
          <Text fontSize={REF_BASE_REFERENCE} lineHeight={1.24} maxWidth={2.40} overflowWrap="break-word" textAlign="center" onSync={measureNatural('reference')}>
            {item.reference}
          </Text>
        </group>
      )}

      <group position={[0, imageY, 0.002]}>
        {imageUrl ? (
          <ReferenceCardImage url={imageUrl} width={2.40} height={imageH} />
        ) : (
                      <group position={[0, 0, 0]}>
                        <mesh position={[0, 0, 0]}>
                          <planeGeometry args={[2.40, 1.00]} />
                          <meshBasicMaterial color="#f0e6d2" side={THREE.DoubleSide} />
                        </mesh>
                        <LucideVRIcon
                          name={fallbackIcon}
                          size={0.34}
                          color={UNIFIED_ICON_COLOR}
                          position={[0, 0.12, 0.002]}
                          strokeWidth={2.4}
                        />
                        <Text
                          position={[0, -0.25, 0.002]}
                          fontSize={0.095}
                          color="#78350f"
                          anchorX="center"
                          anchorY="middle"
                          letterSpacing={0.02}
                        >
                          [Fotografía en proceso de catalogación]
                        </Text>
                      </group>
        )}
      </group>

      <mesh position={[0, dividerY, 0.003]}>
        <planeGeometry args={[2.42, 0.004]} />
        <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
      </mesh>

      {naturalReady && (
        <ReferenceCardText
          key={`${item.id}-${imageH.toFixed(3)}`}
          title={item.title}
          reference={item.reference}
          link={item.link}
          top={textTop}
          width={2.40}
          maxHeight={textTop - REF_TEXT_BOTTOM}
        />
      )}
    </group>
  );
}

function ReferenceCardText({ title, reference, link, top = 0, width = 2.36, maxHeight = 1.10, showLinkText = false }) {
  const GAP = REF_TEXT_GAP;
  // Tamaños base equiparables al resto de menús (títulos de cards 0.14–0.15)
  const BASE_TITLE = REF_BASE_TITLE;
  const BASE_REFERENCE = REF_BASE_REFERENCE;
  const BASE_LINK = 0.104;
  const MIN_SCALE = 0.62;

  const [heights, setHeights] = useState({ title: 0.18, reference: 0.45, link: 0.12 });
  const [scale, setScale] = useState(1);
  // Escala con la que se midió cada texto: solo se vuelve a reducir cuando el título y la referencia
  // ya se midieron con la escala actual (antes se seguía reduciendo con medidas viejas y la letra
  // terminaba en el mínimo aunque sobrara espacio).
  const [measuredAt, setMeasuredAt] = useState({ title: null, reference: null });

  const measure = (key) => (mesh) => {
    const bounds = mesh?.textRenderInfo?.blockBounds;
    if (!bounds) return;
    const h = bounds[3] - bounds[1];
    setHeights((prev) => (Math.abs(prev[key] - h) > 0.001 ? { ...prev, [key]: h } : prev));
    if (key === 'title' || key === 'reference') {
      setMeasuredAt((prev) => (prev[key] === scale ? prev : { ...prev, [key]: scale }));
    }
  };

  // Si el bloque completo no cabe en la card, reducir la escala poco a poco hasta que quepa
  const totalHeight = heights.title + GAP + heights.reference + (link && showLinkText ? GAP + heights.link : 0);
  const measuredCurrent = measuredAt.title === scale && measuredAt.reference === scale;
  useEffect(() => {
    if (measuredCurrent && totalHeight > maxHeight && scale > MIN_SCALE) {
      setScale((s) => Math.max(MIN_SCALE, s * 0.96));
    }
  }, [measuredCurrent, totalHeight, maxHeight, scale]);

  const referenceY = top - heights.title - GAP;
  const linkY = referenceY - heights.reference - GAP;

  return (
    <group>
      <Text
        position={[0, top, 0.004]}
        fontSize={BASE_TITLE * Math.max(scale, 0.8)}
        lineHeight={1.12}
        color="#1c1917"
        anchorX="center"
        anchorY="top"
        maxWidth={width}
        overflowWrap="break-word"
        textAlign="center"
        onSync={measure('title')}
      >
        {title}
      </Text>

      <Text
        position={[0, referenceY, 0.004]}
        fontSize={BASE_REFERENCE * scale}
        lineHeight={1.24}
        color="#44403c"
        anchorX="center"
        anchorY="top"
        maxWidth={width}
        overflowWrap="break-word"
        textAlign="center"
        onSync={measure('reference')}
      >
        {reference}
      </Text>

      {link && showLinkText && (
        <Text
          position={[0, linkY, 0.004]}
          fontSize={BASE_LINK * Math.max(scale, 0.8)}
          color="#b45309"
          anchorX="center"
          anchorY="top"
          maxWidth={width}
          overflowWrap="break-word"
          textAlign="center"
          onSync={measure('link')}
        >
          {`Fuente: ${formatReferenceLink(link)}`}
        </Text>
      )}
    </group>
  );
}

// Estaciones culturales oficiales para navegación integrada dentro del menú principal
export const DEFAULT_CULTURAL_STATIONS = [
  {
    id: 'deidades',
    name: 'Pabellón de Deidades',
    subtitle: 'Cosmovisión y Panteón Sagrado',
    iconName: 'sun',
    bullets: [
      '• Tatewari: Abuelo Fuego Sagrado y Testigo Ancestral',
      '• Tayau: Padre Sol y Fuerza Creadora del Universo',
      '• Kauyumari: Venado Azul y Guía Espiritual del Mara\'akame'
    ],
    description: '• Tatewari: Abuelo Fuego Sagrado\n• Tayau: Padre Sol y Fuerza Creadora\n• Kauyumari: Venado Azul y Guía Espiritual'
  },
  {
    id: 'gastronomia',
    name: 'Pabellón Gastronómico',
    subtitle: 'Alimentos Tradicionales de Nayarit',
    iconName: 'utensils',
    bullets: [
      '• Maíz Criollo Sagrado y Tortillas Ceremoniales de Comal',
      '• Caldo de Toro Sagrado y Tamales Totomoxtle de la Sierra',
      '• Tejuino Ritual Fermentado y Perruri de Semillas Tostadas'
    ],
    description: '• Maíz Criollo Sagrado y Tortillas de Comal\n• Caldo de Toro Ceremonial y Tamales Totomoxtle\n• Tejuino Ritual y Perruri de Semillas'
  },
  {
    id: 'fiestas',
    name: 'Pabellón de Fiestas y Ritos',
    subtitle: 'Ceremonias de la Sierra',
    iconName: 'sparkles',
    bullets: [
      '• Fiesta del Tambor: Protección y Consagración de la Niñez',
      '• Tatei Neixa: Danza de Bendición de los Primeros Frutos',
      '• Hikuri Neixa: Danza Sagrada del Peyote en el Kalihuey'
    ],
    description: '• Fiesta del Tambor: Protección de la Niñez\n• Tatei Neixa: Bendición de Primeros Frutos\n• Hikuri Neixa: Danza Sagrada del Peyote'
  }
];

/**
 * Botón interactivo para el Dashboard con fondo claro de cantera,
 * icono vectorial Lucide unificado y soporte completo para Gaze Fuse (1.2s) y clics.
 * Dimensiones ampliadas horizontal y verticalmente con tipografía maximizada para VR.
 */
/**
 * Tarjeta informativa de un integrante del equipo (nombre, correo y teléfono).
 * No es interactiva: solo muestra datos. Los campos vacíos se muestran como "Por definir".
 */
// Mismo tamaño para todos los nombres, el mayor con el que el nombre más largo cabe en un renglón
const DEVELOPER_CARD_WIDTH = 2.90;
const DEVELOPER_NAME_SIZE = Math.min(
  0.15,
  Math.max(0.105, (DEVELOPER_CARD_WIDTH - 0.74) / (Math.max(...DEVELOPERS.map((d) => (d.name || '').length), 12) * 0.5))
);

function DeveloperCard({ developer, index, position = [0, 0, 0], width = DEVELOPER_CARD_WIDTH, height = 1.10 }) {
  const pending = 'Por definir';
  const name = developer?.name || `Integrante ${index + 1}`;
  const rows = [
    { icon: 'mail', text: developer?.email || pending },
    { icon: 'github', text: developer?.github ? `github.com/${developer.github}` : pending }
  ];
  const left = -width / 2 + 0.62;
  const nameMaxWidth = width - 0.74;

  return (
    <group position={position}>
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[width + 0.03, height + 0.03]} />
        <meshBasicMaterial color="#d4af37" />
      </mesh>
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#fbf7ee" />
      </mesh>

      <LucideVRIcon
        name="user"
        size={0.40}
        color={UNIFIED_ICON_COLOR}
        position={[-width / 2 + 0.32, 0.02, 0.003]}
        strokeWidth={2.4}
      />

      <Text
        position={[left, 0.30, 0.004]}
        fontSize={DEVELOPER_NAME_SIZE}
        color="#1c1917"
        anchorX="left"
        anchorY="middle"
        maxWidth={nameMaxWidth}
      >
        {name}
      </Text>

      {rows.map((row, i) => (
        <group key={row.icon} position={[left, -0.04 - i * 0.30, 0.004]}>
          <LucideVRIcon name={row.icon} size={0.14} color={UNIFIED_ICON_COLOR} position={[0.07, 0, 0]} strokeWidth={2.4} />
          <Text
            position={[0.22, 0, 0]}
            fontSize={0.118}
            color={row.text === pending ? '#a8a29e' : '#44403c'}
            anchorX="left"
            anchorY="middle"
            maxWidth={width - 0.98}
          >
            {row.text}
          </Text>
        </group>
      ))}
    </group>
  );
}

function DashboardTile({
  id,
  title,
  iconName,
  accentColor = UNIFIED_ICON_COLOR,
  width = 1.80,
  height = 0.88,
  iconSize = 0.26,
  titleSize = 0.125,
  position = [0, 0, 0],
  onClick,
  registerMesh,
  unregisterMesh,
  hoveredId,
  fuseProgress = 0
}) {
  const meshRef = useRef();
  const isHovered = hoveredId === id;

  useEffect(() => {
    const mesh = meshRef.current;
    if (mesh) {
      mesh.userData = { id, onClick, onSelect: onClick };
      if (registerMesh) registerMesh(mesh);
    }
    return () => {
      if (mesh && unregisterMesh) unregisterMesh(mesh);
    };
  }, [id, onClick, registerMesh, unregisterMesh]);

  const handleClick = (e) => {
    e.stopPropagation?.();
    try {
      SoundFX.playClick();
    } catch (_err) {
      // Audio playback best-effort
    }
    if (onClick) onClick();
  };

  const handlePointerOver = (e) => {
    e.stopPropagation?.();
    try {
      SoundFX.playHover();
    } catch (_err) {
      // Audio playback best-effort
    }
  };

  // Colores claros inspirados en cantera de Tepic y oro ceremonial (cero negros)
  // Naranja de botón de la interfaz (las tarjetas se presionan: deben verse como botones)
  const bgIdle = BUTTON_COLORS.bg;
  const bgHover = BUTTON_COLORS.bgHover;
  const currentBg = isHovered ? bgHover : bgIdle;
  const borderColor = isHovered ? HOVER_BLUE : BUTTON_COLORS.border;

  // Centrado vertical dinámico y proporcionado de icono y título
  const iconY = height * 0.16;
  const titleY = -height * 0.22;

  return (
    <group position={position}>
      {/* Sombra para que la tarjeta se perciba como botón */}
      <ButtonShadow width={width} height={height} offset={0.045} spread={0.1} opacity={0.42} />

      {/* Marco de oro bruñido exterior (azul y más grueso al apuntarlo) */}
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[width + (isHovered ? 0.06 : 0.030), height + (isHovered ? 0.06 : 0.030)]} />
        <meshBasicMaterial color={borderColor} />
      </mesh>

      {/* Superficie de cantera clara (colisionador raycaster) */}
      <mesh
        ref={meshRef}
        onPointerDown={(e) => e.stopPropagation?.()}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        position={[0, 0, 0]}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={currentBg} toneMapped={false} />
      </mesh>



      {/* Barra de progreso de Gaze Fuse */}
      {isHovered && fuseProgress > 0 && (
        <group position={[0, -height / 2 + 0.026, 0.005]}>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[width * 0.90, 0.024]} />
            <meshBasicMaterial color="#e7dec8" />
          </mesh>
          <mesh
            position={[-((width * 0.90) * (1 - fuseProgress)) / 2, 0, 0.001]}
            scale={[fuseProgress, 1, 1]}
          >
            <planeGeometry args={[width * 0.90, 0.022]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
        </group>
      )}

      {/* Icono Lucide vectorial nítido en alta resolución */}
      <LucideVRIcon
        name={iconName}
        size={iconSize}
        color={BUTTON_COLORS.text}
        position={[0, iconY, 0.004]}
        strokeWidth={2.6}
      />

      {/* Título de la opción en carbón oscuro con tamaño amplio para legibilidad VR */}
      <Text
        position={[0, titleY, 0.005]}
        fontSize={titleSize}
        color={BUTTON_COLORS.text}
        anchorX="center"
        anchorY="middle"
        maxWidth={width * 0.92}
        textAlign="center"
        lineHeight={1.12}
      >
        {title}
      </Text>
    </group>
  );
}

/**
 * WixarikaWelcomeDashboard - Menú Principal Flotante Único del Museo
 * Ubicado en el cuadrante Sur (+Z) del Kalihuey Sagrado.
 * Ahora actúa como el ÚNICO menú flotante del museo: todas las salas, videos y libros
 * se exploran dentro de su superficie con sub-vistas modulares y botón de retorno.
 * Elevado ergonómicamente a Y = 2.30m y situado más atrás a Z = 3.75m con escala monumental 6.40m × 3.50m.
 */
export function WixarikaWelcomeDashboard({
  position = [0, 2.30, 3.75],
  rotation = [0, Math.PI, 0],
  initialView = 'home',
  stations: _stations = DEFAULT_CULTURAL_STATIONS,
  videos = DEFAULT_WIXARIKA_VIDEOS,
  books: _books = DEFAULT_WIXARIKA_BOOKS,
  onToggleAudio,
  onRecenter: _onRecenter,
  onSelectStation,
  onClose,
  registerMesh,
  unregisterMesh,
  hoveredId,
  fuseProgress = 0,
  vrMode = false
}) {
  // Dimensiones monumentales y ergonómicas que aprovechan todo el espacio frontal
  const dashboardBgMeshRef = useRef();

  // Registrar el fondo del menú principal como bloqueador de raycast para que
  // ninguna mirada o pulsación sobre el menú atraviese hacia cuadros detrás.
  useEffect(() => {
    const mesh = dashboardBgMeshRef.current;
    if (mesh) {
      mesh.userData = {
        id: 'dashboard-backdrop-blocker',
        isBlocker: true
      };
      registerMesh?.(mesh);
    }
    return () => {
      if (mesh) unregisterMesh?.(mesh);
    };
  }, [registerMesh, unregisterMesh]);

  // Estado de navegación interna: 'home' | 'about' | 'references_detail' | 'videos' | 'books' | 'developers' | 'manual'
  const [currentView, setCurrentView] = useState(initialView);
  // La Sala Audiovisual usa un contenedor más grande (7.60 × 4.30 m) para una pantalla de 5.20 m
  const isVideoView = currentView === 'videos';
  const panelWidth = isVideoView ? 7.60 : 6.40;
  const panelHeight = isVideoView ? 4.30 : 3.50;
  // Cuadrícula común: barra superior (Menú | título | X) y cuerpo. Menú y X comparten fila.
  const layout = panelLayout(panelWidth, panelHeight);
  const [isAudioActive, setIsAudioActive] = useState(false);

  // Sincronizar vista si el componente padre cambia initialView (ej. 'home' vs 'about')
  useEffect(() => {
    if (initialView) {
      setCurrentView(initialView);
    }
  }, [initialView]);

  const handleClose = useCallback(() => {
    SoundFX.playClick();
    setCurrentView('home');
    onClose?.();
  }, [onClose]);

  // Estados para sub-vista de libros con datos de Supabase / fallback local
  const [loadedBooks, setLoadedBooks] = useState(_books || DEFAULT_WIXARIKA_BOOKS);
  const [bookIndex, setBookIndex] = useState(0);

  useEffect(() => {
    const abortCtrl = new AbortController();
    fetchRecommendedBooks(abortCtrl.signal).then((remoteBooks) => {
      if (remoteBooks && remoteBooks.length > 0) {
        setLoadedBooks(remoteBooks);
      }
    });
    return () => abortCtrl.abort();
  }, []);

  const totalBooks = loadedBooks.length;
  const currentBook = loadedBooks[bookIndex] || loadedBooks[0] || DEFAULT_WIXARIKA_BOOKS[0];

  const handlePrevBook = useCallback(() => {
    SoundFX.playClick();
    setBookIndex((prev) => (prev - 1 + totalBooks) % totalBooks);
  }, [totalBooks]);

  const handleNextBook = useCallback(() => {
    SoundFX.playClick();
    setBookIndex((prev) => (prev + 1) % totalBooks);
  }, [totalBooks]);

  // Estados para sub-vista de videos
  const [videoIndex, setVideoIndex] = useState(0);
  const [videoQuality, setVideoQuality] = useState('720p');

  const currentVideo = videos[videoIndex] || videos[0];
  const totalVideos = videos.length;

  // El estado del botón viene del servicio de audio (un video puede pausar la música)
  useEffect(() => SoundFX.subscribeAmbient(setIsAudioActive), []);

  const handleToggleAudio = useCallback(() => {
    SoundFX.playClick();
    if (onToggleAudio) onToggleAudio();
    else SoundFX.toggleAmbient();
  }, [onToggleAudio]);

  const handlePrevVideo = useCallback(() => {
    SoundFX.playClick();
    setVideoIndex((prev) => (prev - 1 + totalVideos) % totalVideos);
  }, [totalVideos]);

  const handleNextVideo = useCallback(() => {
    SoundFX.playClick();
    setVideoIndex((prev) => (prev + 1) % totalVideos);
  }, [totalVideos]);

  const handleReturnHome = useCallback(() => {
    SoundFX.playClick();
    setCurrentView('home');
    onSelectStation?.('home');
  }, [onSelectStation]);

  const handleReturnToAbout = useCallback(() => {
    SoundFX.playClick();
    setCurrentView('about');
  }, []);

  const handleOpenDevelopers = useCallback(() => {
    setCurrentView('developers');
  }, []);

  const handleOpenManual = useCallback(() => {
    setCurrentView('manual');
  }, []);

  // Aviso antes de salir de BiblioVR para abrir una fuente externa
  const [pendingLink, setPendingLink] = useState(null);
  useEffect(() => {
    setPendingLink(null);
  }, [currentView]);
  const handleConfirmLink = useCallback(() => {
    const target = pendingLink?.url;
    setPendingLink(null);
    if (target) openExternalLink(target);
  }, [pendingLink]);
  const handleCancelLink = useCallback(() => setPendingLink(null), []);
  const linkBlockerRef = useRef();
  useEffect(() => {
    const mesh = linkBlockerRef.current;
    if (!pendingLink || !mesh) return undefined;
    mesh.userData = { id: 'link-confirm-blocker', isBlocker: true };
    registerMesh?.(mesh);
    return () => unregisterMesh?.(mesh);
  }, [pendingLink, registerMesh, unregisterMesh]);

  // Estados y navegación para la vista de Referencias en 2 columnas verticales con paginación
  const [activeRefCategory, setActiveRefCategory] = useState('deidades');
  const [refPageIndex, setRefPageIndex] = useState(0);

  const refItems = WIXARIKA_REFERENCES[activeRefCategory] || [];
  const totalRefPages = Math.max(1, Math.ceil(refItems.length / 2));
  const currentRefItems = refItems.slice(refPageIndex * 2, refPageIndex * 2 + 2);

  const handlePrevRefPage = useCallback(() => {
    SoundFX.playClick();
    setRefPageIndex((prev) => (prev - 1 + totalRefPages) % totalRefPages);
  }, [totalRefPages]);

  const handleNextRefPage = useCallback(() => {
    SoundFX.playClick();
    setRefPageIndex((prev) => (prev + 1) % totalRefPages);
  }, [totalRefPages]);

  const handleOpenRefCategory = useCallback((category) => {
    SoundFX.playClick();
    setActiveRefCategory(category);
    setRefPageIndex(0);
    setCurrentView('references_detail');
  }, []);

  // Referencias: fila de tarjetas (1fr) y fila de flechas; las tarjetas (2.40 m de alto) se escalan a su fila
  const refRows = (() => {
    const [cards, nav] = gridRows(layout.body.height, ['1fr', 0.40], { gap: 0.10, padStart: 0.02, padEnd: 0.02 })
      .map((r) => ({ ...r, y: r.y + layout.body.y }));
    return { cards, nav, cardScale: Math.min(1, cards.height / 2.40) };
  })();

  return (
    <group position={position} rotation={rotation}>
      {/* 1. Marco exterior de madera de nogal ceremonial */}
      <mesh position={[0, 0, -0.003]}>
        <planeGeometry args={[panelWidth + 0.08, panelHeight + 0.08]} />
        <meshBasicMaterial color="#5c381e" />
      </mesh>

      {/* 2. Bisel perimetral de oro bruñido */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[panelWidth + 0.03, panelHeight + 0.03]} />
        <meshBasicMaterial color="#c69214" />
      </mesh>

      {/* 3. Superficie principal de Cantera Clara / Marfil (bloquea raycast y clics hacia cuadros detrás) */}
      <mesh
        ref={dashboardBgMeshRef}
        position={[0, 0, 0]}
        onPointerDown={(e) => e.stopPropagation?.()}
        onClick={(e) => e.stopPropagation?.()}
      >
        <planeGeometry args={[panelWidth, panelHeight]} />
        <meshBasicMaterial color="#faf6eb" transparent opacity={0.97} side={THREE.DoubleSide} />
      </mesh>


      {/* Botón Badge de Cierre con cruz 'x' en la esquina superior derecha */}
      <BadgeCloseButton
        id="btn-dash-close-top"
        size={CLOSE_BUTTON_SIZE}
        position={[layout.close.x, layout.close.y, 0.01]}
        onClick={handleClose}
        registerMesh={registerMesh}
        unregisterMesh={unregisterMesh}
        hoveredId={hoveredId}
        fuseProgress={fuseProgress}
      />

      {/* ===================================================================== */}
      {/* VISTA A: MENÚ PRINCIPAL (LIBROS Y VIDEOS + BOTÓN DE AUDIO)            */}
      {/* ===================================================================== */}
      {currentView === 'home' && (
        <group position={[0, 0, 0.005]}>
          {/* Cabecera Monumental del Dashboard */}
          <group position={[0, 0.98, 0]}>
            <LucideVRIcon
              name="compass"
              size={0.28}
              color={UNIFIED_ICON_COLOR}
              position={[0, 0.28, 0]}
              strokeWidth={2.6}
            />

            <Text
              position={[0, 0.00, 0]}
              fontSize={0.220}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={panelWidth * 0.94}
              textAlign="center"
            >
              MUSEO VIRTUAL WIXÁRIKA
            </Text>

            <Text
              position={[0, -0.26, 0]}
              fontSize={0.130}
              color="#78350f"
              anchorX="center"
              anchorY="middle"
              maxWidth={panelWidth * 0.94}
              textAlign="center"
            >
              BIBLIOTECA SOLÓN ARGÜELLO
            </Text>
          </group>

          {/* Línea divisoria dorada ceremonial */}
          <mesh position={[0, 0.52, 0]}>
            <planeGeometry args={[panelWidth * 0.88, 0.008]} />
            <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
          </mesh>

          {/* Dos tarjetas principales: Libros y Videos (el audio es un botón aparte, abajo a la derecha) */}
          <group position={[0, -0.18, 0]}>
            <DashboardTile
              key="btn-dash-books"
              id="btn-dash-books"
              title="Libros Recomendados"
              iconName="book-open"
              accentColor={UNIFIED_ICON_COLOR}
              width={2.30}
              height={1.25}
              iconSize={0.34}
              titleSize={0.155}
              position={[-1.40, 0, 0]}
              onClick={() => setCurrentView('books')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />

            <DashboardTile
              key="btn-dash-videos"
              id="btn-dash-videos"
              title="Videos Culturales"
              iconName="video"
              accentColor={UNIFIED_ICON_COLOR}
              width={2.30}
              height={1.25}
              iconSize={0.34}
              titleSize={0.155}
              position={[1.40, 0, 0]}
              onClick={() => setCurrentView('videos')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
          </group>

          {/* Pie: guía breve (izquierda) y botón de Audio cultural (abajo a la derecha) */}
          <group position={[0, -1.38, 0]}>
            <LucideVRIcon
              name="eye"
              size={0.135}
              color={UNIFIED_ICON_COLOR}
              position={[-2.80, 0, 0.002]}
              strokeWidth={2.4}
            />
            <Text
              position={[-2.62, 0, 0]}
              fontSize={0.118}
              color="#78350f"
              anchorX="left"
              anchorY="middle"
              maxWidth={3.30}
              textAlign="left"
            >
              {vrMode
                ? 'Mira 2 segundos o pulsa el botón del visor para elegir'
                : 'Apunta con el punto central y haz clic para elegir'}
            </Text>

            <WixarikaVRButton
              id="btn-dash-audio"
              label={undefined}
              iconName={isAudioActive ? 'volume-2' : 'volume-x'}
              variant="cantera"
              active={isAudioActive}
              width={0.56}
              height={0.42}
              position={[2.62, 0, 0.004]}
              onClick={handleToggleAudio}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
          </group>
        </group>
      )}

      {/* ===================================================================== */}
      {/* VISTA B: ACERCA DE — REFERENCIAS (2×2) | SOBRE EL MUSEO (2 TARJETAS)   */}
      {/* ===================================================================== */}
      {currentView === 'about' && (
        <group position={[0, 0, 0.005]}>
          {/* Barra Superior con botón Volver al Menú (solo flecha <-) y Título REFERENCIAS */}
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-ref-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnHome}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />

            <Text
              position={[0, 0, 0]}
              fontSize={0.210}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
              textAlign="center"
            >
              REFERENCIAS
            </Text>
          </group>

          {/* Dos columnas: referencias culturales (2×2) | sobre el museo (Desarrolladores y Manual de uso) */}
          <Text
            position={[-1.25, 0.98, 0]}
            fontSize={0.135}
            color="#78350f"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.04}
          >
            REFERENCIAS CULTURALES
          </Text>
          <Text
            position={[1.80, 0.98, 0]}
            fontSize={0.135}
            color="#78350f"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.04}
          >
            SOBRE EL MUSEO
          </Text>

          {/* Línea divisoria vertical entre columnas */}
          <mesh position={[0.55, -0.10, 0]}>
            <planeGeometry args={[0.008, 2.20]} />
            <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
          </mesh>

          <group>
            <DashboardTile
              key="btn-ref-deidades"
              id="btn-ref-deidades"
              title="Deidades"
              iconName="sun"
              accentColor={UNIFIED_ICON_COLOR}
              width={1.55}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[-2.10, 0.30, 0]}
              onClick={() => handleOpenRefCategory('deidades')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <DashboardTile
              key="btn-ref-gastronomia"
              id="btn-ref-gastronomia"
              title="Gastronomía"
              iconName="utensils"
              accentColor={UNIFIED_ICON_COLOR}
              width={1.55}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[-0.40, 0.30, 0]}
              onClick={() => handleOpenRefCategory('gastronomia')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <DashboardTile
              key="btn-ref-fiestas"
              id="btn-ref-fiestas"
              title="Fiestas"
              iconName="sparkles"
              accentColor={UNIFIED_ICON_COLOR}
              width={1.55}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[-2.10, -0.72, 0]}
              onClick={() => handleOpenRefCategory('fiestas')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <DashboardTile
              key="btn-ref-videos"
              id="btn-ref-videos"
              title="Videos"
              iconName="video"
              accentColor={UNIFIED_ICON_COLOR}
              width={1.55}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[-0.40, -0.72, 0]}
              onClick={() => handleOpenRefCategory('videos')}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <DashboardTile
              key="btn-ref-developers"
              id="btn-ref-developers"
              title="Desarrolladores"
              iconName="users"
              accentColor={UNIFIED_ICON_COLOR}
              width={2.1}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[1.80, 0.30, 0]}
              onClick={handleOpenDevelopers}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <DashboardTile
              key="btn-ref-manual"
              id="btn-ref-manual"
              title="Manual de uso"
              iconName="help-circle"
              accentColor={UNIFIED_ICON_COLOR}
              width={2.1}
              height={0.92}
              iconSize={0.26}
              titleSize={0.13}
              position={[1.80, -0.72, 0]}
              onClick={handleOpenManual}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
          </group>

          {/* Pie de página con guía de interacción por mirada */}
          <group position={[0, -1.35, 0]}>
            <group position={[-2.20, 0, 0]}>
              <LucideVRIcon
                name="eye"
                size={0.135}
                color={UNIFIED_ICON_COLOR}
                position={[0, 0, 0.002]}
                strokeWidth={2.4}
              />
            </group>
            <Text
              position={[0.12, 0, 0]}
              fontSize={0.122}
              color="#78350f"
              anchorX="center"
              anchorY="middle"
              maxWidth={panelWidth * 0.78}
              textAlign="center"
            >
              {vrMode
                ? 'Fija tu mirada durante 2 segundos o pulsa el botón para interactuar'
                : 'Apunta con el punto central y haz clic para interactuar'}
            </Text>
          </group>
        </group>
      )}

      {/* ===================================================================== */}
      {/* VISTA G: MANUAL DE USO (2D | VR), MISMOS TEXTOS QUE LOS TUTORIALES    */}
      {/* ===================================================================== */}
      {currentView === 'manual' && (
        <group position={[0, 0, 0.005]}>
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-manual-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnToAbout}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />
            <Text
              position={[0, 0, 0]}
              fontSize={0.210}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
              textAlign="center"
            >
              MANUAL DE USO
            </Text>
          </group>

          {[
            {
              key: '2d',
              x: -1.55,
              icon: 'eye',
              title: 'EXPERIENCIA 2D',
              subtitle: 'Computadora o celular',
              lines: [...TUTORIAL_2D_MOUSE_STEPS, MANUAL_TOUCH_LINE]
            },
            {
              key: 'vr',
              x: 1.55,
              icon: 'compass',
              title: 'EXPERIENCIA VR',
              subtitle: 'Con visor',
              lines: VR_TUTORIAL_STEPS
            }
          ].map((col) => (
            <group key={col.key} position={[col.x, 0, 0]}>
              <LucideVRIcon name={col.icon} size={0.20} color={UNIFIED_ICON_COLOR} position={[-1.30, 0.96, 0.002]} strokeWidth={2.4} />
              <Text position={[-1.14, 0.99, 0]} fontSize={0.16} color="#1c1917" anchorX="left" anchorY="middle">
                {col.title}
              </Text>
              <Text position={[-1.14, 0.78, 0]} fontSize={0.12} color="#78350f" anchorX="left" anchorY="middle">
                {col.subtitle}
              </Text>
              <Text
                position={[-1.36, 0.58, 0]}
                fontSize={0.15}
                color="#1c1917"
                anchorX="left"
                anchorY="top"
                maxWidth={2.72}
                lineHeight={1.5}
              >
                {/* Pasos numerados (solo caracteres latinos básicos: un "•" obliga a troika a
                    descargar otra fuente y el bloque no aparece hasta tenerla, o nunca sin internet) */}
                {col.lines.map((line, i) => `${i + 1}.  ${line}`).join('\n')}
              </Text>
            </group>
          ))}

          {/* Línea divisoria vertical entre 2D y VR */}
          <mesh position={[0, -0.05, 0]}>
            <planeGeometry args={[0.008, 2.30]} />
            <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
          </mesh>

          {/* Pie: algo común a ambas experiencias */}
          <Text
            position={[0, -1.38, 0]}
            fontSize={0.122}
            color="#78350f"
            anchorX="center"
            anchorY="middle"
            maxWidth={panelWidth * 0.92}
            textAlign="center"
          >
            {vrMode
              ? 'La X de cada ventana la cierra.'
              : 'La X de cada ventana la cierra. Para cambiar de experiencia, usa el botón "Menú principal".'}
          </Text>
        </group>
      )}

      {/* ===================================================================== */}
      {/* VISTA F: DESARROLLADORES (4 INTEGRANTES CON CORREO Y GITHUB)          */}
      {/* ===================================================================== */}
      {currentView === 'developers' && (
        <group position={[0, 0, 0.005]}>
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-dev-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnToAbout}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />

            <Text
              position={[0, 0, 0]}
              fontSize={0.210}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
              textAlign="center"
            >
              DESARROLLADORES
            </Text>
          </group>

          <group position={[0, -0.24, 0]}>
            {DEVELOPERS.slice(0, 4).map((dev, i) => (
              <DeveloperCard
                key={dev.id || i}
                developer={dev}
                index={i}
                position={[i % 2 === 0 ? -1.52 : 1.52, i < 2 ? 0.62 : -0.62, 0]}
              />
            ))}
          </group>
        </group>
      )}

      {/* ===================================================================== */}
      {/* AVISO DE SALIDA: CONFIRMAR ANTES DE ABRIR UNA FUENTE EXTERNA          */}
      {/* ===================================================================== */}
      {pendingLink && (
        <group position={[0, 0, 0.08]}>
          {/* Velo que cubre el menú y bloquea la selección de lo que queda detrás */}
          <mesh ref={linkBlockerRef}>
            <planeGeometry args={[panelWidth, panelHeight]} />
            <meshBasicMaterial color="#0B1A30" transparent opacity={0.55} depthWrite={false} />
          </mesh>
          <group position={[0, 0.05, 0.01]}>
            <mesh position={[0, 0, -0.002]}>
              <planeGeometry args={[4.66, 2.36]} />
              <meshBasicMaterial color="#9a5b05" />
            </mesh>
            <mesh position={[0, 0, -0.001]}>
              <planeGeometry args={[4.6, 2.3]} />
              <meshBasicMaterial color="#faf6eb" />
            </mesh>
            <LucideVRIcon name="info" size={0.3} color={UNIFIED_ICON_COLOR} position={[0, 0.78, 0.002]} strokeWidth={2.4} />
            <Text position={[0, 0.44, 0.003]} fontSize={0.2} color="#1c1917" anchorX="center" anchorY="middle">
              Vas a salir de BiblioVR
            </Text>
            <Text
              position={[0, 0.06, 0.003]}
              fontSize={0.13}
              color="#44403c"
              anchorX="center"
              anchorY="middle"
              maxWidth={4.1}
              textAlign="center"
              lineHeight={1.3}
            >
              {`La fuente "${pendingLink.title}" se abrirá en ${linkDomain(pendingLink.url)}. Para volver al museo, regresa a esta pestaña.`}
            </Text>
            <WixarikaVRButton
              id="btn-link-open"
              label="Abrir fuente"
              iconName="check"
              variant="cantera"
              width={1.7}
              height={0.36}
              position={[-1.0, -0.66, 0.004]}
              onClick={handleConfirmLink}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
            <WixarikaVRButton
              id="btn-link-cancel"
              label="Cancelar"
              iconName="x"
              variant="cantera"
              width={1.7}
              height={0.36}
              position={[1.0, -0.66, 0.004]}
              onClick={handleCancelLink}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
            />
          </group>
        </group>
      )}

      {/* ===================================================================== */}
      {/* VISTA E: DETALLE DE REFERENCIAS (2 CARDS VERTICALES CON PAGINACIÓN)   */}
      {/* ===================================================================== */}
      {currentView === 'references_detail' && (
        <group position={[0, 0, 0.005]}>
          {/* Barra Superior con botón Volver a Referencias (solo flecha <-) y Título de Sección */}
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-ref-detail-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnToAbout}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />

            <Text
              position={[0, 0, 0]}
              fontSize={0.170}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
              textAlign="center"
            >
              {activeRefCategory === 'deidades'
                ? 'REFERENCIAS · DEIDADES SAGRADAS'
                : activeRefCategory === 'gastronomia'
                ? 'REFERENCIAS · GASTRONOMÍA TRADICIONAL'
                : activeRefCategory === 'fiestas'
                ? 'REFERENCIAS · FIESTAS Y CEREMONIAS'
                : 'REFERENCIAS · VIDEOS CULTURALES'}
            </Text>
          </group>

          {/* Dos Tarjetas Verticales por Pantalla (fila 1fr de la cuadrícula; las flechas van en su propia fila) */}
          <group position={[0, refRows.cards.y, 0]} scale={[refRows.cardScale, refRows.cardScale, 1]}>
            {refItems.length === 0 && (
              <group position={[0, 0, 0]}>
                <mesh position={[0, 0, -0.002]}>
                  <planeGeometry args={[4.40, 1.60]} />
                  <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[4.34, 1.54]} />
                  <meshBasicMaterial color="#fbf7ee" side={THREE.DoubleSide} />
                </mesh>
                <LucideVRIcon
                  name={activeRefCategory === 'videos' ? 'video' : 'book-open'}
                  size={0.34}
                  color={UNIFIED_ICON_COLOR}
                  position={[0, 0.36, 0.004]}
                  strokeWidth={2.4}
                />
                <Text
                  position={[0, -0.06, 0.004]}
                  fontSize={0.170}
                  color="#1c1917"
                  anchorX="center"
                  anchorY="middle"
                  maxWidth={4.0}
                  textAlign="center"
                >
                  Referencias en preparación
                </Text>
                <Text
                  position={[0, -0.38, 0.004]}
                  fontSize={0.118}
                  color="#44403c"
                  anchorX="center"
                  anchorY="middle"
                  maxWidth={4.0}
                  textAlign="center"
                >
                  Muy pronto encontrarás aquí las fuentes de esta sección.
                </Text>
              </group>
            )}
            {currentRefItems.map((item, idx) => {
              const cardX = idx === 0 ? (currentRefItems.length === 1 ? 0 : -1.52) : 1.52;
              const cardWidth = 2.64;
              const cardHeight = 2.36;

              return (
                <group key={item.id} position={[cardX, 0, 0]}>
                  {/* Marco exterior de madera de nogal ceremonial */}
                  <mesh position={[0, 0, -0.002]}>
                    <planeGeometry args={[cardWidth + 0.04, cardHeight + 0.04]} />
                    <meshBasicMaterial color="#5c381e" side={THREE.DoubleSide} />
                  </mesh>

                  {/* Bisel perimetral de oro bruñido */}
                  <mesh position={[0, 0, -0.001]}>
                    <planeGeometry args={[cardWidth, cardHeight]} />
                    <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
                  </mesh>

                  {/* Superficie de cantera clara */}
                  <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[cardWidth - 0.04, cardHeight - 0.04]} />
                    <meshBasicMaterial color="#fbf7ee" side={THREE.DoubleSide} />
                  </mesh>


                  {/* Portada, línea dorada y texto: la portada se reduce si el texto no cabe con la
                      letra normal; la letra solo se reduce si ni así cabe */}
                  <ReferenceCardBody
                    key={item.id}
                    item={item}
                    imageUrl={getReferenceImage(item)}
                    fallbackIcon={activeRefCategory === 'videos' ? 'video' : 'utensils'}
                  />

                  {/* Botón que lleva a la fuente (con aviso de salida de BiblioVR) */}
                  {item.link && (
                    <WixarikaVRButton
                      id={`btn-ref-source-${item.id}`}
                      label="Ver fuente"
                      iconName="book-open"
                      variant="cantera"
                      width={1.50}
                      height={0.30}
                      position={[0, -0.94, 0.004]}
                      onClick={() => setPendingLink({ url: item.link, title: item.title })}
                      registerMesh={registerMesh}
                      unregisterMesh={unregisterMesh}
                      hoveredId={hoveredId}
                      fuseProgress={fuseProgress}
                    />
                  )}
                </group>
              );
            })}
          </group>

          {/* Barra Inferior de Navegación y Paginador */}
          <group position={[0, refRows.nav.y, 0]}>
            {totalRefPages > 1 && (
              <>
                <WixarikaVRButton
                  id="btn-ref-nav-prev"
                  label={undefined}
                  iconName="chevron-left"
                  variant="cantera"
                  width={0.50}
                  height={0.32}
                  position={[-0.40, 0, 0]}
                  onClick={handlePrevRefPage}
                  registerMesh={registerMesh}
                  unregisterMesh={unregisterMesh}
                  hoveredId={hoveredId}
                  fuseProgress={fuseProgress}
                />


                <WixarikaVRButton
                  id="btn-ref-nav-next"
                  label={undefined}
                  iconName="chevron-right"
                  variant="cantera"
                  width={0.50}
                  height={0.32}
                  position={[0.40, 0, 0]}
                  onClick={handleNextRefPage}
                  registerMesh={registerMesh}
                  unregisterMesh={unregisterMesh}
                  hoveredId={hoveredId}
                  fuseProgress={fuseProgress}
                />
              </>
            )}

          </group>
        </group>
      )}

      {/* ===================================================================== */}
      {/* VISTA C: LIBROS RECOMENDADOS (ESTÁNDAR TIPOGRÁFICO DEIDADES/FIESTAS)  */}
      {/* ===================================================================== */}
      {currentView === 'books' && (() => {
        const bookTitleText = currentBook?.title || currentBook?.titulo || 'Libro sin título';
        const bookTitleFontSize =
          bookTitleText.length <= 28 ? 0.240 : bookTitleText.length <= 58 ? 0.205 : 0.180;
        // Altura estimada del título (1–3 líneas)
        const titleLines = bookTitleText.length <= 28 ? 1 : bookTitleText.length <= 58 ? 2 : 3;
        const titleHeight = titleLines * bookTitleFontSize * 1.14;
        // Cuadrícula del cuerpo (debajo de la barra Menú | título | X):
        // columnas 1fr (portada) | 2fr (datos); filas de la columna de datos:
        // título | línea | sinopsis (1fr) | autor e ISBN | anterior/siguiente
        const { body } = layout;
        const [coverCol, dataCol] = gridCols(panelWidth, ['1fr', '2fr'], { gap: 0.16, padStart: 0.14, padEnd: 0.14 });
        const [titleRow, dividerRow, synopsisRow, fichaRow, navRow] = gridRows(
          body.height,
          [titleHeight, 0.02, '1fr', 0.48, 0.40],
          { gap: 0.10, padStart: 0.04, padEnd: 0.02 }
        ).map((r) => ({ ...r, top: r.top + body.y, bottom: r.bottom + body.y, y: r.y + body.y }));
        const BOOK_TITLE_TOP = titleRow.top;
        const dividerY = dividerRow.y;
        const synopsisHeight = synopsisRow.height;
        const synopsisCenter = synopsisRow.y;
        const bookAuthor = currentBook?.author || currentBook?.autor || 'Autor desconocido';
        const bookYear = currentBook?.year || currentBook?.anio;
        const bookCode = currentBook?.isbn || currentBook?.callNumber || currentBook?.code || currentBook?.codigo || 'Sin registro';
        const rightColX = dataCol.x;
        const rightColWidth = dataCol.width / 0.98;
        // Portada: cabe en su celda conservando la proporción 2.04 × 2.44
        const coverScale = Math.min(coverCol.width / 2.04, body.height / 2.44);

        return (
        <group position={[0, 0, 0.005]}>
          {/* Barra Superior con botón Volver al Menú (solo icono de flecha), título y paginador */}
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-books-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnHome}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />

            <Text
              position={[0, 0, 0]}
              fontSize={0.130}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
            >
              LIBROS RECOMENDADOS · BIBLIOTECA SOLÓN ARGÜELLO
            </Text>

            {/* Línea divisoria dorada bajo la barra superior */}
            <mesh position={[0, layout.dividerY - layout.header.y, 0]}>
              <planeGeometry args={[panelWidth - 0.28, 0.006]} />
              <meshBasicMaterial color="#d4af37" />
            </mesh>
          </group>

          {/* Línea divisoria vertical ceremonial de oro entre las dos columnas (1/3 y 2/3) */}
          <mesh position={[(coverCol.right + dataCol.left) / 2, body.y, 0.002]}>
            <planeGeometry args={[0.008, body.height]} />
            <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
          </mesh>

          {/* ================================================================= */}
          {/* COLUMNA IZQUIERDA (1/3 DEL PANEL, ~2.13m): PORTADA DEL LIBRO      */}
          {/* ================================================================= */}
          <group position={[coverCol.x, body.y, 0.005]} scale={[coverScale, coverScale, 1]}>
            {/* Marco de nogal exterior de la portada */}
            <mesh position={[0, 0.0, 0.001]}>
              <planeGeometry args={[2.04, 2.44]} />
              <meshBasicMaterial color="#5c381e" side={THREE.DoubleSide} />
            </mesh>
            {/* Marco dorado de la portada */}
            <mesh position={[0, 0.0, 0.002]}>
              <planeGeometry args={[2.00, 2.40]} />
              <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
            </mesh>

            {/* Portada del libro con textura segura o fondo cantera */}
            <group position={[0, 0.0, 0]}>
              <DashboardBookCover
                url={currentBook?.portadaUrl}
                title={bookTitleText}
                width={1.96}
                height={2.36}
              />
            </group>


          </group>

          {/* ================================================================= */}
          {/* COLUMNA DERECHA (2/3 DEL PANEL, ~4.27m): DATOS, RESEÑA Y METADATOS */}
          {/* ================================================================= */}
          <group position={[rightColX, 0, 0.005]}>
            {/* 1. Encabezado: Título Monumental */}
            <group position={[0, 0, 0]}>
              <Text
                position={[0, BOOK_TITLE_TOP, 0]}
                fontSize={bookTitleFontSize}
                color="#1c1917"
                anchorX="center"
                anchorY="top"
                maxWidth={rightColWidth * 0.94}
                textAlign="center"
                lineHeight={1.14}
              >
                {bookTitleText}
              </Text>

              {/* Línea divisoria dorada debajo del título */}
              <mesh position={[0, dividerY, 0]}>
                <planeGeometry args={[rightColWidth * 0.98, 0.008]} />
                <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
              </mesh>
            </group>

            {/* 2. Recuadro de Sinopsis: ocupa el espacio liberado y usa letra más grande (autoajuste) */}
            <group position={[0, synopsisCenter, 0]}>
              <mesh position={[0, 0, -0.001]}>
                <planeGeometry args={[rightColWidth * 0.98, synopsisHeight]} />
                <meshBasicMaterial color="#f4ebd8" side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0, -0.002]}>
                <planeGeometry args={[rightColWidth * 0.98 + 0.03, synopsisHeight + 0.03]} />
                <meshBasicMaterial color="#c69214" side={THREE.DoubleSide} />
              </mesh>

              <AutoFitText
                key={currentBook?.id || bookTitleText}
                position={[-rightColWidth * 0.46, 0, 0.002]}
                fontSize={0.170}
                maxHeight={synopsisHeight - 0.14}
                minScale={0.72}
                color="#1c1917"
                anchorX="left"
                anchorY="middle"
                maxWidth={rightColWidth * 0.92}
                textAlign="left"
                lineHeight={1.3}
              >
                {currentBook?.synopsis || currentBook?.sinopsis || 'Obra especializada en el acervo patrimonial de la cultura Wixárika, disponible para consulta presencial en la biblioteca.'}
              </AutoFitText>
            </group>

            {/* 3. Ficha inferior: Autor e ISBN juntos */}
            <group position={[0, fichaRow.y, 0]}>
              <mesh position={[0, 0, -0.001]}>
                <planeGeometry args={[rightColWidth * 0.98, 0.46]} />
                <meshBasicMaterial color="#fbf7ee" side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0, -0.002]}>
                <planeGeometry args={[rightColWidth * 0.98 + 0.03, 0.49]} />
                <meshBasicMaterial color="#d4af37" side={THREE.DoubleSide} />
              </mesh>
              <AutoFitText
                key={`autor-${currentBook?.id || bookTitleText}`}
                position={[0, 0.10, 0.002]}
                fontSize={0.150}
                maxHeight={0.19}
                minScale={0.7}
                color="#78350f"
                anchorX="center"
                anchorY="middle"
                maxWidth={rightColWidth * 0.94}
                textAlign="center"
              >
                {`Autor: ${bookAuthor}${bookYear ? ` (${bookYear})` : ''}`}
              </AutoFitText>
              <Text
                position={[0, -0.11, 0.002]}
                fontSize={0.140}
                color="#1c1917"
                anchorX="center"
                anchorY="middle"
                maxWidth={rightColWidth * 0.94}
                textAlign="center"
              >
                {`ISBN / Código: ${bookCode}`}
              </Text>
            </group>

            {/* 4. Barra Inferior de Navegación de Libros (Anterior / Siguiente) */}
            <group position={[0, navRow.y, 0]}>
              <WixarikaVRButton
                id="btn-books-nav-prev"
                label={undefined}
                iconName="chevron-left"
                variant="cantera"
                width={0.56}
                height={0.40}
                position={[-0.40, 0, 0]}
                onClick={handlePrevBook}
                registerMesh={registerMesh}
                unregisterMesh={unregisterMesh}
                hoveredId={hoveredId}
                fuseProgress={fuseProgress}
              />

              <WixarikaVRButton
                id="btn-books-nav-next"
                label={undefined}
                iconName="chevron-right"
                variant="cantera"
                width={0.56}
                height={0.40}
                position={[0.40, 0, 0]}
                onClick={handleNextBook}
                registerMesh={registerMesh}
                unregisterMesh={unregisterMesh}
                hoveredId={hoveredId}
                fuseProgress={fuseProgress}
              />
            </group>
          </group>
        </group>
        );
      })()}

      {/* ===================================================================== */}
      {/* VISTA D: SALA AUDIOVISUAL Y VIDEOS DOCUMENTALES                      */}
      {/* ===================================================================== */}
      {currentView === 'videos' && (() => {
        // Cuerpo: pantalla (5.20 × 2.925 m) y debajo la barra de tiempo y controles (0.56 m)
        const screenH = (5.20 * 9) / 16;
        const [screenRow] = gridRows(layout.body.height, [screenH, 0.56], {
          padStart: Math.max(0, (layout.body.height - screenH - 0.56) / 2)
        });
        const videoScreenY = layout.body.y + screenRow.y;
        return (
        <group position={[0, 0, 0.005]}>
          {/* Barra Superior: Volver + título de la sala */}
          <group position={[0, layout.header.y, 0]}>
            <WixarikaVRButton
              id="btn-videos-back-top"
              label="Menú"
              iconName="arrow-left"
              variant="cantera"
              width={MENU_BUTTON_SIZE[0]}
              height={MENU_BUTTON_SIZE[1]}
              position={[layout.menu.x, 0, 0]}
              onClick={handleReturnHome}
              registerMesh={registerMesh}
              unregisterMesh={unregisterMesh}
              hoveredId={hoveredId}
              fuseProgress={fuseProgress}
              showDiamonds={false}
            />

            {/* Título del video en la barra superior, entre Menú y la X */}
            <AutoFitText
              key={currentVideo?.id}
              position={[0, 0, 0.001]}
              fontSize={0.165}
              maxHeight={layout.header.height - 0.04}
              minScale={0.7}
              color="#1c1917"
              anchorX="center"
              anchorY="middle"
              maxWidth={layout.titleCenteredWidth}
              textAlign="center"
              lineHeight={1.05}
            >
              {currentVideo?.title || 'SALA AUDIOVISUAL'}
            </AutoFitText>

            <mesh position={[0, layout.dividerY - layout.header.y, 0]}>
              <planeGeometry args={[panelWidth - 0.28, 0.006]} />
              <meshBasicMaterial color="#d4af37" />
            </mesh>
          </group>

          {/* Reproductor en modo sala (pantalla 5.20 × 2.925 m, sin ficha) */}
          {currentVideo && (
            <group position={[0, videoScreenY, 0]}>
              <WixarikaVRVideoPlayer
                video={currentVideo}
                quality={videoQuality}
                onQualityChange={setVideoQuality}
                theater
                onPrev={totalVideos > 1 ? handlePrevVideo : undefined}
                onNext={totalVideos > 1 ? handleNextVideo : undefined}
                registerMesh={registerMesh}
                unregisterMesh={unregisterMesh}
                hoveredId={hoveredId}
                fuseProgress={fuseProgress}
              />
            </group>
          )}
        </group>
        );
      })()}
    </group>
  );
}

export default WixarikaWelcomeDashboard;
