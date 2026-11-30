import { nombreSitio } from './nombres';
import type { Coordinates, WifiSite } from './wifi.model';

/** Subconjunto de GeoJSON que dibuja el mapa. */
export interface PuntosGeoJson {
  type: 'FeatureCollection';
  features: {
    type: 'Feature';
    geometry: { type: 'Point'; coordinates: [lng: number, lat: number] };
    properties: { id: string; nombre: string; puntos: number };
  }[];
}

/** Rectángulo que contiene unas coordenadas, en el orden que usa el mapa. */
export type Limites = [oeste: number, sur: number, este: number, norte: number];

/** Un punto por sitio, para que el mapa los agrupe sin crear un elemento por cada uno. */
export function aGeoJson(sitios: WifiSite[]): PuntosGeoJson {
  return {
    type: 'FeatureCollection',
    features: sitios.map((sitio) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [sitio.lng, sitio.lat] },
      properties: { id: sitio.id, nombre: nombreSitio(sitio), puntos: sitio.accessPoints },
    })),
  };
}

export function limitesDe(lugares: Coordinates[]): Limites | null {
  const [primero, ...resto] = lugares;
  if (!primero) return null;

  // Con miles de sitios, `Math.min(...valores)` desbordaría la pila de argumentos.
  return resto.reduce<Limites>(
    ([oeste, sur, este, norte], { lat, lng }) => [
      Math.min(oeste, lng),
      Math.min(sur, lat),
      Math.max(este, lng),
      Math.max(norte, lat),
    ],
    [primero.lng, primero.lat, primero.lng, primero.lat],
  );
}
