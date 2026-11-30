import type { AlcaldiaId, Coordinates } from '../../src/app/core/wifi/wifi.model.ts';
import type { RawCell, RawRow } from './raw-row.ts';

export type DiscardReason =
  | 'campo-vacio'
  | 'coordenada-no-numerica'
  | 'coordenada-sin-decimales'
  | 'fuera-de-la-ciudad'
  | 'alcaldia-desconocida';

export type ExclusionReason = 'coordenada-compartida';

export interface AccessPoint extends Coordinates {
  rowId: string;
  program: string;
  alcaldia: AlcaldiaId;
}

export interface RejectedRow {
  rowId: string;
  reason: DiscardReason | ExclusionReason;
}

export interface ValidationResult {
  points: AccessPoint[];
  discarded: RejectedRow[];
  excluded: RejectedRow[];
}

function pending(): never {
  throw new Error('sin implementar');
}

export const toRawRows: (table: RawCell[][]) => RawRow[] = pending;

export const parseCoordinate: (value: RawCell) => number | null = pending;

export const normalizeAlcaldia: (value: string) => AlcaldiaId | null = pending;

export const validateRows: (rows: RawRow[]) => ValidationResult = pending;
