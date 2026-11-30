import { InjectionToken, Service } from '@angular/core';
import type { WifiDataset } from './wifi-dataset';

/** `fetch` inyectable, para probar el repositorio sin red. */
export const PETICION = new InjectionToken<typeof fetch>('PETICION', {
  providedIn: 'root',
  factory: () => (url, opciones) => fetch(url, opciones),
});

/** Lee los datos estáticos que genera el ETL. */
@Service()
export class WifiRepository {
  cargar(signal?: AbortSignal): Promise<WifiDataset> {
    return Promise.reject(new Error(`sin implementar: ${signal?.aborted ?? false}`));
  }
}
