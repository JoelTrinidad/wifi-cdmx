/* eslint-disable @typescript-eslint/no-unused-vars */
import { Service, signal } from '@angular/core';
import type { WifiSite } from '../wifi/wifi.model';
import type { Favorito } from './favorito.model';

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
  readonly estado = signal<EstadoFavoritos>('cargando').asReadonly();
  readonly lista = signal<Favorito[]>([]).asReadonly();
  /** Ya se sabe qué está guardado, así que se puede cambiar. */
  readonly listos = signal(false).asReadonly();
  readonly fallo = signal<CambioFallido | null>(null).asReadonly();
  /** `vez` distingue dos anuncios seguidos con el mismo texto. */
  readonly anuncio = signal({ texto: '', vez: 0 }).asReadonly();

  cargar(): void {
    return;
  }

  reintentarCarga(): void {
    return;
  }

  esFavorito(siteId: string): boolean {
    return false;
  }

  async alternar(sitio: WifiSite): Promise<void> {
    return;
  }

  async quitar(favorito: Favorito): Promise<void> {
    return;
  }

  async reintentarCambio(): Promise<void> {
    return;
  }

  cerrarFallo(): void {
    return;
  }
}
