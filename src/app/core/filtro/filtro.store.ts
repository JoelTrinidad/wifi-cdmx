import { computed, Service, type Signal } from '@angular/core';
import type { AlcaldiaId, WifiSite } from '../wifi/wifi.model';

function sinImplementar<T>(): Signal<T> {
  return computed<T>(() => {
    throw new Error('sin implementar');
  });
}

/** Filtro por alcaldía que comparten las vistas y el mapa. */
@Service()
export class FiltroStore {
  readonly alcaldia = sinImplementar<AlcaldiaId | null>();
  readonly visibles = sinImplementar<WifiSite[]>();

  elegir(alcaldia: AlcaldiaId | null): Promise<boolean> {
    return Promise.reject(new Error(`sin implementar: ${alcaldia}`));
  }
}
