import type { Coordinates, WifiSite } from '../wifi/wifi.model';
import { distanciaM, rumboDe } from './distancia';
import type { Recomendacion } from './recomendacion.model';

/** Solo se recomiendan sitios a menos de esta distancia del origen. */
export const RADIO_M = 1000;
export const RADIO_DENSIDAD_M = 250;
export const MAXIMO_RESULTADOS = 40;

const PESO_CERCANIA = 0.6;
const PESO_DENSIDAD = 0.4;
/** Margen en grados que cubre de sobra el radio de densidad a la latitud de la ciudad. */
const MARGEN_GRADOS = 0.003;

/** Los umbrales de la razón son cantidades fijas para que se puedan entender y comprobar. */
function razonDe(metros: number, puntos: number): string {
  const cercania = metros <= 250 ? 'Muy cerca' : metros <= 600 ? 'Cerca' : 'Más lejos';
  const densidad =
    puntos >= 20
      ? 'muchos puntos alrededor'
      : puntos >= 10
        ? 'una densidad media de puntos'
        : 'pocos puntos alrededor';
  return `${cercania}, con ${densidad}.`;
}

function puntosAlrededor(sitio: WifiSite, todos: WifiSite[]): number {
  let puntos = 0;
  for (const otro of todos) {
    // El recuadro evita calcular la distancia a miles de sitios que no pueden contar.
    if (
      Math.abs(otro.lat - sitio.lat) < MARGEN_GRADOS &&
      Math.abs(otro.lng - sitio.lng) < MARGEN_GRADOS &&
      distanciaM(sitio, otro) <= RADIO_DENSIDAD_M
    ) {
      puntos += otro.accessPoints;
    }
  }
  return puntos;
}

/**
 * Ordena los candidatos por puntuación: 60 % cercanía al origen y 40 % densidad, en
 * escala logarítmica respecto al candidato más denso. La densidad cuenta los puntos de
 * todos los sitios, también los de otra alcaldía.
 */
export function recomendar(
  origen: Coordinates,
  candidatos: WifiSite[],
  todos: WifiSite[],
): Recomendacion[] {
  const cercanos = candidatos
    .map((sitio) => ({ sitio, metros: distanciaM(origen, sitio) }))
    .filter(({ metros }) => metros < RADIO_M)
    .map((candidato) => ({ ...candidato, puntos: puntosAlrededor(candidato.sitio, todos) }));
  const maximo = Math.max(1, ...cercanos.map(({ puntos }) => puntos));

  return cercanos
    .map(({ sitio, metros, puntos }) => {
      const cercania = 1 - metros / RADIO_M;
      // El logaritmo evita que un solo lugar muy denso aplaste al resto.
      const densidad = Math.log1p(puntos) / Math.log1p(maximo);
      return {
        sitio,
        distanciaM: metros,
        rumbo: rumboDe(origen, sitio),
        puntosCercanos: puntos,
        puntuacion: Math.round(100 * (PESO_CERCANIA * cercania + PESO_DENSIDAD * densidad)),
        razon: razonDe(metros, puntos),
      };
    })
    .sort(
      (a, b) =>
        b.puntuacion - a.puntuacion ||
        a.distanciaM - b.distanciaM ||
        a.sitio.id.localeCompare(b.sitio.id),
    )
    .slice(0, MAXIMO_RESULTADOS);
}
