import type { WifiSite } from './wifi.model';

/** Nombre con que la interfaz presenta un sitio: «Programa · Alcaldía». */
export function nombreSitio(sitio: Pick<WifiSite, 'programs' | 'alcaldia'>): string {
  throw new Error(`sin implementar: ${sitio.alcaldia}`);
}
