import { computed, inject, Service, signal } from '@angular/core';
import { distanciaM, rumboDe, textoDistancia } from '../recomendacion/distancia';
import { RecomendacionStore } from '../recomendacion/recomendacion.store';
import type { WifiSite } from '../wifi/wifi.model';
import { WifiStore } from '../wifi/wifi.store';
import type { Favorito } from './favorito.model';
import { FavoritosStore } from './favoritos.store';

/** Un favorito cruzado con los datos del mapa. */
export interface ElementoFavorito {
  favorito: Favorito;
  /** `null` si el sitio ya no está en los datos. */
  sitio: WifiSite | null;
  /** El de su tarjeta y su marcador; `null` si no se puede señalar en el mapa. */
  numero: number | null;
  /** Desde el origen, con su rumbo; `null` si no hay origen. */
  distancia: string | null;
}

/** Favoritos listos para mostrar en la lista y en el mapa, con el sitio seleccionado. */
@Service()
export class ListaFavoritosStore {
  private readonly favoritos = inject(FavoritosStore);
  private readonly datos = inject(WifiStore);

  private readonly recomendacion = inject(RecomendacionStore);

  /** El mismo desde el que mide la recomendación. */
  readonly origen = this.recomendacion.origen;
  readonly desdeUbicacion = this.recomendacion.desdeUbicacion;

  private readonly sitios = computed(
    () => new Map(this.datos.sitios().map((sitio) => [sitio.id, sitio])),
  );

  readonly elementos = computed<ElementoFavorito[]>(() => {
    const origen = this.origen();
    let ultimo = 0;
    return this.favoritos.lista().map((favorito) => {
      const sitio = this.sitios().get(favorito.siteId) ?? null;
      return {
        favorito,
        sitio,
        numero: sitio ? ++ultimo : null,
        distancia:
          sitio && origen
            ? textoDistancia(distanciaM(origen, sitio), rumboDe(origen, sitio))
            : null,
      };
    });
  });

  private readonly elegido = signal<string | null>(null);

  /** Id del sitio elegido, mientras siga en la lista. */
  readonly seleccion = computed(() => {
    const elegido = this.elegido();
    return this.elementos().some(({ sitio }) => sitio?.id === elegido) ? elegido : null;
  });

  seleccionar(siteId: string): void {
    this.elegido.set(siteId);
  }
}
