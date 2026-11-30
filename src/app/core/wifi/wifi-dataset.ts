import type { WifiMeta, WifiSite } from './wifi.model';

/** Datos que usa la app, ya validados. */
export interface WifiDataset extends WifiMeta {
  sites: WifiSite[];
}

/** Los archivos de datos no cumplen el contrato. */
export class DatosInvalidosError extends Error {}

/** Valida el contenido de sites.json y meta.json y arma los sitios. */
export function parseDataset(sitesFile: unknown, meta: unknown): WifiDataset {
  throw new Error(`sin implementar: ${typeof sitesFile}, ${typeof meta}`);
}
