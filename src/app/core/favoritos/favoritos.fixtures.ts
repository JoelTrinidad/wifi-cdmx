import { vi } from 'vitest';
import { DATASET_DE_PRUEBA } from '../wifi/wifi.fixtures';
import type { WifiSite } from '../wifi/wifi.model';
import type { Favorito } from './favorito.model';
import type { FavoritosRepository } from './favoritos.repository';

// Favoritos y repositorio para las pruebas, sin Firebase.

export function favoritoDe(sitio: WifiSite, createdAt = new Date('2026-11-01')): Favorito {
  const { id: siteId, alcaldia, lat, lng } = sitio;
  return { siteId, alcaldia, lat, lng, createdAt };
}

export const [SITIO_A, SITIO_B] = DATASET_DE_PRUEBA.sites as [WifiSite, WifiSite];

export function crearRepositorioFalso(guardados: Favorito[] = []) {
  return {
    listar: vi.fn<FavoritosRepository['listar']>(async () => [...guardados]),
    guardar: vi.fn<FavoritosRepository['guardar']>(async () => undefined),
    quitar: vi.fn<FavoritosRepository['quitar']>(async () => undefined),
  };
}
