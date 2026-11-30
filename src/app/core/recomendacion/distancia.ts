import type { Coordinates } from '../wifi/wifi.model';
import type { Rumbo } from './recomendacion.model';

const RADIO_TIERRA_M = 6_371_000;
// En el orden de una brújula, cada 45°, empezando en el norte.
const RUMBOS: readonly Rumbo[] = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no'];
const NOMBRES: Readonly<Record<Rumbo, string>> = {
  n: 'norte',
  ne: 'noreste',
  e: 'este',
  se: 'sureste',
  s: 'sur',
  so: 'suroeste',
  o: 'oeste',
  no: 'noroeste',
};

const radianes = (grados: number) => (grados * Math.PI) / 180;

/** Distancia en línea recta sobre la esfera (fórmula del semiverseno). */
export function distanciaM(desde: Coordinates, hasta: Coordinates): number {
  const dLat = radianes(hasta.lat - desde.lat);
  const dLng = radianes(hasta.lng - desde.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianes(desde.lat)) * Math.cos(radianes(hasta.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(a));
}

export function rumboDe(desde: Coordinates, hasta: Coordinates): Rumbo {
  // A escala de una ciudad basta un plano con la longitud corregida por la latitud.
  const este = (hasta.lng - desde.lng) * Math.cos(radianes(desde.lat));
  const norte = hasta.lat - desde.lat;
  const grados = (Math.atan2(este, norte) * 180) / Math.PI;
  return RUMBOS[(Math.round(grados / 45) + 8) % 8] ?? 'n';
}

/** Texto como «180 m al noreste» o «1.2 km al sur». */
export function textoDistancia(metros: number, rumbo: Rumbo): string {
  // De 10 en 10 y nunca «0 m», que no orienta.
  const decenas = Math.max(10, Math.round(metros / 10) * 10);
  const distancia =
    decenas < 1000
      ? `${decenas} m`
      : `${(metros / 1000).toLocaleString('es-MX', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })} km`;
  return `${distancia} al ${NOMBRES[rumbo]}`;
}
