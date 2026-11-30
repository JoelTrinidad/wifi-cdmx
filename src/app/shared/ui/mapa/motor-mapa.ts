import { InjectionToken } from '@angular/core';
import type { Limites, PuntosGeoJson } from '../../../core/wifi/geojson';
import type { Coordinates } from '../../../core/wifi/wifi.model';
import { crearMapaLibre } from './maplibre';

/** Un resultado numerado sobre el mapa; el número es el de su tarjeta. */
export interface Marcador extends Coordinates {
  id: string;
  numero: number;
  nombre: string;
  /** Con qué empieza su nombre accesible; por defecto, «Resultado». */
  prefijo?: string;
}

/** Desde donde se miden las distancias. */
export interface Origen extends Coordinates {
  /** Es la ubicación de la persona y no el centro de una alcaldía. */
  esUbicacion?: boolean;
}

/** Lo que la app necesita de un mapa, sin depender de la librería que lo dibuja. */
export interface MapaActivo {
  mostrar(puntos: PuntosGeoJson): void;
  encuadrar(limites: Limites): void;
  /** Dibuja los marcadores y el origen, y centra el sitio seleccionado. */
  senalar(marcadores: Marcador[], origen: Origen | null, seleccion: string | null): void;
  destruir(): void;
}

export interface OpcionesMapa {
  contenedor: HTMLElement;
  /** Se llama si el mapa base no llega a cargar. */
  alFallar: () => void;
  /** Se llama al pulsar un marcador. */
  alSeleccionar: (id: string) => void;
}

export type CrearMapa = (opciones: OpcionesMapa) => Promise<MapaActivo>;

export const CREAR_MAPA = new InjectionToken<CrearMapa>('CREAR_MAPA', {
  providedIn: 'root',
  factory: () => crearMapaLibre,
});
