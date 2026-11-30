import type { WifiSite } from './wifi.model';

/** Subconjunto de GeoJSON que dibuja el mapa. */
export interface PuntosGeoJson {
  type: 'FeatureCollection';
  features: {
    type: 'Feature';
    geometry: { type: 'Point'; coordinates: [lng: number, lat: number] };
    properties: { id: string; nombre: string; puntos: number };
  }[];
}

/** Rectángulo que contiene unos sitios, en el orden que usa el mapa. */
export type Limites = [oeste: number, sur: number, este: number, norte: number];

export function aGeoJson(sitios: WifiSite[]): PuntosGeoJson {
  throw new Error(`sin implementar: ${sitios.length}`);
}

export function limitesDe(sitios: WifiSite[]): Limites | null {
  throw new Error(`sin implementar: ${sitios.length}`);
}
