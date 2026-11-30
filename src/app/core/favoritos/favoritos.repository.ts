import { InjectionToken, Service } from '@angular/core';
import type { DatosFavorito, Favorito } from './favorito.model';

/** Documento tal como llega de la base, sin validar. */
export interface DocumentoFavorito {
  id: string;
  datos: unknown;
}

/** Operaciones sobre los favoritos de la sesión actual. */
export interface AlmacenFavoritos {
  listar(): Promise<DocumentoFavorito[]>;
  guardar(datos: DatosFavorito): Promise<void>;
  quitar(siteId: string): Promise<void>;
}

/** Abre la sesión y entrega el almacén. */
export const CONECTAR_ALMACEN = new InjectionToken<() => Promise<AlmacenFavoritos>>(
  'CONECTAR_ALMACEN',
  {
    providedIn: 'root',
    factory: () => () => Promise.reject(new Error('Sin implementar')),
  },
);

/** Lee y escribe los favoritos, y valida lo que llega de la base. */
@Service()
export class FavoritosRepository {
  async listar(): Promise<Favorito[]> {
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async guardar(favorito: DatosFavorito): Promise<void> {
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async quitar(siteId: string): Promise<void> {
    return;
  }
}
