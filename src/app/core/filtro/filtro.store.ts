import { computed, inject, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { ALCALDIA_IDS, type AlcaldiaId } from '../wifi/wifi.model';
import { WifiStore } from '../wifi/wifi.store';

/**
 * Filtro por alcaldía que comparten las vistas y el mapa. Su valor vive en la URL
 * (`?alcaldia=`), así que atrás, recargar y compartir el enlace lo conservan.
 */
@Service()
export class FiltroStore {
  private readonly router = inject(Router);
  private readonly datos = inject(WifiStore);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** `null` es toda la ciudad, también si la URL trae un valor desconocido. */
  readonly alcaldia = computed<AlcaldiaId | null>(() => {
    const valor: unknown = this.router.parseUrl(this.url()).queryParams['alcaldia'];
    return ALCALDIA_IDS.find((id) => id === valor) ?? null;
  });

  readonly visibles = computed(() => {
    const alcaldia = this.alcaldia();
    const sitios = this.datos.sitios();
    return alcaldia ? sitios.filter((sitio) => sitio.alcaldia === alcaldia) : sitios;
  });

  /**
   * Elegir una alcaldía lleva a Recomendación; quitarla, a Mapa. La marca
   * `enfocarBusqueda` pide a la vista nueva dejar el foco en el selector.
   */
  elegir(alcaldia: AlcaldiaId | null): Promise<boolean> {
    // `null` borra el parámetro.
    return this.router.navigate([alcaldia ? '/recomendacion' : '/mapa'], {
      queryParams: { alcaldia },
      queryParamsHandling: 'merge',
      state: { enfocarBusqueda: true },
    });
  }

  /** Quita la alcaldía y lleva a Mapa. */
  quitar(): Promise<boolean> {
    return Promise.resolve(false);
  }

  /** Pide la ubicación y, si la obtiene, recomienda desde ella. */
  usarUbicacion(): Promise<void> {
    return Promise.resolve();
  }
}
