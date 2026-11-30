import { computed, inject, resource, Service } from '@angular/core';
import { ALCALDIA_NAMES, type AlcaldiaId, type WifiSite } from './wifi.model';
import { WifiRepository } from './wifi.repository';

export type EstadoDatos = 'cargando' | 'error' | 'vacio' | 'listo';

export interface ConteoAlcaldia {
  alcaldia: AlcaldiaId;
  nombre: string;
  sitios: number;
  puntos: number;
}

/** Estado de los datos Wi-Fi para la interfaz. Se cargan una sola vez para toda la app. */
@Service()
export class WifiStore {
  private readonly repositorio = inject(WifiRepository);
  private readonly datos = resource({
    loader: ({ abortSignal }) => this.repositorio.cargar(abortSignal),
  });

  // `value()` lanza cuando el recurso falló; por eso se consulta antes con `hasValue()`.
  private readonly cargados = computed(() =>
    this.datos.hasValue() ? this.datos.value() : undefined,
  );

  readonly estado = computed<EstadoDatos>(() => {
    const datos = this.cargados();
    // Al reintentar, el error anterior sigue presente hasta que la carga termina.
    if (!datos) return this.datos.error() && !this.datos.isLoading() ? 'error' : 'cargando';
    return datos.sites.length === 0 ? 'vacio' : 'listo';
  });

  readonly sitios = computed<WifiSite[]>(() => this.cargados()?.sites ?? []);

  readonly fecha = computed(() => this.cargados()?.datasetDate ?? null);

  readonly centros = computed(() => this.cargados()?.centers ?? null);

  readonly conteos = computed<ConteoAlcaldia[]>(() => {
    const conteos = new Map<AlcaldiaId, ConteoAlcaldia>();
    for (const { alcaldia, accessPoints } of this.sitios()) {
      const conteo = conteos.get(alcaldia) ?? {
        alcaldia,
        nombre: ALCALDIA_NAMES[alcaldia],
        sitios: 0,
        puntos: 0,
      };
      conteo.sitios += 1;
      conteo.puntos += accessPoints;
      conteos.set(alcaldia, conteo);
    }
    return [...conteos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  });

  reintentar(): void {
    this.datos.reload();
  }
}
