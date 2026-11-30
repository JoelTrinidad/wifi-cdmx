import { computed, inject, linkedSignal, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

const SECCIONES = ['mapa', 'recomendacion', 'favoritos'] as const;

export type Seccion = (typeof SECCIONES)[number];
export type VistaMovil = 'mapa' | 'lista';

/**
 * Sección activa y, en móvil, si se ve el mapa o la lista. La leen el shell, para
 * mostrar el mapa, y la vista, para el conmutador.
 */
@Service()
export class VistaStore {
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly seccion = computed<Seccion>(() => {
    const ruta = this.router.parseUrl(this.url()).root.children['primary']?.segments[0]?.path;
    return SECCIONES.find((seccion) => seccion === ruta) ?? 'mapa';
  });

  /** Cada sección empieza en la lista. */
  readonly vistaMovil = linkedSignal<Seccion, VistaMovil>({
    source: this.seccion,
    computation: () => 'lista',
  });

  mostrar(vista: VistaMovil): void {
    this.vistaMovil.set(vista);
  }
}
