import type { WifiSite } from '../wifi/wifi.model';

/** Rumbo en ocho direcciones desde el origen. */
export type Rumbo = 'n' | 'ne' | 'e' | 'se' | 's' | 'so' | 'o' | 'no';

export interface Recomendacion {
  sitio: WifiSite;
  /** En línea recta, en metros. */
  distanciaM: number;
  rumbo: Rumbo;
  /** Puntos de acceso a menos de 250 m del sitio, contando los suyos. */
  puntosCercanos: number;
  /** De 0 a 100. */
  puntuacion: number;
  razon: string;
}
