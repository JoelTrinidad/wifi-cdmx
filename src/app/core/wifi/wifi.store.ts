import { computed, Service, type Signal } from '@angular/core';
import type { AlcaldiaId, WifiSite } from './wifi.model';

export type EstadoDatos = 'cargando' | 'error' | 'vacio' | 'listo';

export interface ConteoAlcaldia {
  alcaldia: AlcaldiaId;
  nombre: string;
  sitios: number;
  puntos: number;
}

function sinImplementar<T>(): Signal<T> {
  return computed<T>(() => {
    throw new Error('sin implementar');
  });
}

/** Estado de los datos Wi-Fi para la interfaz. */
@Service()
export class WifiStore {
  readonly estado = sinImplementar<EstadoDatos>();
  readonly sitios = sinImplementar<WifiSite[]>();
  readonly fecha = sinImplementar<string | null>();
  readonly conteos = sinImplementar<ConteoAlcaldia[]>();

  reintentar(): void {
    throw new Error('sin implementar');
  }
}
