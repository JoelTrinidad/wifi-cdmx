import { inject, InjectionToken, Service } from '@angular/core';
import { parseDataset, type WifiDataset } from './wifi-dataset';

/** `fetch` inyectable, para probar el repositorio sin red. */
export const PETICION = new InjectionToken<typeof fetch>('PETICION', {
  providedIn: 'root',
  factory: () => (url, opciones) => fetch(url, opciones),
});

/** Lee los datos estáticos que genera el ETL. */
@Service()
export class WifiRepository {
  private readonly peticion = inject(PETICION);

  async cargar(signal?: AbortSignal): Promise<WifiDataset> {
    const [sitios, meta] = await Promise.all([
      this.leer('/data/sites.json', signal),
      this.leer('/data/meta.json', signal),
    ]);
    return parseDataset(sitios, meta);
  }

  private async leer(url: string, signal?: AbortSignal): Promise<unknown> {
    const respuesta = await this.peticion(url, { signal });
    if (!respuesta.ok) throw new Error(`No se pudo leer ${url}: ${respuesta.status}`);
    return respuesta.json();
  }
}
