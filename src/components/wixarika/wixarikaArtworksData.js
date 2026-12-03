import * as THREE from 'three';
import { ARTWORK_SOURCES } from './referencesData.js';

/**
 * Acervo Cultural de los 9 Cuadros Sagrados del Museo Wixárika
 * 6 Deidades Primordiales y 3 Fiestas Tradicionales del Kalihuey
 * Fuentes: Instituto Nacional de Antropología e Historia (INAH) e INPI
 */

/**
 * Piezas de la sala de Bienvenida que también abren su ficha (fuera de los 9 cuadros sagrados).
 * La foto es un cuadro del video de Azteca Noticias (2025, 0:29), una de las referencias del museo.
 */
export const WIXARIKA_WELCOME_PIECES = [
  {
    id: 'bienvenida_ojo_de_dios',
    order: 1,
    stationName: 'cuadro_bienvenida_ojo_de_dios',
    canvasNodeName: 'lienzo_ojo_de_dios_bienvenida',
    stationPosition: [3.87, 2.28, 6.703],
    category: 'Objeto Sagrado',
    alias: 'Tsikuri',
    title: 'OJO DE DIOS',
    nativeName: 'Tsikuri',
    subtitle: 'MIRILLA DE LOS DIOSES',
    image: '/texturas/ojo_de_dios_bienvenida.jpg',
    matcher: (name) => name.includes('ojo_de_dios'),
    sourceIds: ARTWORK_SOURCES['bienvenida_ojo_de_dios'],
    keywords: [
      'Estambre sobre una cruz de varas',
      'Al centro, un nierika',
      'Protege a los niños'
    ],
    description:
      'El ojo de Dios (tsikuri) se hace enrollando estambre de colores sobre una cruz de varas y dejando un hueco al centro. Ese hueco es un nierika: una mirilla por la que los dioses se asoman a la tierra. El mara\'akame lo coloca sobre la cabeza de los niños pequeños para presentarlos a los dioses, que desde entonces los protegen.'
  }
];

export const WIXARIKA_ARTWORKS = [
  // =========================================================================
  // 1. LAS 6 DEIDADES PRIMORDIALES DEL PANTEÓN WIXÁRIKA
  // =========================================================================
  {
    id: 'deidad_tatewari',
    order: 1,
    stationName: 'estacion_deidad_1_tatewari',
    canvasNodeName: 'lienzo_tatewari_nierika',
    stationPosition: [5.273, 2.95, -5.048],
    category: 'Deidad Sagrada',
    alias: 'Nuestro Abuelo Fuego',
    title: 'TATEWARI',
    nativeName: 'Nuestro Abuelo Fuego',
    subtitle: 'EL FUEGO DEL TEMPLO TUKI',
    image: '/texturas/tatewari_nierika.png',
    matcher: (name) => name.includes('tatewari') && !name.includes('oculo'),
    sourceIds: ARTWORK_SOURCES['deidad_tatewari'],
    keywords: [
      'Fuego del fogón del templo tuki',
      'Su morada es Teekata, en Santa Catarina',
      'Teekata es el centro del territorio wixárika'
    ],
    description: 'Tatewari, Nuestro Abuelo Fuego, es el fuego que arde en el fogón del templo tuki. Su morada es Teekata, en Santa Catarina, el centro del territorio wixárika al que se considera el corazón de la tierra.'
  },
  {
    id: 'deidad_tayau',
    order: 2,
    stationName: 'estacion_deidad_2_tayau',
    canvasNodeName: 'lienzo_tayau_nierika',
    stationPosition: [3.399, 2.95, -6.460],
    category: 'Deidad Sagrada',
    alias: 'Nuestro Padre Sol',
    title: 'TAYAU',
    nativeName: 'Nuestro Padre Sol',
    subtitle: 'EL SOL',
    image: '/texturas/tayau_sol_nierika.png',
    matcher: (name) => name.includes('tayau'),
    sourceIds: ARTWORK_SOURCES['deidad_tayau'],
    keywords: [
      'Nuestro Padre, el Sol',
      'Hijo del Abuelo Fuego',
      'Kauyumari lo subió al cielo'
    ],
    description: 'Tayau, Nuestro Padre Sol, es hijo del Abuelo Fuego. Castiga a quien se porta mal y da fuerza a quien sigue la costumbre. Un relato cuenta que el Hermano Mayor Venado lo subió al cielo con sus cuernos.'
  },
  {
    id: 'deidad_kauyumari',
    order: 3,
    stationName: 'estacion_deidad_3_kauyumari',
    canvasNodeName: 'lienzo_kauyumari_nierika',
    stationPosition: [1.173, 2.95, -7.205],
    category: 'Deidad Sagrada',
    alias: 'Nuestro Hermano Mayor',
    title: 'KAUYUMARI',
    nativeName: 'Nuestro Hermano Mayor',
    subtitle: 'TAMATSI KAUYUMARI',
    image: '/texturas/kauyumari_venado_nierika.jpg',
    matcher: (name) => name.includes('kauyumari'),
    sourceIds: ARTWORK_SOURCES['deidad_kauyumari'],
    keywords: [
      'Puede aparecer como venado',
      'Venado, maíz y peyote',
      'Protagonista de relatos tradicionales'
    ],
    description: 'Tamatsi Kauyumari, Nuestro Hermano Mayor, puede aparecer como venado, águila o mara\'akame. El venado, el maíz y el peyote forman una tríada sagrada: son el sustento que alimenta el cuerpo y el espíritu.'
  },
  {
    id: 'deidad_takutsi',
    order: 4,
    stationName: 'estacion_deidad_4_takutsi_nakawe',
    canvasNodeName: 'lienzo_takutsi_nierika',
    stationPosition: [-1.173, 2.95, -7.205],
    category: 'Deidad Sagrada',
    alias: 'Nuestra Abuela Crecimiento',
    title: 'TAKUTSI NAKAWE',
    nativeName: 'Nuestra Abuela Crecimiento',
    subtitle: 'MADRE DE LOS DIOSES',
    image: '/texturas/takutsi_nakawe_nierika.jpg',
    matcher: (name) => name.includes('takutsi'),
    sourceIds: ARTWORK_SOURCES['deidad_takutsi'],
    keywords: [
      'Madre de las diosas y los dioses',
      'Diosa del mundo húmedo',
      'Vigila los nacimientos y la salud'
    ],
    description: 'Takutsi Nakawe, Nuestra Abuela Crecimiento, es la madre de las diosas y los dioses. Es la diosa más poderosa del mundo húmedo: se expresa en la lluvia, los truenos y las nubes, y vigila los nacimientos y la salud.'
  },
  {
    id: 'deidad_niwetsika',
    order: 5,
    stationName: 'estacion_deidad_5_tatei_niwetsika',
    canvasNodeName: 'lienzo_niwetsika_nierika',
    stationPosition: [-3.399, 2.95, -6.460],
    category: 'Deidad Sagrada',
    alias: 'Nuestra Madre Maíz',
    title: 'TATEI NIWETSIKA',
    nativeName: 'Nuestra Madre Maíz',
    subtitle: 'DEIDAD DEL MAÍZ',
    image: '/texturas/tatei_niwetsika_nierika.jpg',
    matcher: (name) => name.includes('niwetsika'),
    sourceIds: ARTWORK_SOURCES['deidad_niwetsika'],
    keywords: [
      'Una de las madres o tateteima',
      'Su efigie se forma con maíz',
      'Celebrada antes de la siembra'
    ],
    description: 'Tatei Niwetsika, Nuestra Madre Maíz, es una de las deidades femeninas o tateteima. En la fiesta Namawita Neixa los jicareros forman con maíz una gran efigie suya, y después de la ceremonia comienza la siembra.'
  },
  {
    id: 'deidad_haramara',
    order: 6,
    stationName: 'estacion_deidad_6_tatei_haramara',
    canvasNodeName: 'lienzo_haramara_nierika',
    stationPosition: [-5.273, 2.95, -5.048],
    category: 'Deidad Sagrada',
    alias: 'Nuestra Madre el Mar',
    title: 'TATEI HARAMARA',
    nativeName: 'Nuestra Madre el Mar',
    subtitle: 'SITIO SAGRADO DEL OESTE',
    image: '/texturas/tatei_haramara_mar_nierika.jpg',
    matcher: (name) => name.includes('haramara'),
    sourceIds: ARTWORK_SOURCES['deidad_haramara'],
    keywords: [
      'El mar, en las costas de Nayarit',
      'Sitio sagrado del oeste',
      'Por ahí llegaron los dioses'
    ],
    description: 'Tatei Haramara, Nuestra Madre el Mar, está al oeste, en las costas de Nayarit. Los cantadores cuentan que los dioses llegaron al territorio wixárika por Haramara, donde viven la diosa del mar y la del maíz.'
  },

  // =========================================================================
  // 2. LAS 3 GRANDES FIESTAS Y CEREMONIAS TRADICIONALES
  // =========================================================================
  {
    id: 'fiesta_namawita',
    order: 7,
    stationName: 'estacion_fiesta_1_namawita_neixa',
    canvasNodeName: 'lienzo_fiesta_namawita_neixa',
    stationPosition: [-6.923, 2.95, -2.316],
    category: 'Fiesta Ceremonial',
    alias: 'Fiesta de las lluvias y la siembra',
    title: 'NAMAWITA NEIXA',
    nativeName: 'Fiesta de las lluvias y la siembra',
    subtitle: 'SE RECIBEN LAS LLUVIAS',
    image: '/texturas/cuadro_fiesta_tambor.jpg',
    matcher: (name) => name.includes('namawita') || name.includes('fiesta_1'),
    sourceIds: ARTWORK_SOURCES['fiesta_namawita'],
    keywords: [
      'Finales de mayo o junio',
      'Se recibe el agua y se prepara la tierra',
      'El tambor suena de noche en el tuki'
    ],
    description: 'Se celebra a finales de mayo o en junio, cuando llegan las lluvias. En ella se recibe el agua y se prepara la tierra para sembrar. El tambor tepo solo suena de noche, dentro del templo tuki.'
  },
  {
    id: 'fiesta_tatei',
    order: 8,
    stationName: 'estacion_fiesta_2_tatei_neixa',
    canvasNodeName: 'lienzo_fiesta_tatei_neixa',
    stationPosition: [-7.300, 2.95, 0.000],
    category: 'Fiesta Ceremonial',
    alias: 'Fiesta del tambor',
    title: 'TATEI NEIXA',
    nativeName: 'Fiesta del tambor',
    subtitle: 'DANZA DE NUESTRA MADRE',
    image: '/texturas/cuadro_fiesta_tatei_neixa.jpg',
    matcher: (name) => name.includes('tatei_neixa') || name.includes('fiesta_2'),
    sourceIds: ARTWORK_SOURCES['fiesta_tatei'],
    keywords: [
      'Finales de octubre',
      'Se despiden las lluvias',
      'Los niños y los frutos de la milpa'
    ],
    description: 'A finales de octubre se despiden las lluvias para que los frutos de la milpa terminen de madurar. Los niños y los primeros frutos son el centro de la fiesta y el tambor suena de día y de noche.'
  },
  {
    id: 'fiesta_hikuri',
    order: 9,
    stationName: 'estacion_fiesta_3_hikuri_neixa',
    canvasNodeName: 'lienzo_fiesta_hikuri_neixa',
    stationPosition: [-6.923, 2.95, 2.316],
    category: 'Fiesta Ceremonial',
    alias: 'Fiesta del peyote',
    title: 'HIKURI NEIXA',
    nativeName: 'Fiesta del peyote',
    subtitle: 'REGRESO DE WIRIKUTA',
    image: '/texturas/cuadro_fiesta_hikuri_neixa.jpg',
    matcher: (name) => name.includes('hikuri_neixa') || name.includes('fiesta_3'),
    sourceIds: ARTWORK_SOURCES['fiesta_hikuri'],
    keywords: [
      'Finales de mayo, en secas',
      'Peregrinos que vuelven de Wirikuta',
      'Preparación de la tierra para sembrar'
    ],
    description: 'Se celebra a finales de mayo, en la época de secas. Participan los peregrinos que vuelven de Wirikuta con el peyote, y se quema y prepara el terreno para la próxima siembra.'
  }
];

// =========================================================================
// 3. GASTRONOMÍA TRADICIONAL Y ALIMENTOS SAGRADOS DE NAYARIT (4 PLATILLOS)
// =========================================================================
export const WIXARIKA_GASTRONOMY_DISHES = [
  {
    id: 'gastro_tortillas',
    order: 1,
    recuadroNodeName: 'recuadro_gastronomia_tortillas',
    canvasNodeName: 'lienzo_gastronomia_tortillas',
    tableStationName: 'comida_tortillas_maiz_sagrado',
    tableDishNodeName: 'disco_tortillas_comal_textura',
    stationPosition: [7.416, 3.77, -2.071],
    category: 'Gastronomía Tradicional',
    alias: 'Base de la alimentación',
    title: 'TORTILLAS DE MAÍZ',
    nativeName: 'Base de la alimentación',
    subtitle: 'MAÍZ, FRIJOL Y CALABAZA',
    image: '/gastronomia/gastro_tortillas.png',
    matcher: (name) => name.includes('tortilla'),
    sourceIds: ARTWORK_SOURCES['gastro_tortillas'],
    keywords: [
      'Maíz, frijol y calabaza',
      'Cultivados en el coamil',
      'El maíz articula las ceremonias'
    ],
    description: 'La base de la dieta tradicional wixárika es el maíz, el frijol y la calabaza, que se cultivan en el coamil. El maíz también articula las ceremonias y es el centro de la identidad wixárika.'
  },
  {
    id: 'gastro_tamales',
    order: 2,
    recuadroNodeName: 'recuadro_gastronomia_tamales',
    canvasNodeName: 'lienzo_gastronomia_tamales',
    tableStationName: 'comida_tamales_ceremoniales',
    tableDishNodeName: 'disco_tamales_totomoxtle_textura',
    stationPosition: [7.700, 3.77, 0.000],
    category: 'Gastronomía Tradicional',
    alias: 'Comida ceremonial',
    title: 'TAMALES',
    nativeName: 'Comida ceremonial',
    subtitle: 'ALIMENTO DE LAS FIESTAS',
    image: '/gastronomia/gastro_tamales.jpg',
    matcher: (name) => name.includes('tamal'),
    sourceIds: ARTWORK_SOURCES['gastro_tamales'],
    keywords: [
      'Tamalitos ceremoniales',
      'Junto con atoles y pozole',
      'Parte de la comida ritual'
    ],
    description: 'Los tamalitos están entre los alimentos de uso ritual y ceremonial de los wixaritari, junto con los atoles, el pozole, las gorditas, las tortillas y las bolitas de masa.'
  },
  {
    id: 'gastro_atole',
    order: 3,
    recuadroNodeName: 'recuadro_gastronomia_atole',
    canvasNodeName: 'lienzo_gastronomia_atole',
    tableStationName: 'comida_atole_olla_bebidas',
    tableDishNodeName: 'disco_atole_espumoso_textura',
    stationPosition: [7.416, 3.77, 2.071],
    category: 'Gastronomía Tradicional',
    alias: 'Bebidas ceremoniales',
    title: 'ATOLE DE MAÍZ Y TEJUINO',
    nativeName: 'Bebidas ceremoniales',
    subtitle: 'TSINARI Y NAWA',
    image: '/gastronomia/gastro_atole.jpg',
    matcher: (name) => name.includes('atole') || name.includes('tejuino') || name.includes('nawa'),
    sourceIds: ARTWORK_SOURCES['gastro_atole'],
    keywords: [
      'Atoles o tsinari',
      'Tejuino o nawa, cerveza de maíz',
      'Bebida sagrada'
    ],
    description: 'Los atoles (tsinari) y el tejuino (nawa), una cerveza ceremonial de maíz, forman parte de los alimentos de las ceremonias. Para los wixaritari el tejuino es una bebida sagrada, y la preparan tanto mujeres como hombres.'
  },
  {
    id: 'gastro_maiz_tostado',
    order: 4,
    recuadroNodeName: 'recuadro_gastronomia_maiz_tostado',
    canvasNodeName: 'lienzo_gastronomia_maiz_tostado',
    tableStationName: 'comida_maiz_tostado_xarikixa',
    tableDishNodeName: 'disco_maiz_tostado_textura',
    stationPosition: [7.700, 1.99, 0.000],
    category: 'Gastronomía Tradicional',
    alias: 'Alimentos tradicionales de maíz',
    title: 'MAÍZ TOSTADO Y PINOLE',
    nativeName: 'Alimentos tradicionales de maíz',
    subtitle: 'PALOMITAS, PINOLE Y GUACHALA',
    image: '/gastronomia/gastro_maiz_tostado.jpg',
    matcher: (name) => name.includes('tostado') || name.includes('pinole') || name.includes('haute'),
    sourceIds: ARTWORK_SOURCES['gastro_maiz_tostado'],
    keywords: [
      'Maíz tostado o palomitas',
      'Pinole',
      'Guachala, tortas de elote seco'
    ],
    description: 'Entre los alimentos tradicionales y ceremoniales wixaritari están el maíz tostado (palomitas), el pinole, los totopos y la guachala, unas tortas hechas de elote seco.'
  }
];

export const ALL_WIXARIKA_EXHIBITION_ITEMS = [
  ...WIXARIKA_ARTWORKS,
  ...WIXARIKA_GASTRONOMY_DISHES
];

/**
 * Busca y retorna la obra correspondiente al nombre de una estación, lienzo o identificador
 */
export function findArtworkByNodeName(nodeName) {
  if (!nodeName) return null;
  const lower = nodeName.toLowerCase();
  return (
    ALL_WIXARIKA_EXHIBITION_ITEMS.find(
      (art) =>
        art.stationName?.toLowerCase() === lower ||
        art.canvasNodeName?.toLowerCase() === lower ||
        art.recuadroNodeName?.toLowerCase() === lower ||
        art.tableStationName?.toLowerCase() === lower ||
        art.tableDishNodeName?.toLowerCase() === lower ||
        (art.matcher && art.matcher(lower))
    ) || null
  );
}

/**
 * Obtiene una obra por su ID único
 */
export function getArtworkById(id) {
  return ALL_WIXARIKA_EXHIBITION_ITEMS.find((art) => art.id === id) || null;
}

/**
 * Calcula la posición y orientación del modal monumental frente al cuadro seleccionado.
 * Lo ubica a 4.34 m del centro del museo (3.28 m → 3.77 m → 4.34 m: dos alejamientos de 15 % pedidos por
 * el equipo; la ficha se escala igual en WixarikaArtworkModal para que no se vea más chica)
 * a una altura ergonómica de Y = 2.25m, mirando hacia el centro del museo.
 */
/** Distancia de la ficha (cuadro o platillo) al centro del museo, en metros. */
export const ARTWORK_MODAL_DISTANCE = 4.34;
/** En el visor VR las fichas se sentían demasiado cerca: allí van un 30 % más lejos (≈5.64 m), sin agrandarlas. */
export const ARTWORK_MODAL_VR_FACTOR = 1.3;

export function calculateArtworkModalTransform(artwork, { vrMode = false } = {}) {
  if (!artwork) {
    return { position: [0, 2.25, 4.31], rotation: [0, Math.PI, 0] };
  }

  // Coordenadas mundiales del cuadro en el muro
  const artPos = artwork.worldPosition
    ? new THREE.Vector3().copy(artwork.worldPosition)
    : (artwork.stationPosition
        ? new THREE.Vector3(...artwork.stationPosition)
        : new THREE.Vector3(0, 2.25, -7.0));

  // Dirección horizontal desde el centro del museo [0, 0, 0] hacia el cuadro
  const dir = new THREE.Vector3(artPos.x, 0, artPos.z);
  if (dir.lengthSq() < 0.001) {
    dir.set(0, 0, -1);
  } else {
    dir.normalize();
  }

  // Posicionar a ARTWORK_MODAL_DISTANCE del centro (3.28 m × 1.15 × 1.15 ≈ 4.34 m). La mesa de
  // Gastronomía (desde 4.19 m) puede quedar delante de la parte baja de la ficha: DrawOnTop la dibuja
  // siempre encima y la retícula/los clics le dan prioridad (userData.drawOnTop).
  // a una altura ergonómica en Y = 2.25m
  const distance = ARTWORK_MODAL_DISTANCE * (vrMode ? ARTWORK_MODAL_VR_FACTOR : 1);
  const targetX = dir.x * distance;
  const targetY = 2.25;
  const targetZ = dir.z * distance;

  // Orientar hacia el centro del museo: la normal frontal (+Z) debe mirar hacia [0, 0, 0]
  // angleY = Math.atan2(-dir.x, -dir.z)
  const angleY = Math.atan2(-dir.x, -dir.z);

  return {
    position: [targetX, targetY, targetZ],
    rotation: [0, angleY, 0]
  };
}
