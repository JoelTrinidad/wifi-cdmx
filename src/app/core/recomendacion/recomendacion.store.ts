import { computed, inject, linkedSignal, Service } from '@angular/core';
import { FiltroStore } from '../filtro/filtro.store';
import { UbicacionStore } from '../ubicacion/ubicacion.store';
import type { Coordinates } from '../wifi/wifi.model';
import { WifiStore } from '../wifi/wifi.store';
import type { Recomendacion } from './recomendacion.model';
import { recomendar } from './score';

export const POR_PAGINA = 10;

/** Un resultado con el número que lo identifica en la lista y en el mapa. */
export interface ResultadoNumerado extends Recomendacion {
  numero: number;
}

/**
 * Recomendación desde el centro de la alcaldía elegida o, sin ella, desde la ubicación,
 * con su página y su sitio seleccionado.
 */
@Service()
export class RecomendacionStore {
  private readonly datos = inject(WifiStore);
  private readonly filtro = inject(FiltroStore);
  private readonly ubicacion = inject(UbicacionStore);

  /** Sin alcaldía elegida se mide desde la ubicación, si la hay. */
  readonly desdeUbicacion = computed(
    () => !this.filtro.alcaldia() && this.ubicacion.posicion() !== null,
  );

  /** Desde donde se miden las distancias: la ubicación o el centro de la alcaldía. */
  readonly origen = computed<Coordinates | null>(() => {
    const alcaldia = this.filtro.alcaldia();
    if (!alcaldia) return this.ubicacion.posicion();
    return this.datos.centros()?.[alcaldia] ?? null;
  });

  readonly resultados = computed<Recomendacion[]>(() => {
    const origen = this.origen();
    return origen ? recomendar(origen, this.filtro.visibles(), this.datos.sitios()) : [];
  });

  readonly paginas = computed(() => Math.max(1, Math.ceil(this.resultados().length / POR_PAGINA)));

  readonly pagina = linkedSignal({
    source: this.origen,
    computation: () => 1,
  });

  readonly deLaPagina = computed<ResultadoNumerado[]>(() => {
    const inicio = (this.pagina() - 1) * POR_PAGINA;
    return this.resultados()
      .slice(inicio, inicio + POR_PAGINA)
      .map((resultado, i) => ({ ...resultado, numero: inicio + i + 1 }));
  });

  /** Id del sitio elegido; se olvida al cambiar de origen o de página. */
  readonly seleccion = linkedSignal<unknown, string | null>({
    source: () => [this.origen(), this.pagina()],
    computation: () => null,
  });

  irA(pagina: number): void {
    this.pagina.set(Math.min(Math.max(pagina, 1), this.paginas()));
  }

  seleccionar(id: string): void {
    this.seleccion.set(id);
  }
}
