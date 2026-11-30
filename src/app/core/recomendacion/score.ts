import type { Coordinates, WifiSite } from '../wifi/wifi.model';
import type { Recomendacion } from './recomendacion.model';

/** Solo se recomiendan sitios a menos de esta distancia del origen. */
export const RADIO_M = 1000;
export const RADIO_DENSIDAD_M = 250;
export const MAXIMO_RESULTADOS = 40;

/**
 * Ordena los candidatos por puntuación. La densidad cuenta los puntos de todos los
 * sitios, también los de otra alcaldía.
 */
export function recomendar(
  origen: Coordinates,
  candidatos: WifiSite[],
  todos: WifiSite[],
): Recomendacion[] {
  throw new Error(`sin implementar: ${origen.lat} ${candidatos.length} ${todos.length}`);
}
