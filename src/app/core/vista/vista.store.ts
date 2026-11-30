import { Service, signal } from '@angular/core';

export type Seccion = 'mapa' | 'recomendacion' | 'favoritos';
export type VistaMovil = 'mapa' | 'lista';

/** Sección activa y, en móvil, si se ve el mapa o la lista. */
@Service()
export class VistaStore {
  readonly seccion = signal<Seccion>('mapa').asReadonly();
  readonly vistaMovil = signal<VistaMovil>('lista').asReadonly();

  mostrar(vista: VistaMovil): void {
    throw new Error(`Sin implementar: ${vista}`);
  }
}
