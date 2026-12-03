/**
 * Fuentes del museo (APA 7). Todas se verificaron abriendo el enlace: cargan sin muro de pago y su
 * contenido respalda lo que se afirma en las fichas. No se usan wikis ni libros solo impresos.
 *
 * - `cita`: cita en el texto (autor y año). Bajo la foto de cada ficha se muestra con la página del PDF
 *   en que se basa el texto: "Chapela (2021, p. 10)".
 * - `apa`: referencia completa en APA 7.
 * - `url`: enlace que abre el botón "Ver fuente" (debe funcionar). Si la referencia lleva DOI y el DOI
 *   no resuelve, `url` apunta a la copia oficial que sí abre.
 * - `cover`: portada de la fuente (primera página del documento) o miniatura del video.
 *
 * Los textos 3D usan solo caracteres Latin-1 (sin comillas tipográficas ni emojis): troika descargaría
 * otra fuente y el texto no aparecería sin internet.
 */
export const SOURCES = {
  rodriguez2018: {
    cita: 'Rodríguez Zariñán (2018)',
    apa:
      'Rodríguez Zariñán, N. N. (2018). De la Madre Águila Joven a la Madre Maíz. Acercamiento a la noción huichola de deidad a través de la noción huichola de persona [Tesis de maestría, Universidad Nacional Autónoma de México]. Repositorio de la DGB UNAM.',
    url: 'https://ru.dgb.unam.mx/bitstream/20.500.14330/TES01000782187/3/0782187.pdf',
    cover: '/referencias/rodriguez2018.jpg'
  },
  pacheco2016: {
    cita: 'Pacheco Bribiesca (2016)',
    apa:
      'Pacheco Bribiesca, R. C. (2016). La navegación del tambor y el vuelo de los niños: complejidad ritual huichol [Tesis de doctorado, Universidad Nacional Autónoma de México]. Repositorio de la DGB UNAM.',
    url: 'https://ru.dgb.unam.mx/bitstream/20.500.14330/TES01000742418/3/0742418.pdf',
    cover: '/referencias/pacheco2016.jpg'
  },
  chapela2021: {
    cita: 'Chapela (2021)',
    apa: 'Chapela, L. M. (2021). Los Wixaritari. Instituto Nacional de los Pueblos Indígenas.',
    url: 'https://www.gob.mx/cms/uploads/attachment/file/650298/Libro-Los-Wikaritari-Luz-Maria-Chapela-INPI.pdf',
    cover: '/referencias/chapela2021.jpg'
  },
  huerta2023: {
    cita: 'Huerta Caballero (2023)',
    apa: 'Huerta Caballero, H. A. (2023). Relatos de los wixaritari. Instituto Nacional de los Pueblos Indígenas.',
    url: 'https://www.gob.mx/cms/uploads/attachment/file/798406/Libro-Relatos-de-los-wixaritari.pdf',
    cover: '/referencias/huerta2023.jpg'
  },
  quinonez2019: {
    cita: 'Quiñonez Tapia et al. (2019)',
    apa:
      'Quiñonez Tapia, F., Vargas-Garduño, M. L. y Soltero Avelar, R. (2019). El wixárika con diabetes mellitus y sus vínculos con los alimentos. Revista Española de Nutrición Comunitaria, 25(1), 18-22. https://doi.org/10.14642/RENC.2019.25.1.5270',
    // El DOI redirige a una página que ya no existe: el botón abre la copia oficial de la revista
    url: 'https://www.renc.es/imagenes/auxiliar/files/NUTRICION_COMUNITARIA_1-2019_articulo_3.pdf',
    cover: '/referencias/quinonez2019.jpg'
  },
  defensamx2022: {
    cita: 'Defensamx (2022)',
    apa: 'Defensamx. (2022, 1 de marzo). Nuestras Raíces "Nayarit: Ceremonia Wixarika del tambor" [Video]. YouTube.',
    url: 'https://youtu.be/inUzeIlj9P0',
    youtubeId: 'inUzeIlj9P0'
  },
  aztecanoticias2025: {
    cita: 'Azteca Noticias (2025)',
    apa:
      'Azteca Noticias. (2025, 2 de enero). Los Wixárika, un pueblo lleno de magia que conserva tradiciones ancestrales: ¿Qué es el ojo de Dios? [Video]. YouTube.',
    url: 'https://youtu.be/zR0z1gkvVHA',
    youtubeId: 'zR0z1gkvVHA'
  },
  netojr2021: {
    cita: 'Neto Jr Chino Oficial (2021)',
    apa: 'Neto Jr Chino Oficial. (2021, 16 de marzo). Música tradicional wixárika | Wixárika | Wirikuta [Video]. YouTube.',
    url: 'https://youtu.be/DahwRdDXiTQ',
    youtubeId: 'DahwRdDXiTQ'
  }
};

/**
 * Fuentes y páginas que respaldan el texto de cada ficha (cuadro o platillo), en orden de importancia.
 * Las páginas son las impresas en el documento (no las del visor de PDF). El detalle de qué fragmento
 * se parafraseó en cada ficha está en el documento "Fuentes y paráfrasis del Museo Virtual Wixárika".
 */
export const ARTWORK_CITATIONS = {
  deidad_tatewari: [['rodriguez2018', '24'], ['chapela2021', '10']],
  deidad_tayau: [['chapela2021', '56, 64'], ['rodriguez2018', '45']],
  deidad_kauyumari: [['rodriguez2018', '83'], ['huerta2023', '1, 3']],
  deidad_takutsi: [['chapela2021', '51'], ['rodriguez2018', '45']],
  deidad_niwetsika: [['rodriguez2018', '45, 99-100']],
  deidad_haramara: [['chapela2021', '6'], ['rodriguez2018', '45']],
  fiesta_namawita: [['pacheco2016', '16'], ['rodriguez2018', '99']],
  fiesta_tatei: [['pacheco2016', '16']],
  fiesta_hikuri: [['rodriguez2018', '121']],
  gastro_tortillas: [['quinonez2019', '19']],
  gastro_tamales: [['quinonez2019', '19']],
  gastro_atole: [['quinonez2019', '19'], ['chapela2021', '19'], ['rodriguez2018', '119']],
  gastro_maiz_tostado: [['quinonez2019', '19']],
  // Texto: Chapela (pp. 29 y 46). Foto: cuadro del video de Azteca Noticias en el minuto 0:29
  bienvenida_ojo_de_dios: [['chapela2021', '29, 46'], ['aztecanoticias2025', '0:29']]
};

/** Solo los identificadores de las fuentes de cada ficha. */
export const ARTWORK_SOURCES = Object.fromEntries(
  Object.entries(ARTWORK_CITATIONS).map(([artworkId, list]) => [artworkId, list.map(([id]) => id)])
);

/** Fuentes que aparecen en la sección Referencias, por categoría. */
export const REFERENCES_BY_CATEGORY = {
  deidades: ['rodriguez2018', 'chapela2021', 'huerta2023'],
  fiestas: ['pacheco2016', 'rodriguez2018'],
  gastronomia: ['quinonez2019', 'chapela2021', 'rodriguez2018'],
  videos: ['defensamx2022', 'aztecanoticias2025', 'netojr2021']
};

/**
 * Cita en el texto con página (APA 7): "Chapela (2021, p. 10)" o "Chapela (2021, pp. 56, 64)".
 * En videos se usa el minuto en lugar de la página: "Azteca Noticias (2025, 0:29)".
 */
export function citeWithPages(id, pages = '') {
  const cita = SOURCES[id]?.cita;
  if (!cita) return '';
  if (!pages) return cita;
  if (/^\d+:\d{2}$/.test(pages)) return cita.replace(/\)$/, `, ${pages})`);
  const plural = /[-,]/.test(pages);
  return cita.replace(/\)$/, `, ${plural ? 'pp.' : 'p.'} ${pages})`);
}

/** Une citas en el texto con "y" (sin punto y coma): "A (2018), B (2021) y C (2019)". */
export function joinCitations(ids = []) {
  const citas = ids
    .map((item) => (Array.isArray(item) ? citeWithPages(item[0], item[1]) : SOURCES[item]?.cita))
    .filter(Boolean);
  if (citas.length <= 1) return citas[0] || '';
  return `${citas.slice(0, -1).join(', ')} y ${citas[citas.length - 1]}`;
}

/** Etiqueta bajo la foto de una ficha, p. ej. "Fuentes: Chapela (2021, p. 6) y Rodríguez Zariñán (2018, p. 45)". */
export function artworkSourceLabel(artworkId) {
  const list = ARTWORK_CITATIONS[artworkId] || [];
  if (!list.length) return '';
  return `${list.length > 1 ? 'Fuentes' : 'Fuente'}: ${joinCitations(list)}`;
}

/** Dominio legible de un enlace (para el aviso de salida). */
export function linkDomain(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host === 'youtu.be' ? 'youtube.com' : host;
  } catch {
    return url;
  }
}
