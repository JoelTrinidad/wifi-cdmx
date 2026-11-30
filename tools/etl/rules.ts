import {
  ALCALDIA_IDS,
  ALCALDIA_NAMES,
  siteId,
  type AlcaldiaId,
  type Coordinates,
} from '../../src/app/core/wifi/wifi.model.ts';
import { CITY_BOUNDS } from './city-bounds.ts';
import type { RawCell, RawRow } from './raw-row.ts';

/** Por qué una fila no sirve: le falta un dato o su coordenada no puede ser correcta. */
export type DiscardReason =
  | 'campo-vacio'
  | 'coordenada-no-numerica'
  | 'coordenada-sin-decimales'
  | 'fuera-de-la-ciudad'
  | 'alcaldia-desconocida';

/** Por qué se aparta una fila bien formada cuyo dato no ubica un lugar real. */
export type ExclusionReason = 'coordenada-compartida';

/** Fila validada: tiene todos sus datos, alcaldía conocida y coordenada dentro de la ciudad. */
export interface AccessPoint extends Coordinates {
  rowId: string;
  program: string;
  alcaldia: AlcaldiaId;
}

/** `rowId` es el id del archivo o, si falta, la posición de la fila en la hoja. */
export interface RejectedRow {
  rowId: string;
  reason: DiscardReason | ExclusionReason;
}

/** Cada fila de entrada termina en exactamente una de las tres listas. */
export interface ValidationResult {
  points: AccessPoint[];
  discarded: RejectedRow[];
  excluded: RejectedRow[];
}

const COLUMNS = ['id', 'programa', 'latitud', 'longitud', 'alcaldia'] as const;

/**
 * Coordenadas que no ubican un lugar real. En el archivo del 8 de septiembre de 2025,
 * cientos de registros de transporte comparten este mismo punto.
 */
const SHARED_COORDINATES = new Set([siteId({ lat: 19.3678961, lng: -99.13332992 })]);

/** Nombres que usa el archivo y que difieren del nombre visible. */
const ALIASES: Record<string, AlcaldiaId> = {
  'magdalena contreras': 'magdalena-contreras',
};

function simplify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const ALCALDIAS_BY_NAME = new Map<string, AlcaldiaId>([
  ...ALCALDIA_IDS.map((id): [string, AlcaldiaId] => [simplify(ALCALDIA_NAMES[id]), id]),
  ...Object.entries(ALIASES),
]);

/**
 * Asigna las celdas por nombre de columna y no por posición, para tolerar que la hoja cambie
 * de orden. Lanza un error si falta alguna columna esperada.
 */
export function toRawRows(table: RawCell[][]): RawRow[] {
  const [header = [], ...rows] = table;
  const names = header.map((cell) => String(cell).trim().toLowerCase());
  const indexes = COLUMNS.map((column) => {
    const index = names.indexOf(column);
    if (index === -1) throw new Error(`Falta la columna "${column}" en la hoja`);
    return index;
  });

  return rows.map((row) => {
    const [id = null, programa = null, latitud = null, longitud = null, alcaldia = null] =
      indexes.map((index) => row[index] ?? null);
    return { id, programa, latitud, longitud, alcaldia };
  });
}

/**
 * Acepta números y texto numérico con espacios o comas sobrantes alrededor; cualquier otro
 * valor da `null`.
 */
export function parseCoordinate(value: RawCell): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const text = value.replace(/^[\s,]+|[\s,]+$/g, '');
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}

/**
 * Compara sin acentos, mayúsculas ni espacios repetidos, así que las variantes de escritura
 * del archivo llegan a la misma alcaldía.
 */
export function normalizeAlcaldia(value: string): AlcaldiaId | null {
  return ALCALDIAS_BY_NAME.get(simplify(value)) ?? null;
}

function toText(value: RawCell): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function isInsideCity({ lat, lng }: Coordinates): boolean {
  return (
    lat >= CITY_BOUNDS.minLat &&
    lat <= CITY_BOUNDS.maxLat &&
    lng >= CITY_BOUNDS.minLng &&
    lng <= CITY_BOUNDS.maxLng
  );
}

function validateRow(row: RawRow, rowId: string): AccessPoint | DiscardReason {
  const program = toText(row.programa);
  const alcaldiaName = toText(row.alcaldia);
  const required = [row.id, row.latitud, row.longitud].map(toText);
  if (!program || !alcaldiaName || required.includes('')) return 'campo-vacio';

  const lat = parseCoordinate(row.latitud);
  const lng = parseCoordinate(row.longitud);
  if (lat === null || lng === null) return 'coordenada-no-numerica';
  if (Number.isInteger(lat) || Number.isInteger(lng)) return 'coordenada-sin-decimales';
  if (!isInsideCity({ lat, lng })) return 'fuera-de-la-ciudad';

  const alcaldia = normalizeAlcaldia(alcaldiaName);
  if (alcaldia === null) return 'alcaldia-desconocida';

  return { rowId, program, lat, lng, alcaldia };
}

/**
 * Revisa en orden campos, coordenada, límites de la ciudad y alcaldía; el primer fallo decide
 * el motivo del descarte.
 */
export function validateRows(rows: RawRow[]): ValidationResult {
  const result: ValidationResult = { points: [], discarded: [], excluded: [] };

  rows.forEach((row, index) => {
    // La fila 1 de la hoja es el encabezado.
    const rowId = toText(row.id) || `fila-${index + 2}`;
    const checked = validateRow(row, rowId);

    if (typeof checked === 'string') {
      result.discarded.push({ rowId, reason: checked });
    } else if (SHARED_COORDINATES.has(siteId(checked))) {
      result.excluded.push({ rowId, reason: 'coordenada-compartida' });
    } else {
      result.points.push(checked);
    }
  });

  return result;
}
