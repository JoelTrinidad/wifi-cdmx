import type { Coordinates } from '../wifi/wifi.model';
import type { Rumbo } from './recomendacion.model';

export function distanciaM(desde: Coordinates, hasta: Coordinates): number {
  throw new Error(`sin implementar: ${desde.lat} ${hasta.lat}`);
}

export function rumboDe(desde: Coordinates, hasta: Coordinates): Rumbo {
  throw new Error(`sin implementar: ${desde.lat} ${hasta.lat}`);
}

/** Texto como «180 m al noreste» o «1.2 km al sur». */
export function textoDistancia(metros: number, rumbo: Rumbo): string {
  throw new Error(`sin implementar: ${metros} ${rumbo}`);
}
