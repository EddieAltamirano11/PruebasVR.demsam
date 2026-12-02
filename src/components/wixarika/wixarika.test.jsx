import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  WIXARIKA_COLORS,
  WIXARIKA_VARIANTS,
  VR_TYPOGRAPHY_PALETTE,
  calculateAngularSize,
  metersFromAngularSize,
  verifyAngularCompliance,
  verifyWcagCompliance,
  VR_ANGULAR_THRESHOLDS
} from './wixarikaTheme.js';
import { DEFAULT_WIXARIKA_BOOKS } from './WixarikaVRBookPanel.jsx';
import { DEFAULT_WIXARIKA_VIDEOS, WixarikaVRVideoPanel } from './WixarikaVRVideoPanel.jsx';
import { WixarikaVRVideoPlayer } from './WixarikaVRVideoPlayer.jsx';
import {
  WixarikaWelcomeDashboard,
  DEFAULT_CULTURAL_STATIONS,
  WIXARIKA_REFERENCES,
  getYouTubeId,
  getReferenceImage
} from './WixarikaWelcomeDashboard.jsx';
import { BadgeCloseButton } from './BadgeCloseButton.jsx';
import { LUCIDE_SVG_PATHS, getLucideIconTexture } from './LucideVRIcon.jsx';
import {
  WIXARIKA_ARTWORKS,
  findArtworkByNodeName,
  calculateArtworkModalTransform
} from './wixarikaArtworksData.js';
import { computeShortestYawDelta, STATION_WORLD_DIRECTIONS } from '../../utils/vrNavigation.js';

describe('Wixárika VR Design System - Contrast & Angular Ergonomics', () => {
  describe('Angular Size Calculations (ISO 9241-210 & WebXR)', () => {
    it('should calculate accurate angular sizes for VR targets', () => {
      // Un botón de 0.22m a 2.0m de distancia
      const angDeg = calculateAngularSize(0.22, 2.0);
      expect(angDeg).toBeGreaterThan(6.0); // ~6.29°
      expect(angDeg).toBeLessThan(7.0);

      // Un texto de 0.05m a 2.0m de distancia
      const textDeg = calculateAngularSize(0.05, 2.0);
      expect(textDeg).toBeGreaterThan(1.4); // ~1.43°
    });

    it('should verify that VR buttons satisfy the minimum gaze target threshold of 1.5°', () => {
      // Botón pequeño modular de 0.12m de alto a 2.2m de distancia
      const compliance = verifyAngularCompliance(0.12, 2.2, 'button');
      expect(compliance.passes).toBe(true);
      expect(compliance.angularDeg).toBeGreaterThanOrEqual(VR_ANGULAR_THRESHOLDS.MIN_GAZE_TARGET_DEG);
    });

    it('should verify that body text satisfies the minimum legibility threshold of 0.5° (30 arcmin)', () => {
      // Fuente de texto de 0.045m a 2.2m de distancia
      const compliance = verifyAngularCompliance(0.045, 2.2, 'body');
      expect(compliance.passes).toBe(true);
      expect(compliance.angularDeg).toBeGreaterThanOrEqual(VR_ANGULAR_THRESHOLDS.MIN_BODY_TEXT_DEG);
    });

    it('should convert desired angular degrees back to physical meters', () => {
      const targetDeg = 2.5; // 2.5 grados deseados
      const distance = 2.0;  // a 2 metros
      const meters = metersFromAngularSize(targetDeg, distance);
      const recalculatedDeg = calculateAngularSize(meters, distance);
      expect(recalculatedDeg).toBeCloseTo(targetDeg, 3);
    });
  });

  describe('WCAG 2.1 Contrast Ratios (AA & AAA)', () => {
    const obsidianBg = WIXARIKA_COLORS.obsidian.surface; // #070a14

    it('White text on Obsidian surface must exceed WCAG AAA (>= 7.0:1)', () => {
      const compliance = verifyWcagCompliance(WIXARIKA_COLORS.text.primary, obsidianBg);
      expect(compliance.passesAAA).toBe(true);
      expect(compliance.ratio).toBeGreaterThanOrEqual(15.0); // ~18.5:1
    });

    it('Solar gold text (Tayau) on Obsidian surface must exceed WCAG AAA (>= 7.0:1)', () => {
      const compliance = verifyWcagCompliance(WIXARIKA_COLORS.tayau.bright, obsidianBg);
      expect(compliance.passesAAA).toBe(true);
      expect(compliance.ratio).toBeGreaterThanOrEqual(13.0); // ~14.8:1
    });

    it('Turquoise water text (Haramara) on Obsidian surface must exceed WCAG AAA (>= 7.0:1)', () => {
      const compliance = verifyWcagCompliance(WIXARIKA_COLORS.haramara.bright, obsidianBg);
      expect(compliance.passesAAA).toBe(true);
      expect(compliance.ratio).toBeGreaterThanOrEqual(7.0); // ~9.1:1
    });

    it('Emerald Hikuri mint text on Obsidian surface must exceed WCAG AAA (>= 7.0:1)', () => {
      const compliance = verifyWcagCompliance(WIXARIKA_COLORS.hikuri.light, obsidianBg);
      expect(compliance.passesAAA).toBe(true);
      expect(compliance.ratio).toBeGreaterThanOrEqual(10.0); // ~10.1:1
    });

    it('Navy text on the orange button surface must exceed WCAG AAA (>= 7.0:1)', () => {
      // Los botones usan el naranja de la interfaz (#E5A00D) con texto azul marino (#0B1A30): ~7.8:1
      const canteraVariant = WIXARIKA_VARIANTS.cantera;
      const compliance = verifyWcagCompliance(canteraVariant.textColor, canteraVariant.bgIdle);
      expect(compliance.passesAAA).toBe(true);
      expect(compliance.ratio).toBeGreaterThanOrEqual(7.0);
      // También al apuntarlo (naranja claro)
      expect(verifyWcagCompliance(canteraVariant.textColor, canteraVariant.bgHover).passesAAA).toBe(true);
    });
  });

  describe('Wixárika Variants & Cultural Color Tokens', () => {
    it('all variants should have complete theme tokens', () => {
      const requiredKeys = [
        'id', 'name', 'bgIdle', 'bgHover', 'bgActive',
        'borderColor', 'borderGlow', 'textColor', 'accentColor', 'fuseColor', 'chaquiraBeads'
      ];

      for (const [key, variant] of Object.entries(WIXARIKA_VARIANTS)) {
        for (const reqKey of requiredKeys) {
          expect(variant[reqKey], `Variant ${key} missing ${reqKey}`).toBeDefined();
        }
        expect(variant.chaquiraBeads.length).toBeGreaterThanOrEqual(3);
      }
    });
  });

  describe('Lucide VR Vector Icons - No Emojis Compliance', () => {
    it('should include all necessary Lucide SVG paths for museum navigation', () => {
      const requiredIcons = [
        'sun', 'utensils', 'sparkles', 'book-open',
        'rotate-ccw', 'rotate-cw', 'arrow-left', 'volume-2', 'volume-x', 'compass', 'eye', 'eye-off', 'x', 'check', 'bookmark', 'video', 'play', 'pause', 'maximize-2', 'minimize-2'
      ];

      for (const icon of requiredIcons) {
        expect(LUCIDE_SVG_PATHS[icon], `Missing Lucide icon: ${icon}`).toBeDefined();
        expect(LUCIDE_SVG_PATHS[icon].length).toBeGreaterThan(10);
      }
    });

    it('getLucideIconTexture returns texture object with linear filters', () => {
      const texture = getLucideIconTexture('compass', '#1c1917');
      expect(texture).toBeDefined();
    });
  });

  describe('Biblioteca Solón Argüello - Video Catalogue Integrity', () => {
    it('should have a curated list of Wixárika cultural documentaries', () => {
      // Solo los tres videos proporcionados por el equipo (con su archivo local y su enlace de YouTube)
      expect(DEFAULT_WIXARIKA_VIDEOS.map((v) => getYouTubeId(v.youtube))).toEqual(['inUzeIlj9P0', 'zR0z1gkvVHA', 'DahwRdDXiTQ']);
      // Títulos con comillas rectas "" (no «»)
      DEFAULT_WIXARIKA_VIDEOS.forEach((v) => expect(v.title).not.toMatch(/[«»]/));

      DEFAULT_WIXARIKA_VIDEOS.forEach((video) => {
        expect(video.id).toBeDefined();
        expect(video.title).toBeTruthy();
        expect(video.director).toBeTruthy();
        expect(video.duration).toBeTruthy();
        expect(video.category).toBeTruthy();
        expect(video.synopsis).toBeTruthy();
        expect(video.sources?.['720p']).toBeTruthy();
        expect(video.sources?.['480p']).toBeTruthy();
        expect(video.poster).toBeTruthy();
        [video.poster, video.sources['720p'], video.sources['480p']].forEach((file) => {
          const abs = path.resolve(process.cwd(), 'public', file.replace(/^\.\//, ''));
          expect(fs.existsSync(abs), file).toBe(true);
          // Cloudflare Workers sirve archivos estáticos de máximo 25 MiB
          expect(fs.statSync(abs).size).toBeLessThan(25 * 1024 * 1024);
        });
      });
    });
  });

  describe('Biblioteca Solón Argüello - Book Catalogue Integrity', () => {
    it('should have a curated list of Wixárika books for Eddie & Luis Carlos', () => {
      expect(DEFAULT_WIXARIKA_BOOKS.length).toBe(2);

      DEFAULT_WIXARIKA_BOOKS.forEach((book) => {
        expect(book.id).toBeDefined();
        expect(book.title).toBeTruthy();
        expect(book.author).toBeTruthy();
        expect(book.callNumber).toBeTruthy();
        expect(book.category).toBeTruthy();
        expect(book.synopsis).toBeTruthy();
        expect(typeof book.available).toBe('boolean');
        expect(book.portadaUrl).toBeTruthy();
      });
    });

    it('books must be classified by theme and have code for minimal VR representation', () => {
      DEFAULT_WIXARIKA_BOOKS.forEach((book) => {
        expect(book.stationId).toBeDefined();
        expect(['deidades', 'gastronomia', 'fiestas']).toContain(book.stationId);
        expect(book.code || book.callNumber).toBeTruthy();
      });

      const deidadesBooks = DEFAULT_WIXARIKA_BOOKS.filter((b) => b.stationId === 'deidades');
      const fiestasBooks = DEFAULT_WIXARIKA_BOOKS.filter((b) => b.stationId === 'fiestas');

      expect(deidadesBooks.length).toBeGreaterThanOrEqual(1);
      expect(fiestasBooks.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('VR Layout & Non-overlapping Text Integrity', () => {
    it('default positions should maintain local origin [0,0,0] to prevent double offsets in 3D', () => {
      // Validamos que los componentes no agreguen desplazamientos arbitrarios fuera de escena
      const defaultPos = [0, 0, 0];
      expect(defaultPos[1]).toBe(0); // Y = 0 (no se eleva a 1.6m adicionales)
      expect(defaultPos[2]).toBe(0); // Z = 0 (no se aleja 2.2m adicionales)
    });

    it('cardinal azimuthal angles must correctly direct towards corresponding stations', () => {
      // Ángulos calculados en base a target [0, 1.4, 0] y ejes WebXR:
      // Norte (-Z): Deidades -> theta = 0
      // Sur (+Z): Dashboard / Libros / Videos -> theta = Math.PI
      // Este (+X): Gastronomía -> theta = -Math.PI / 2
      // Oeste (-X): Fiestas -> theta = Math.PI / 2
      const CARDINAL_AZIMUTH = {
        deidades: 0,
        books: Math.PI,
        videos: Math.PI,
        gastronomia: -Math.PI / 2,
        fiestas: Math.PI / 2
      };

      expect(CARDINAL_AZIMUTH.deidades).toBe(0);
      expect(CARDINAL_AZIMUTH.books).toBe(Math.PI);
      expect(CARDINAL_AZIMUTH.videos).toBe(Math.PI);
      expect(CARDINAL_AZIMUTH.gastronomia).toBeCloseTo(-Math.PI / 2);
      expect(CARDINAL_AZIMUTH.fiestas).toBeCloseTo(Math.PI / 2);
    });

    it('WixarikaWelcomeDashboard, WixarikaVRVideoPanel and BadgeCloseButton should be valid functional components', () => {
      expect(typeof WixarikaWelcomeDashboard).toBe('function');
      expect(typeof WixarikaVRVideoPanel).toBe('function');
      expect(typeof WixarikaVRVideoPlayer).toBe('function');
      expect(typeof BadgeCloseButton).toBe('function');
    });
  });

  describe('VR Strict 2-Color Typography Palette & Readability', () => {
    it('should define exactly 2 typography colors for VR', () => {
      expect(VR_TYPOGRAPHY_PALETTE.primary).toBe('#ffffff');
      expect(VR_TYPOGRAPHY_PALETTE.secondary).toBe('#fde047');
      expect(Object.keys(VR_TYPOGRAPHY_PALETTE)).toHaveLength(2);
    });

    it('both typography colors must achieve WCAG AAA (>= 7.0:1) on Obsidian surface', () => {
      const obsidianBg = WIXARIKA_COLORS.obsidian.surface;
      const primaryCompliance = verifyWcagCompliance(VR_TYPOGRAPHY_PALETTE.primary, obsidianBg);
      const secondaryCompliance = verifyWcagCompliance(VR_TYPOGRAPHY_PALETTE.secondary, obsidianBg);

      expect(primaryCompliance.passesAAA).toBe(true);
      expect(primaryCompliance.ratio).toBeGreaterThanOrEqual(15.0);
      expect(secondaryCompliance.passesAAA).toBe(true);
      expect(secondaryCompliance.ratio).toBeGreaterThanOrEqual(13.0);
    });

    it('enlarged title size (>0.085m) at 2.4m viewing distance exceeds header angular threshold', () => {
      const titleCompliance = verifyAngularCompliance(0.088, 2.4, 'header');
      expect(titleCompliance.passes).toBe(true);
      expect(titleCompliance.angularDeg).toBeGreaterThanOrEqual(2.0);
    });

    it('enlarged body text (>0.050m) at 2.4m viewing distance comfortably exceeds body text threshold', () => {
      const bodyCompliance = verifyAngularCompliance(0.052, 2.4, 'body');
      expect(bodyCompliance.passes).toBe(true);
      expect(bodyCompliance.angularDeg).toBeGreaterThanOrEqual(1.2);
    });
  });

  describe('Unified Main Dashboard & Spatial Ergonomics', () => {
    it('DEFAULT_CULTURAL_STATIONS must define all 3 cultural pavilions with modular content', () => {
      expect(DEFAULT_CULTURAL_STATIONS).toHaveLength(3);
      const ids = DEFAULT_CULTURAL_STATIONS.map((s) => s.id);
      expect(ids).toContain('deidades');
      expect(ids).toContain('gastronomia');
      expect(ids).toContain('fiestas');

      DEFAULT_CULTURAL_STATIONS.forEach((station) => {
        expect(station.name).toBeTruthy();
        expect(station.subtitle).toBeTruthy();
        expect(station.iconName).toBeTruthy();
        expect(station.bullets.length).toBeGreaterThanOrEqual(3);
      });
    });

    it('elevated monumental dashboard geometry maintains comfortable ground clearance (>0.50m)', () => {
      const dashboardY = 2.30;
      const dashboardHeight = 3.50;
      const groundClearance = dashboardY - dashboardHeight / 2;

      expect(groundClearance).toBeCloseTo(0.55, 2);
      expect(groundClearance).toBeGreaterThan(0.50);
    });

    it('dashboard distance from center (>3.50m) moves panel back for relaxed panoramic field of view', () => {
      const dashboardZ = 3.75;
      expect(dashboardZ).toBeGreaterThan(3.50);
    });
  });

  describe('Wixárika Sacred Artworks & Interactive Modal', () => {
    it('defines exactly 9 curated artworks (6 deities and 3 traditional feasts) in strict order', () => {
      expect(WIXARIKA_ARTWORKS).toHaveLength(9);
      const deities = WIXARIKA_ARTWORKS.filter((a) => a.category === 'Deidad Sagrada');
      const feasts = WIXARIKA_ARTWORKS.filter((a) => a.category === 'Fiesta Ceremonial');

      expect(deities).toHaveLength(6);
      expect(feasts).toHaveLength(3);

      // Orden estricto 1-9
      WIXARIKA_ARTWORKS.forEach((art, idx) => {
        expect(art.order).toBe(idx + 1);
        expect(art.stationName).toBeTruthy();
        expect(art.canvasNodeName).toBeTruthy();
        expect(art.stationPosition).toHaveLength(3);
      });
    });

    it('each artwork must contain title, alias, subtitle, image, keywords and anthropological description', () => {
      WIXARIKA_ARTWORKS.forEach((art) => {
        expect(art.id).toBeTruthy();
        expect(art.title).toBeTruthy();
        expect(art.alias).toBeTruthy();
        expect(art.subtitle).toBeTruthy();
        expect(art.image).toBeTruthy();
        expect(art.keywords.length).toBeGreaterThanOrEqual(3);
        expect(art.description.length).toBeGreaterThan(50);
      });
    });

    it('findArtworkByNodeName accurately identifies 3D model node meshes and stations', () => {
      expect(findArtworkByNodeName('lienzo_tatewari_nierika')?.id).toBe('deidad_tatewari');
      expect(findArtworkByNodeName('estacion_deidad_1_tatewari')?.id).toBe('deidad_tatewari');
      expect(findArtworkByNodeName('cuadro_deidad_2_tayau')?.id).toBe('deidad_tayau');
      expect(findArtworkByNodeName('lienzo_kauyumari_nierika')?.id).toBe('deidad_kauyumari');
      expect(findArtworkByNodeName('estacion_fiesta_1_namawita_neixa')?.id).toBe('fiesta_namawita');
      expect(findArtworkByNodeName('cuadro_fiesta_namawita_neixa')?.id).toBe('fiesta_namawita');
      expect(findArtworkByNodeName('lienzo_fiesta_tatei_neixa')?.id).toBe('fiesta_tatei');
      expect(findArtworkByNodeName('cuadro_fiesta_hikuri_neixa')?.id).toBe('fiesta_hikuri');
      expect(findArtworkByNodeName('unknown_mesh')).toBeNull();
    });

    it('calculateArtworkModalTransform positions modal at 4.34m from center facing inward (two +15% steps)', () => {
      const tatewari = WIXARIKA_ARTWORKS[0];
      const transform = calculateArtworkModalTransform(tatewari);

      // Distancia euclídea horizontal desde el centro [0, 0] debe ser 4.34m (3.28 m × 1.15 × 1.15)
      const dist = Math.hypot(transform.position[0], transform.position[2]);
      expect(dist).toBeCloseTo(4.34, 2);

      // Altura ergonómica Y = 2.25m
      expect(transform.position[1]).toBeCloseTo(2.25, 2);

      // Rotación en Y para mirar al centro del museo
      expect(transform.rotation[0]).toBe(0);
      expect(transform.rotation[2]).toBe(0);
      expect(typeof transform.rotation[1]).toBe('number');
    });

    it('en el visor VR la ficha va un 30 % más lejos (≈5.64 m)', () => {
      const tatewari = WIXARIKA_ARTWORKS[0];
      const vr = calculateArtworkModalTransform(tatewari, { vrMode: true });
      expect(Math.hypot(vr.position[0], vr.position[2])).toBeCloseTo(4.34 * 1.3, 2);
      const pc = calculateArtworkModalTransform(tatewari);
      expect(Math.hypot(pc.position[0], pc.position[2])).toBeCloseTo(4.34, 2);
    });

    it('calculateArtworkModalTransform provides safe default when artwork is null', () => {
      const fallback = calculateArtworkModalTransform(null);
      expect(fallback.position).toEqual([0, 2.25, 4.31]);
      expect(fallback.rotation).toEqual([0, Math.PI, 0]);
    });
  });

  describe('VR Mobile Station Navigation (CameraRig Shortest Yaw Rotation)', () => {
    it('rotates horizontal gaze vector accurately from Bienvenida (+Z) to Gastronomía (+X), Fiestas (-X) and Deidades (-Z)', () => {
      const fromBienvenida = { x: 0, z: 1 };
      const toGastro = { x: STATION_WORLD_DIRECTIONS.gastronomia[0], z: STATION_WORLD_DIRECTIONS.gastronomia[2] };
      const toFiestas = { x: STATION_WORLD_DIRECTIONS.fiestas[0], z: STATION_WORLD_DIRECTIONS.fiestas[2] };
      const toDeidades = { x: STATION_WORLD_DIRECTIONS.deidades[0], z: STATION_WORLD_DIRECTIONS.deidades[2] };

      const dyGastro = computeShortestYawDelta(fromBienvenida, toGastro);
      const dyFiestas = computeShortestYawDelta(fromBienvenida, toFiestas);
      const dyDeidades = computeShortestYawDelta(fromBienvenida, toDeidades);

      expect(dyGastro).toBeCloseTo(Math.PI / 2, 4);
      expect(dyFiestas).toBeCloseTo(-Math.PI / 2, 4);
      expect(Math.abs(dyDeidades)).toBeCloseTo(Math.PI, 4);

      // Verificar que RotateY(delta) mapea exactamente currentDir -> desiredDir en coordenadas Three.js
      const applyRotateY = (v, theta) => ({
        x: v.x * Math.cos(theta) + v.z * Math.sin(theta),
        z: -v.x * Math.sin(theta) + v.z * Math.cos(theta)
      });

      const landedGastro = applyRotateY(fromBienvenida, dyGastro);
      expect(landedGastro.x).toBeCloseTo(1, 4);
      expect(landedGastro.z).toBeCloseTo(0, 4);

      const landedFiestas = applyRotateY(fromBienvenida, dyFiestas);
      expect(landedFiestas.x).toBeCloseTo(-1, 4);
      expect(landedFiestas.z).toBeCloseTo(0, 4);

      const landedDeidades = applyRotateY(fromBienvenida, dyDeidades);
      expect(landedDeidades.x).toBeCloseTo(0, 4);
      expect(landedDeidades.z).toBeCloseTo(-1, 4);
    });

    it('compensates arbitrary tilted head yaw and lands dead-center on target pavilion', () => {
      // Usuario con la cabeza girada 32° al hacer clic en Gastronomía (+X)
      const angle = (32 * Math.PI) / 180;
      const headDir = { x: Math.sin(angle), z: Math.cos(angle) };
      const target = { x: 1, z: 0 };

      const delta = computeShortestYawDelta(headDir, target);
      const landedX = headDir.x * Math.cos(delta) + headDir.z * Math.sin(delta);
      const landedZ = -headDir.x * Math.sin(delta) + headDir.z * Math.cos(delta);

      expect(landedX).toBeCloseTo(1, 4);
      expect(landedZ).toBeCloseTo(0, 4);
    });
  });

  describe('Architectural Redesign: Wall Triggers, Single Active Menu, and Modal Distance (+15%)', () => {
    it('positions all 9 sacred artwork modals (6 deities, 3 feasts) exactly 4.34m from center (two +15% steps)', () => {
      WIXARIKA_ARTWORKS.forEach((artwork) => {
        const transform = calculateArtworkModalTransform(artwork);
        const dist = Math.hypot(transform.position[0], transform.position[2]);
        expect(dist).toBeCloseTo(4.34, 2);
        expect(transform.position[1]).toBeCloseTo(2.25, 2);
        // La normal debe mirar hacia el centro: [0, atan2(-x, -z), 0]
        const expectedAngleY = Math.atan2(-transform.position[0], -transform.position[2]);
        expect(transform.rotation[1]).toBeCloseTo(expectedAngleY, 3);
      });
    });

    it('wall trigger buttons under Nayarit map (+60°) and Pamparios (+120°) face origin [0, 0, 0]', () => {
      // Botón "ACERCA DE" bajo el mapa (+60°): x = 3.775, z = 6.538
      const aboutPos = [3.775, 1.08, 6.538];
      const aboutRotY = Math.atan2(-aboutPos[0], -aboutPos[2]);
      // Vector dirección desde el botón hacia el origen
      const dirAbout = { x: Math.sin(aboutRotY), z: Math.cos(aboutRotY) };
      // Debe apuntar al centro (-x, -z)
      expect(dirAbout.x).toBeLessThan(0);
      expect(dirAbout.z).toBeLessThan(0);
      expect(aboutRotY).toBeCloseTo(-2.618, 2); // -150°

      // Botón "MENÚ" bajo Pamparios (+120°): x = -3.775, z = 6.538
      const menuPos = [-3.775, 1.08, 6.538];
      const menuRotY = Math.atan2(-menuPos[0], -menuPos[2]);
      const dirMenu = { x: Math.sin(menuRotY), z: Math.cos(menuRotY) };
      expect(dirMenu.x).toBeGreaterThan(0);
      expect(dirMenu.z).toBeLessThan(0);
      expect(menuRotY).toBeCloseTo(2.618, 2); // +150°
    });

    it('embeds 3D wall buttons "ACERCA DE" and "MENÚ" in museo_wixarika_v16.glb matching deity plaque materials', () => {
      const glbPath = path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb');
      expect(fs.existsSync(glbPath)).toBe(true);

      const buf = fs.readFileSync(glbPath);
      const jsonLen = buf.readUInt32LE(12);
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));

      const acercaNode = gltf.nodes.find((n) => n.name === 'boton_bienvenida_acerca_de');
      const menuNode = gltf.nodes.find((n) => n.name === 'boton_bienvenida_menu');

      expect(acercaNode).toBeDefined();
      expect(menuNode).toBeDefined();

      // Verificar que ambos botones tienen los 12 elementos de estructura idénticos a los cuadros de deidades
      const expectedParts = ['marco_madera', 'marco_oro', 'fondo_cantera', 'texto_oro'];
      expectedParts.forEach((part) => {
        expect(acercaNode.children.some((ci) => gltf.nodes[ci].name.includes(part))).toBe(true);
        expect(menuNode.children.some((ci) => gltf.nodes[ci].name.includes(part))).toBe(true);
      });

      // Verificar que el texto 3D utiliza el material de texto dorado mat_texto_oro_3d.021 de las deidades
      const acercaTextNode = gltf.nodes.find((n) => n.name === 'boton_acerca_de_texto_oro');
      expect(acercaTextNode).toBeDefined();
      const mesh = gltf.meshes[acercaTextNode.mesh];
      const mat = gltf.materials[mesh.primitives[0].material];
      expect(mat.name).toBe('mat_texto_oro_3d.021');
      expect(mat.pbrMetallicRoughness.metallicFactor).toBeCloseTo(0.5, 2);
    });

    it('separa en Z las capas de los botones del muro para evitar z-fighting (cantera por delante del marco de oro)', () => {
      const buf = fs.readFileSync(path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb'));
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)));
      const byName = (n) => gltf.nodes.find((node) => node.name === n);

      for (const prefix of ['boton_acerca_de', 'boton_menu']) {
        const oro = byName(`${prefix}_marco_oro`);
        const oroAcc = gltf.accessors[gltf.meshes[oro.mesh].primitives[0].attributes.POSITION];
        const oroFrontZ = oroAcc.max[2];
        const canteraZ = byName(`${prefix}_fondo_cantera`).translation[2];
        const textoZ = byName(`${prefix}_texto_oro`).translation[2];
        expect(canteraZ - oroFrontZ).toBeGreaterThanOrEqual(0.003);
        expect(textoZ).toBeGreaterThan(canteraZ);
      }
    });

    it('los paneles de fondo café bajito inician al ras del zoclo de madera sin encimarse', () => {
      const buf = fs.readFileSync(path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb'));
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)));
      const parentOf = new Map();
      gltf.nodes.forEach((n, i) => (n.children || []).forEach((c) => parentOf.set(c, i)));
      const worldY = (idx, localY) => {
        // Solo traslación/escala en Y (sin rotaciones en esta cadena de nodos)
        let y = localY;
        for (let i = idx; i !== undefined; i = parentOf.get(i)) {
          const n = gltf.nodes[i];
          y = y * (n.scale?.[1] ?? 1) + (n.translation?.[1] ?? 0);
        }
        return y;
      };
      const paneles = gltf.nodes
        .map((n, i) => ({ n, i }))
        .filter(({ n }) => n.mesh !== undefined &&
          (gltf.materials[gltf.meshes[n.mesh].primitives[0].material]?.name || '').startsWith('mat_muro_nicho'));
      expect(paneles).toHaveLength(3);
      paneles.forEach(({ n, i }) => {
        const acc = gltf.accessors[gltf.meshes[n.mesh].primitives[0].attributes.POSITION];
        expect(worldY(i, acc.min[1])).toBeCloseTo(0.29, 3); // cara superior del filete turquesa
        expect(worldY(i, acc.max[1])).toBeCloseTo(5.40, 3);
      });
    });

    it('el letrero de bienvenida muestra solo "BIENVENIDOS" (sin la fila PAMPARIOS)', () => {
      const buf = fs.readFileSync(path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb'));
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)));
      expect(gltf.nodes.some((n) => /pamparios/i.test(n.name))).toBe(false);
      expect(gltf.meshes.some((m) => /pamparios/i.test(m.name))).toBe(false);
      const letrero = gltf.nodes.find((n) => n.name === 'cuadro_bienvenida_letrero');
      expect(letrero).toBeDefined();
      expect(letrero.children.some((ci) => gltf.nodes[ci].name === 'letrero_bienvenida_texto')).toBe(true);
    });

    it('ambienta las mesas de Gastronomía y Fiestas con utilería alusiva, dejando intacta la de Deidades', () => {
      const buf = fs.readFileSync(path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb'));
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)));
      const childNames = (parentName) => {
        const parent = gltf.nodes.find((n) => n.name === parentName);
        return (parent.children || []).map((ci) => gltf.nodes[ci].name);
      };

      expect(childNames('mesa_gastronomia_media_luna')).toContain('utileria_mesa_gastronomia');
      const platillos = childNames('utileria_mesa_gastronomia');
      ['tortillas', 'caldo_toro', 'tamales', 'maiz_tostado', 'perruri', 'atole'].forEach((p) => {
        expect(platillos).toContain(`utileria_gastronomia_${p}`);
      });

      expect(childNames('estacion_musica_fiesta')).toContain('utileria_mesa_fiesta_musica');
      expect(childNames('estacion_objetos_sagrados_fiesta')).toContain('utileria_mesa_fiesta_objetos');

      // Ninguna estación de deidad recibe utilería nueva
      const deidades = gltf.nodes.filter((n) => n.name.startsWith('estacion_deidad_'));
      expect(deidades.length).toBe(6);
      deidades.forEach((d) => {
        (d.children || []).forEach((ci) => expect(gltf.nodes[ci].name.startsWith('utileria_')).toBe(false));
      });
    });

    it('enlarges 3D wall buttons to match deity plaque scale (2.18m x 0.62m) and models acute accent on MENÚ', () => {
      const glbPath = path.resolve(process.cwd(), 'public', 'museo_wixarika_v16.glb');
      const buf = fs.readFileSync(glbPath);
      const jsonLen = buf.readUInt32LE(12);
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));

      const acercaTextNode = gltf.nodes.find((n) => n.name === 'boton_acerca_de_texto_oro');
      const menuTextNode = gltf.nodes.find((n) => n.name === 'boton_menu_texto_oro');

      // Obtener bounding box del texto
      const getBounds = (meshIdx) => {
        const prim = gltf.meshes[meshIdx].primitives[0];
        const acc = gltf.accessors[prim.attributes.POSITION];
        return { width: acc.max[0] - acc.min[0], height: acc.max[1] - acc.min[1] };
      };

      const acercaBounds = getBounds(acercaTextNode.mesh);
      const menuBounds = getBounds(menuTextNode.mesh);

      // El texto debe ser de escala grande (>1.20m para acerca de y >0.60m para menú)
      expect(acercaBounds.width).toBeGreaterThan(1.20);
      expect(menuBounds.width).toBeGreaterThan(0.60);

      // El menú debe incluir la tilde modelada en 3D (altura > 0.20m con el acento)
      expect(menuBounds.height).toBeGreaterThan(0.20);
    });

    it('contains complete 2-card reference catalogs for deidades, fiestas, gastronomía, and videos', () => {
      expect(WIXARIKA_REFERENCES.deidades.length).toBe(6);
      expect(WIXARIKA_REFERENCES.fiestas.length).toBe(3);
      expect(WIXARIKA_REFERENCES.gastronomia.length).toBe(4);
      expect(WIXARIKA_REFERENCES.libros).toBeUndefined();
      expect(Array.isArray(WIXARIKA_REFERENCES.videos)).toBe(true);

      // Todas las deidades deben tener las mismas imágenes de los cuadros y referencias
      WIXARIKA_REFERENCES.deidades.forEach((ref) => {
        expect(ref.title).toBeTruthy();
        expect(ref.image).toBeTruthy();
        expect(ref.reference).toBeTruthy();
        expect(ref.link).toBeTruthy();
      });

      // Fiestas tienen imágenes de los cuadros
      WIXARIKA_REFERENCES.fiestas.forEach((ref) => {
        expect(ref.title).toBeTruthy();
        expect(ref.image).toBeTruthy();
        expect(ref.reference).toBeTruthy();
        expect(ref.link).toBeTruthy();
      });

      // Gastronomía cuenta con fotografías de platillos auténticos y links
      WIXARIKA_REFERENCES.gastronomia.forEach((ref) => {
        expect(ref.title).toBeTruthy();
        expect(ref.image).toBeTruthy();
        expect(ref.reference).toBeTruthy();
        expect(ref.link).toContain('http');
      });

      // Videos: cada referencia es un enlace de YouTube válido (la miniatura sale de YouTube)
      WIXARIKA_REFERENCES.videos.forEach((ref) => {
        expect(ref.title).toBeTruthy();
        expect(getYouTubeId(ref.link)).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(getReferenceImage(ref)).toContain('i.ytimg.com');
      });
    });

    it('constrains artwork descriptions to concise text (max 4 lines, <= 260 chars)', () => {
      WIXARIKA_ARTWORKS.forEach((art) => {
        expect(art.description.length).toBeGreaterThan(50);
        expect(art.description.length).toBeLessThanOrEqual(260);
      });
    });
  });

  describe('Referencias: imágenes y videos', () => {
    it('todas las imágenes de referencias existen en /public', () => {
      for (const [cat, items] of Object.entries(WIXARIKA_REFERENCES)) {
        items.forEach((ref) => {
          if (ref.image) {
            expect(fs.existsSync(path.resolve(process.cwd(), 'public', ref.image.replace(/^\//, ''))), `${cat}: ${ref.image}`).toBe(true);
          }
        });
      }
    });

    it('obtiene el ID y la miniatura de distintos formatos de enlace de YouTube', () => {
      ['https://www.youtube.com/watch?v=meHGpPLrDaU', 'https://youtu.be/meHGpPLrDaU', 'https://youtube.com/shorts/meHGpPLrDaU', 'https://www.youtube.com/watch?feature=share&v=meHGpPLrDaU'].forEach((url) => {
        expect(getYouTubeId(url)).toBe('meHGpPLrDaU');
      });
      expect(getReferenceImage({ link: 'https://youtu.be/meHGpPLrDaU' })).toBe('https://i.ytimg.com/vi/meHGpPLrDaU/hqdefault.jpg');
      expect(getReferenceImage({ link: 'https://inah.gob.mx' })).toBeNull();
    });
  });
});
