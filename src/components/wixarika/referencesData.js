/**
 * Fuentes del museo (APA 7). Todas se verificaron abriendo el enlace: cargan sin muro de pago y su
 * contenido respalda lo que se afirma en las fichas. No se usan wikis ni libros solo impresos.
 *
 * - `cita`: cita en el texto (autor y año), la que se muestra bajo la foto de cada ficha.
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
  lumholtz1900: {
    cita: 'Lumholtz (1900)',
    apa:
      'Lumholtz, C. (1900). Symbolism of the Huichol Indians (Memoirs of the American Museum of Natural History, Vol. 3, Pt. 1). American Museum of Natural History.',
    url: 'https://archive.org/details/symbolismofhuich00lumh',
    cover: '/referencias/lumholtz1900.jpg'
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

/** Fuentes que respaldan la información de cada ficha (cuadro o platillo), en orden de importancia. */
export const ARTWORK_SOURCES = {
  deidad_tatewari: ['rodriguez2018', 'chapela2021'],
  deidad_tayau: ['lumholtz1900', 'rodriguez2018'],
  deidad_kauyumari: ['rodriguez2018', 'huerta2023'],
  deidad_takutsi: ['lumholtz1900', 'rodriguez2018'],
  deidad_niwetsika: ['rodriguez2018', 'huerta2023'],
  deidad_haramara: ['chapela2021', 'rodriguez2018'],
  fiesta_namawita: ['pacheco2016', 'rodriguez2018'],
  fiesta_tatei: ['pacheco2016'],
  fiesta_hikuri: ['rodriguez2018'],
  gastro_tortillas: ['quinonez2019'],
  gastro_tamales: ['quinonez2019'],
  gastro_atole: ['quinonez2019', 'chapela2021', 'lumholtz1900'],
  gastro_maiz_tostado: ['quinonez2019']
};

/** Fuentes que aparecen en la sección Referencias, por categoría. */
export const REFERENCES_BY_CATEGORY = {
  deidades: ['rodriguez2018', 'chapela2021', 'huerta2023', 'lumholtz1900'],
  fiestas: ['pacheco2016', 'rodriguez2018'],
  gastronomia: ['quinonez2019', 'chapela2021', 'lumholtz1900'],
  videos: ['defensamx2022', 'aztecanoticias2025', 'netojr2021']
};

/** Une citas en el texto con "y" (sin punto y coma): "A (2018), B (2021) y C (1900)". */
export function joinCitations(ids = []) {
  const citas = ids.map((id) => SOURCES[id]?.cita).filter(Boolean);
  if (citas.length <= 1) return citas[0] || '';
  return `${citas.slice(0, -1).join(', ')} y ${citas[citas.length - 1]}`;
}

/** Texto de la etiqueta bajo la foto de una ficha, p. ej. "Fuente: Chapela (2021) y Rodríguez Zariñán (2018)". */
export function artworkSourceLabel(artworkId) {
  const ids = ARTWORK_SOURCES[artworkId] || [];
  if (!ids.length) return '';
  return `${ids.length > 1 ? 'Fuentes' : 'Fuente'}: ${joinCitations(ids)}`;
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
