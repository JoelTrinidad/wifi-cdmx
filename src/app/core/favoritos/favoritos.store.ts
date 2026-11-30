import { computed, inject, resource, Service, signal } from '@angular/core';
import type { WifiSite } from '../wifi/wifi.model';
import { masRecientePrimero, type Favorito } from './favorito.model';
import { FavoritosRepository } from './favoritos.repository';

export type EstadoFavoritos = 'cargando' | 'error' | 'vacio' | 'listo';

/** Una escritura que no se pudo completar, para avisar y reintentar. */
export interface CambioFallido {
  favorito: Favorito;
  /** `true` si se intentaba guardar; `false`, quitar. */
  guardar: boolean;
}

/** Favoritos de la sesión. Los cambios se ven de inmediato y se revierten si fallan. */
@Service()
export class FavoritosStore {
  private readonly repositorio = inject(FavoritosRepository);
  private readonly pedidos = signal(false);
  private readonly datos = resource({
    // Sin parámetros no carga: así Mapa no abre una sesión que no usa.
    params: () => (this.pedidos() ? true : undefined),
    loader: () => this.repositorio.listar(),
  });

  readonly estado = computed<EstadoFavoritos>(() => {
    // Al reintentar, el error anterior sigue presente hasta que la carga termina.
    if (this.datos.error() && !this.datos.isLoading()) return 'error';
    if (!this.datos.hasValue()) return 'cargando';
    return this.datos.value().length === 0 ? 'vacio' : 'listo';
  });

  readonly lista = computed<Favorito[]>(() => (this.datos.hasValue() ? this.datos.value() : []));
  private readonly guardados = computed(() => new Set(this.lista().map(({ siteId }) => siteId)));

  /** Ya se sabe qué está guardado, así que se puede cambiar. */
  readonly listos = computed(() => this.estado() === 'listo' || this.estado() === 'vacio');

  private readonly cambioFallido = signal<CambioFallido | null>(null);
  readonly fallo = this.cambioFallido.asReadonly();

  private readonly ultimoAnuncio = signal({ texto: '', vez: 0 });
  /** `vez` distingue dos anuncios seguidos con el mismo texto. */
  readonly anuncio = this.ultimoAnuncio.asReadonly();

  /** Última escritura en curso de cada sitio. */
  private readonly turnos = new Map<string, Promise<unknown>>();
  /** Si cada sitio con escrituras en curso está guardado en el servidor. */
  private readonly confirmados = new Map<string, boolean>();

  cargar(): void {
    this.pedidos.set(true);
  }

  reintentarCarga(): void {
    this.datos.reload();
  }

  esFavorito(siteId: string): boolean {
    return this.guardados().has(siteId);
  }

  /** Guarda el sitio, o lo quita si ya estaba guardado. */
  alternar({ id: siteId, alcaldia, lat, lng }: WifiSite): Promise<void> {
    const guardado = this.lista().find((favorito) => favorito.siteId === siteId);
    const favorito = guardado ?? { siteId, alcaldia, lat, lng, createdAt: new Date() };
    return this.cambiar(favorito, !guardado);
  }

  quitar(favorito: Favorito): Promise<void> {
    return this.cambiar(favorito, false);
  }

  async reintentarCambio(): Promise<void> {
    const fallido = this.cambioFallido();
    if (fallido) await this.cambiar(fallido.favorito, fallido.guardar);
  }

  cerrarFallo(): void {
    this.cambioFallido.set(null);
  }

  private async cambiar(favorito: Favorito, guardar: boolean): Promise<void> {
    if (!this.listos()) return;
    const id = favorito.siteId;
    const anterior = this.turnos.get(id);
    if (!anterior) this.confirmados.set(id, this.esFavorito(id));

    this.cambioFallido.set(null);
    this.aplicar(favorito, guardar);
    this.ultimoAnuncio.update(({ vez }) => ({
      texto: guardar ? 'Guardado en favoritos' : 'Quitado de favoritos',
      vez: vez + 1,
    }));

    // Las escrituras de un mismo sitio van en orden, para que gane la última pulsación.
    const escritura = Promise.resolve(anterior).then(async () => {
      if (guardar) await this.repositorio.guardar(favorito);
      else await this.repositorio.quitar(id);
      this.confirmados.set(id, guardar);
    });
    const turno = escritura.catch(() => undefined);
    this.turnos.set(id, turno);

    try {
      await escritura;
    } catch {
      // Si hay una pulsación posterior, esa decide cómo queda el sitio.
      if (this.turnos.get(id) !== turno) return;
      const enServidor = this.confirmados.get(id) === true;
      if (enServidor === guardar) return;
      this.aplicar(favorito, enServidor);
      this.cambioFallido.set({ favorito, guardar });
    } finally {
      if (this.turnos.get(id) === turno) this.turnos.delete(id);
    }
  }

  /** Cambia la lista local, conservando el orden por fecha. */
  private aplicar(favorito: Favorito, guardar: boolean): void {
    this.datos.update((lista = []) => {
      const resto = lista.filter(({ siteId }) => siteId !== favorito.siteId);
      return guardar ? [...resto, favorito].sort(masRecientePrimero) : resto;
    });
  }
}
