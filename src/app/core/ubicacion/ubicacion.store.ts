import { Service, signal } from '@angular/core';
import type { Coordinates } from '../wifi/wifi.model';

export type EstadoUbicacion = 'sin-pedir' | 'buscando' | 'lista' | 'denegada' | 'no-disponible';

/** La ubicación de la persona, que solo se pide cuando ella lo decide. */
@Service()
export class UbicacionStore {
  /** Si el navegador puede dar la ubicación; si no, reintentar no sirve. */
  readonly disponible: boolean = false;
  readonly estado = signal<EstadoUbicacion>('sin-pedir').asReadonly();
  readonly posicion = signal<Coordinates | null>(null).asReadonly();

  /** Pide la ubicación. Resuelve en `true` si la obtuvo y la petición sigue vigente. */
  pedir(): Promise<boolean> {
    return Promise.resolve(false);
  }

  /** Abandona la petición en curso y quita el aviso de error. */
  descartar(): void {
    // Sin comportamiento todavía.
  }
}
