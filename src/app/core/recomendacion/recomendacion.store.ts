import { Service, signal } from '@angular/core';
import type { Coordinates } from '../wifi/wifi.model';
import type { Recomendacion } from './recomendacion.model';

export const POR_PAGINA = 10;

/** Un resultado con el número que lo identifica en la lista y en el mapa. */
export interface ResultadoNumerado extends Recomendacion {
  numero: number;
}

/** Recomendación para la alcaldía elegida, con su página y su sitio seleccionado. */
@Service()
export class RecomendacionStore {
  readonly origen = signal<Coordinates | null>(null);
  readonly resultados = signal<Recomendacion[]>([]);
  readonly pagina = signal(0);
  readonly paginas = signal(0);
  readonly deLaPagina = signal<ResultadoNumerado[]>([]);
  readonly seleccion = signal<string | null>(null);

  irA(pagina: number): void {
    throw new Error(`sin implementar: ${pagina}`);
  }

  seleccionar(id: string): void {
    throw new Error(`sin implementar: ${id}`);
  }
}
