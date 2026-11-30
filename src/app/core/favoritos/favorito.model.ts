import type { AlcaldiaId, Coordinates } from '../wifi/wifi.model';

/**
 * Sitio guardado, con los campos del documento de Firestore. Guarda lo mínimo para
 * reconocerlo aunque deje de estar en los datos.
 */
export interface Favorito extends Coordinates {
  siteId: string;
  alcaldia: AlcaldiaId;
  createdAt: Date;
}

/** Lo que se envía a guardar; la fecha la pone el servidor. */
export type DatosFavorito = Omit<Favorito, 'createdAt'>;

/** Orden de la lista. Con la misma fecha decide el id, para que no dependa de la carga. */
export function masRecientePrimero(a: Favorito, b: Favorito): number {
  return b.createdAt.getTime() - a.createdAt.getTime() || a.siteId.localeCompare(b.siteId);
}
