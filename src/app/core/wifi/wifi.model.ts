// Contrato de datos que comparten la aplicación y tools/etl. Solo TypeScript, sin Angular.

/**
 * Las 16 alcaldías, sin acentos ni espacios, para que los datos no dependan de cómo se
 * escribe el nombre.
 */
export const ALCALDIA_IDS = [
  'alvaro-obregon',
  'azcapotzalco',
  'benito-juarez',
  'coyoacan',
  'cuajimalpa',
  'cuauhtemoc',
  'gustavo-a-madero',
  'iztacalco',
  'iztapalapa',
  'magdalena-contreras',
  'miguel-hidalgo',
  'milpa-alta',
  'tlahuac',
  'tlalpan',
  'venustiano-carranza',
  'xochimilco',
] as const;

/** Solo admite alcaldías conocidas: un valor fuera de la lista no compila. */
export type AlcaldiaId = (typeof ALCALDIA_IDS)[number];

/** Nombre visible de cada alcaldía. */
export const ALCALDIA_NAMES: Readonly<Record<AlcaldiaId, string>> = {
  'alvaro-obregon': 'Álvaro Obregón',
  azcapotzalco: 'Azcapotzalco',
  'benito-juarez': 'Benito Juárez',
  coyoacan: 'Coyoacán',
  cuajimalpa: 'Cuajimalpa de Morelos',
  cuauhtemoc: 'Cuauhtémoc',
  'gustavo-a-madero': 'Gustavo A. Madero',
  iztacalco: 'Iztacalco',
  iztapalapa: 'Iztapalapa',
  'magdalena-contreras': 'La Magdalena Contreras',
  'miguel-hidalgo': 'Miguel Hidalgo',
  'milpa-alta': 'Milpa Alta',
  tlahuac: 'Tláhuac',
  tlalpan: 'Tlalpan',
  'venustiano-carranza': 'Venustiano Carranza',
  xochimilco: 'Xochimilco',
};

/** Posición en grados decimales, como la traen el XLSX y la usa el mapa. */
export interface Coordinates {
  lat: number;
  lng: number;
}

/** Un lugar en el mapa: agrupa los puntos de acceso que comparten coordenada. */
export interface WifiSite extends Coordinates {
  id: string;
  alcaldia: AlcaldiaId;
  programs: string[];
  accessPoints: number;
}

export interface WifiMeta {
  datasetDate: string;
  /** Mediana de las coordenadas de los sitios de cada alcaldía. */
  centers: Record<AlcaldiaId, Coordinates>;
}

/** Fila compacta de sites.json. Las posiciones evitan repetir nombres miles de veces. */
export type SiteTuple = [
  lat: number,
  lng: number,
  alcaldiaIndex: number,
  programIndexes: number[],
  accessPoints: number,
];

/**
 * Contenido de sites.json: `alcaldias` y `programs` son los catálogos a los que apuntan los
 * índices de cada `SiteTuple`.
 */
export interface SitesFile {
  alcaldias: AlcaldiaId[];
  programs: string[];
  sites: SiteTuple[];
}

/** Precisión con que se agrupa e identifica una coordenada; 6 decimales son unos 11 cm. */
export const COORDINATE_DECIMALS = 6;

/** Identificador estable de un sitio: depende solo de su coordenada. */
export function siteId({ lat, lng }: Coordinates): string {
  return `${lat.toFixed(COORDINATE_DECIMALS)}_${lng.toFixed(COORDINATE_DECIMALS)}`;
}
