import { computed, inject, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { UbicacionStore } from '../ubicacion/ubicacion.store';
import { ALCALDIA_IDS, type AlcaldiaId } from '../wifi/wifi.model';
import { WifiStore } from '../wifi/wifi.store';
import type { ControlDeBusqueda } from './enfocar-busqueda';

/**
 * Filtro por alcaldía que comparten las vistas y el mapa. Su valor vive en la URL
 * (`?alcaldia=`), así que atrás, recargar y compartir el enlace lo conservan.
 */
@Service()
export class FiltroStore {
  private readonly router = inject(Router);
  private readonly datos = inject(WifiStore);
  private readonly ubicacion = inject(UbicacionStore);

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
   * Elegir una alcaldía lleva a Recomendación. «Todas» también si hay ubicación, desde
   * donde se puede recomendar en toda la ciudad; si no, lleva a Mapa.
   */
  elegir(alcaldia: AlcaldiaId | null): Promise<boolean> {
    this.ubicacion.descartar();
    const recomendar = alcaldia !== null || this.ubicacion.posicion() !== null;
    return this.ir(recomendar ? '/recomendacion' : '/mapa', alcaldia, 'selector');
  }

  /** Quita la alcaldía y lleva a Mapa. */
  quitar(): Promise<boolean> {
    this.ubicacion.descartar();
    return this.ir('/mapa', null, 'selector');
  }

  /**
   * Pide la ubicación y, si la obtiene, recomienda desde ella en toda la ciudad. Si
   * mientras tanto la persona navegó, no la mueve de donde está.
   */
  async usarUbicacion(): Promise<void> {
    const desde = this.router.url;
    if (!(await this.ubicacion.pedir()) || this.router.url !== desde) return;
    await this.ir('/recomendacion', null, 'ubicacion');
  }

  /** La marca `enfocarBusqueda` pide a la vista nueva dejar el foco en ese control. */
  private ir(
    ruta: string,
    alcaldia: AlcaldiaId | null,
    control: ControlDeBusqueda,
  ): Promise<boolean> {
    // `null` borra el parámetro.
    return this.router.navigate([ruta], {
      queryParams: { alcaldia },
      queryParamsHandling: 'merge',
      state: { enfocarBusqueda: control },
    });
  }
}
