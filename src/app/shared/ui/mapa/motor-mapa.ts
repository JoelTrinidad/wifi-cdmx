import { InjectionToken } from '@angular/core';
import type { Limites, PuntosGeoJson } from '../../../core/wifi/geojson';
import { crearMapaLibre } from './maplibre';

/** Lo que la app necesita de un mapa, sin depender de la librería que lo dibuja. */
export interface MapaActivo {
  mostrar(puntos: PuntosGeoJson): void;
  encuadrar(limites: Limites): void;
  destruir(): void;
}

export interface OpcionesMapa {
  contenedor: HTMLElement;
  /** Se llama si el mapa base no llega a cargar. */
  alFallar: () => void;
}

export type CrearMapa = (opciones: OpcionesMapa) => Promise<MapaActivo>;

export const CREAR_MAPA = new InjectionToken<CrearMapa>('CREAR_MAPA', {
  providedIn: 'root',
  factory: () => crearMapaLibre,
});
