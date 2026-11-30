/* eslint-disable @typescript-eslint/no-unused-vars */
import { Service, signal } from '@angular/core';
import type { Coordinates, WifiSite } from '../wifi/wifi.model';
import type { Favorito } from './favorito.model';

/** Un favorito cruzado con los datos del mapa. */
export interface ElementoFavorito {
  favorito: Favorito;
  /** `null` si el sitio ya no está en los datos. */
  sitio: WifiSite | null;
  /** El de su tarjeta y su marcador; `null` si no se puede señalar en el mapa. */
  numero: number | null;
  /** Desde el origen, con su rumbo; `null` si no hay origen. */
  distancia: string | null;
}

/** Favoritos listos para mostrar en la lista y en el mapa, con el sitio seleccionado. */
@Service()
export class ListaFavoritosStore {
  readonly origen = signal<Coordinates | null>(null).asReadonly();
  readonly elementos = signal<ElementoFavorito[]>([]).asReadonly();
  readonly seleccion = signal<string | null>(null).asReadonly();

  seleccionar(siteId: string): void {
    return;
  }
}
