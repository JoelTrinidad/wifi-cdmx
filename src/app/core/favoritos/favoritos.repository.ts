import { inject, InjectionToken, Service } from '@angular/core';
import { ALCALDIA_IDS } from '../wifi/wifi.model';
import { masRecientePrimero, type DatosFavorito, type Favorito } from './favorito.model';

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

/** Abre la sesión y entrega el almacén. El SDK de Firebase se descarga hasta entonces. */
export const CONECTAR_ALMACEN = new InjectionToken<() => Promise<AlmacenFavoritos>>(
  'CONECTAR_ALMACEN',
  {
    providedIn: 'root',
    factory: () => async () => (await import('./almacen-firestore')).conectarFirestore(),
  },
);

const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null;

const esNumero = (valor: unknown): valor is number => Number.isFinite(valor);

/** Los `Timestamp` de Firestore se reconocen por `toDate()`, sin depender del SDK. */
function leerFecha(valor: unknown): Date | null {
  if (!esObjeto(valor) || typeof valor['toDate'] !== 'function') return null;
  const fecha: unknown = valor['toDate']();
  return fecha instanceof Date && !Number.isNaN(fecha.getTime()) ? fecha : null;
}

function leerFavorito({ id, datos }: DocumentoFavorito): Favorito | null {
  if (!esObjeto(datos)) return null;
  const { siteId, lat, lng } = datos;
  const alcaldia = ALCALDIA_IDS.find((valida) => valida === datos['alcaldia']);
  const createdAt = leerFecha(datos['createdAt']);
  if (siteId !== id || !alcaldia || !esNumero(lat) || !esNumero(lng) || !createdAt) return null;
  return { siteId: id, alcaldia, lat, lng, createdAt };
}

/** Lee y escribe los favoritos, y valida lo que llega de la base. */
@Service()
export class FavoritosRepository {
  private readonly conectar = inject(CONECTAR_ALMACEN);
  private conexion: Promise<AlmacenFavoritos> | null = null;

  /** Del más reciente al más antiguo; descarta los documentos que no cumplen el contrato. */
  async listar(): Promise<Favorito[]> {
    const almacen = await this.almacen();
    const documentos = await almacen.listar();
    return documentos
      .map(leerFavorito)
      .filter((favorito) => favorito !== null)
      .sort(masRecientePrimero);
  }

  async guardar({ siteId, alcaldia, lat, lng }: DatosFavorito): Promise<void> {
    const almacen = await this.almacen();
    // Campo por campo: las reglas rechazan cualquier campo de más.
    await almacen.guardar({ siteId, alcaldia, lat, lng });
  }

  async quitar(siteId: string): Promise<void> {
    const almacen = await this.almacen();
    await almacen.quitar(siteId);
  }

  private almacen(): Promise<AlmacenFavoritos> {
    // Una conexión fallida no se conserva, para que reintentar sirva de algo.
    this.conexion ??= this.conectar().catch((error: unknown) => {
      this.conexion = null;
      throw error;
    });
    return this.conexion;
  }
}
