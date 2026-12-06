import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TUTORIAL_2D_MOUSE_STEPS, TUTORIAL_2D_TOUCH_STEPS } from './Tutorial2D.jsx';
import { VR_TUTORIAL_STEPS } from './wixarika/WixarikaVRTutorialPanel.jsx';
import { VIDEO_UNAVAILABLE_MSG } from './wixarika/WixarikaVRVideoPlayer.jsx';
import { VR_TEXT_COLOR } from './wixarika/VRText.jsx';
import { HOVER_BLUE } from './wixarika/ButtonShadow.jsx';

const readGlb = () => fs.readFileSync(path.resolve('public', 'museo_wixarika_v16.glb'));
const readGltf = (buf = readGlb()) => JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)));

describe('Pendientes del equipo (revisión de la app)', () => {
  it('tutoriales mínimos: pocas frases y cortas, para entrar sin leer mucho', () => {
    for (const steps of [TUTORIAL_2D_MOUSE_STEPS, TUTORIAL_2D_TOUCH_STEPS, VR_TUTORIAL_STEPS]) {
      expect(steps.length).toBeLessThanOrEqual(4);
      steps.forEach((line) => expect(line.split(' ').length).toBeLessThanOrEqual(9));
    }
    expect(VR_TUTORIAL_STEPS).toHaveLength(3);
    // En VR se menciona que también se puede usar el botón del visor
    expect(VR_TUTORIAL_STEPS.some((l) => /botón del visor/i.test(l))).toBe(true);
  });

  it('sin internet el video muestra un aviso neutro, no un error técnico', () => {
    expect(VIDEO_UNAVAILABLE_MSG.toLowerCase()).not.toContain('error');
    expect(VIDEO_UNAVAILABLE_MSG.toLowerCase()).not.toContain('no se pudo');
  });

  it('texto negro en el visor y resaltado azul de lo seleccionado', () => {
    expect(VR_TEXT_COLOR).toBe('#000000');
    expect(HOVER_BLUE).toMatch(/^#2563eb$/i);
  });

  it('GLB: placas de deidades y fiestas con brillo y más gruesas; logos con brillo', () => {
    const gltf = readGltf();
    const placas = gltf.nodes.filter((n) => /^placa_(deidad|fiesta)_/.test(n.name));
    expect(placas).toHaveLength(9);
    placas.forEach((p) => {
      expect(p.scale[2]).toBeGreaterThan(p.scale[0] * 2); // el doble de grosor
      expect(p.scale[1]).toBeGreaterThan(p.scale[0]); // más altas
      const mats = p.children.map((c) => gltf.nodes[c]).filter((k) => k.mesh !== undefined)
        .map((k) => gltf.materials[gltf.meshes[k.mesh].primitives[0].material].name);
      expect(mats).toContain('mat_placa_cantera_brillo');
      expect(mats).toContain('mat_placa_texto_oro_brillo');
    });
    const logos = gltf.materials.filter((m) => /^mat_logo_(itt|cecan|solon_arguello)_bienvenida$/.test(m.name));
    expect(logos).toHaveLength(3);
    logos.forEach((m) => {
      expect(m.emissiveTexture).toBeDefined();
      expect(m.emissiveFactor[0]).toBeGreaterThan(0);
    });
  });

  it('Bienvenida: el ojo de Dios abre su ficha, muestra la ilustración de Chapela y cita sus páginas', async () => {
    const glb = readGlb();
    const gltf = readGltf(glb);
    const byName = (n) => gltf.nodes.find((node) => node.name === n);
    expect(gltf.nodes.some((n) => /mapa_nayarit/.test(n.name))).toBe(false);
    const station = byName('cuadro_bienvenida_ojo_de_dios');
    const childNames = (station.children || []).map((i) => gltf.nodes[i].name);
    expect(childNames).toContain('lienzo_ojo_de_dios_bienvenida');
    expect(childNames).not.toContain('logo_cecan_bienvenida'); // el logo no abre la ficha
    const { WIXARIKA_WELCOME_PIECES } = await import('./wixarika/wixarikaArtworksData.js');
    const { artworkSourceLabel } = await import('./wixarika/referencesData.js');
    expect(WIXARIKA_WELCOME_PIECES.map((p) => p.stationName)).toEqual(['cuadro_bienvenida_ojo_de_dios']);
    expect(artworkSourceLabel('bienvenida_ojo_de_dios')).toBe(
      'Fuente: Chapela (2021, pp. 10, 29, 46)'
    );
    const lienzo = byName('lienzo_ojo_de_dios_bienvenida');
    const lienzoPrimitiva = gltf.meshes[lienzo.mesh].primitives[0];
    // Los cuadros gemelos de Bienvenida tienen el mismo espacio interior.
    const panelGemelo = gltf.meshes[byName('letrero_bienvenida_fondo_cantera').mesh].primitives[0];
    const marcoInterior = gltf.accessors[panelGemelo.attributes.POSITION];
    const ilustracion = gltf.accessors[lienzoPrimitiva.attributes.POSITION];
    expect(ilustracion.min.slice(0, 2)).toEqual(marcoInterior.min.slice(0, 2));
    expect(ilustracion.max.slice(0, 2)).toEqual(marcoInterior.max.slice(0, 2));
    const material = gltf.materials[lienzoPrimitiva.material];
    const textura = gltf.textures[material.pbrMetallicRoughness.baseColorTexture.index];
    const vista = gltf.bufferViews[gltf.images[textura.source].bufferView];
    // El bloque binario sigue a la cabecera GLB y al bloque JSON, cada bloque con su cabecera.
    const inicio = 12 + 8 + glb.readUInt32LE(12) + 8 + vista.byteOffset;
    const imagen = fs.readFileSync(path.resolve('public', 'texturas', 'ojo_de_dios_bienvenida.jpg'));
    expect(glb.subarray(inicio, inicio + vista.byteLength).equals(imagen)).toBe(true);
  });

  it('botones de pared: mismo botón que el resto, con "Referencias" y "Menú"', async () => {
    const gltf = readGltf();
    expect(gltf.nodes.some((n) => n.name === 'boton_bienvenida_acerca_de')).toBe(true);
    const { WALL_BUTTONS } = await import('./wixarika/WixarikaWallButtons.jsx');
    expect(WALL_BUTTONS.map((b) => b.label)).toEqual(['Referencias', 'Menú']);
    WALL_BUTTONS.forEach((b) => expect(gltf.nodes.some((n) => n.name === b.anchor)).toBe(true));
  });
});

describe('Paneles dibujados encima: también se seleccionan primero', () => {
  it('las intersecciones de un panel (menú/ficha) van antes que las de la sala, aunque estén más lejos', async () => {
    const THREE = await import('three');
    const { prioritizeOnTopHits } = await import('./DrawOnTop.jsx');
    const panel = new THREE.Group();
    panel.userData.drawOnTop = true;
    const boton = new THREE.Mesh();
    panel.add(boton);
    const mesa = new THREE.Mesh();
    const hits = [
      { object: mesa, distance: 4.2 },
      { object: boton, distance: 4.34 }
    ];
    const ordered = prioritizeOnTopHits(hits);
    expect(ordered[0].object).toBe(boton);
    expect(ordered[1].object).toBe(mesa);
    // Sin paneles, el orden por distancia no cambia
    expect(prioritizeOnTopHits([hits[0]])).toEqual([hits[0]]);
  });
});

describe('Acerca de: manual de uso', () => {
  it('el manual reutiliza los pasos de los tutoriales y solo usa caracteres que la fuente 3D ya trae', async () => {
    const { MANUAL_TOUCH_LINE } = await import('./wixarika/WixarikaWelcomeDashboard.jsx');
    const lines = [...TUTORIAL_2D_MOUSE_STEPS, MANUAL_TOUCH_LINE, ...VR_TUTORIAL_STEPS];
    // Nada fuera de Latin-1 (p. ej. "•" obligaba a descargar otra fuente y el texto no aparecía)
    lines.forEach((l) => expect([...l].every((ch) => ch.charCodeAt(0) <= 0xff)).toBe(true));
    expect(VR_TUTORIAL_STEPS.some((l) => /botón del visor/i.test(l))).toBe(true);
  });
});

describe('Tutorial del visor con íconos', () => {
  it('cada paso tiene su ícono de Lucide', async () => {
    const { VR_TUTORIAL_ICONS } = await import('./wixarika/WixarikaVRTutorialPanel.jsx');
    const { LUCIDE_SVG_PATHS } = await import('./wixarika/LucideVRIcon.jsx');
    expect(VR_TUTORIAL_ICONS).toHaveLength(VR_TUTORIAL_STEPS.length);
    VR_TUTORIAL_ICONS.forEach((name) => expect(LUCIDE_SVG_PATHS[name]).toBeDefined());
  });
});

describe('Videos del tutorial (2D y VR)', () => {
  it('cada paso de 2D y VR tiene su archivo mp4 y poster en public/', async () => {
    const { TUTORIAL_2D_MOUSE_VIDEOS, TUTORIAL_2D_TOUCH_VIDEOS } = await import('./Tutorial2D.jsx');
    const { VR_TUTORIAL_VIDEOS } = await import('./wixarika/WixarikaVRTutorialPanel.jsx');

    expect(TUTORIAL_2D_MOUSE_VIDEOS).toHaveLength(TUTORIAL_2D_MOUSE_STEPS.length);
    expect(TUTORIAL_2D_TOUCH_VIDEOS).toHaveLength(TUTORIAL_2D_TOUCH_STEPS.length);
    expect(VR_TUTORIAL_VIDEOS).toHaveLength(VR_TUTORIAL_STEPS.length);

    const allMedia = [...TUTORIAL_2D_MOUSE_VIDEOS, ...TUTORIAL_2D_TOUCH_VIDEOS, ...VR_TUTORIAL_VIDEOS];
    allMedia.forEach(({ src, poster }) => {
      [src, poster].forEach((file) => {
        expect(file).toBeTruthy();
        const abs = path.resolve(process.cwd(), 'public', file.replace(/^\.\//, ''));
        expect(fs.existsSync(abs), file).toBe(true);
        const size = fs.statSync(abs).size;
        expect(size).toBeGreaterThan(1024);
        expect(size).toBeLessThan(25 * 1024 * 1024);
      });
    });
  });

  it('Tutorial2D renderiza un video en silencio y bucle por cada paso', async () => {
    const React = await import('react');
    const { act } = React;
    const { createRoot } = await import('react-dom/client');
    const { Tutorial2D, TUTORIAL_2D_TOUCH_VIDEOS, TUTORIAL_2D_MOUSE_VIDEOS } = await import('./Tutorial2D.jsx');

    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const originalMatchMedia = window.matchMedia;

    for (const fine of [true, false]) {
      window.matchMedia = () => ({ matches: fine });
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);
      act(() => root.render(React.createElement(Tutorial2D, { onClose: () => {} })));

      const expected = fine ? TUTORIAL_2D_MOUSE_VIDEOS : TUTORIAL_2D_TOUCH_VIDEOS;
      const videos = [...container.querySelectorAll('video')];
      expect(videos).toHaveLength(expected.length);
      videos.forEach((v, idx) => {
        expect(v.getAttribute('src')).toBe(expected[idx].src);
        expect(v.getAttribute('poster')).toBe(expected[idx].poster);
        expect(v.muted).toBe(true);
        expect(v.loop).toBe(true);
        expect(v.playsInline || v.hasAttribute('playsinline')).toBe(true);
      });

      act(() => root.unmount());
      container.remove();
    }

    window.matchMedia = originalMatchMedia;
  });
});

describe('Referencias APA 7 verificadas', () => {
  it('cada ficha tiene fuentes existentes y su etiqueta "Fuente: Autor (año, p. X)"', async () => {
    const { SOURCES, ARTWORK_SOURCES, artworkSourceLabel } = await import('./wixarika/referencesData.js');
    const { WIXARIKA_ARTWORKS, WIXARIKA_GASTRONOMY_DISHES, WIXARIKA_WELCOME_PIECES } = await import('./wixarika/wixarikaArtworksData.js');
    [...WIXARIKA_ARTWORKS, ...WIXARIKA_GASTRONOMY_DISHES, ...WIXARIKA_WELCOME_PIECES].forEach((a) => {
      const ids = ARTWORK_SOURCES[a.id];
      expect(ids && ids.length).toBeGreaterThan(0);
      ids.forEach((id) => expect(SOURCES[id]).toBeDefined());
      const label = artworkSourceLabel(a.id);
      expect(label).toMatch(/^Fuentes?: .+\((19|20)\d{2}, (pp?\. [\d, -]+|\d+:\d{2})\)$/);
      expect(label).not.toMatch(/;/);
    });
  });

  it('no se usan fuentes anteriores a 2016 (Lumholtz 1900 retirada)', async () => {
    const { SOURCES, citeWithPages } = await import('./wixarika/referencesData.js');
    expect(SOURCES.lumholtz1900).toBeUndefined();
    Object.values(SOURCES).forEach((src) => {
      expect(Number(src.cita.match(/\((\d{4})\)$/)[1])).toBeGreaterThanOrEqual(2016);
    });
    expect(citeWithPages('chapela2021', '10')).toBe('Chapela (2021, p. 10)');
    expect(citeWithPages('chapela2021', '56, 64')).toBe('Chapela (2021, pp. 56, 64)');
    expect(citeWithPages('aztecanoticias2025', '0:29')).toBe('Azteca Noticias (2025, 0:29)');
  });

  it('las fuentes usan enlaces https, APA sin ";" ni guiones largos y solo caracteres Latin-1', async () => {
    const { SOURCES } = await import('./wixarika/referencesData.js');
    Object.values(SOURCES).forEach((src) => {
      expect(src.url).toMatch(/^https:\/\//);
      expect(src.cita).toMatch(/\((19|20)\d{2}\)$/);
      [src.apa, src.cita].forEach((t) => {
        expect(t).not.toMatch(/[;–—]/);
        expect([...t].every((ch) => ch.charCodeAt(0) <= 0xff)).toBe(true);
      });
    });
  });
});
