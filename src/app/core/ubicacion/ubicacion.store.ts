import { inject, Service, signal } from '@angular/core';
import type { Coordinates } from '../wifi/wifi.model';
import { GEOLOCALIZACION } from './geolocalizacion';

export type EstadoUbicacion = 'sin-pedir' | 'buscando' | 'lista' | 'denegada' | 'no-disponible';

// Sin límite, un navegador que no encuentra la posición dejaría la búsqueda abierta. Una
// lectura de hace un minuto sirve para recomendar a pie.
const OPCIONES: PositionOptions = { timeout: 10_000, maximumAge: 60_000 };
/** `GeolocationPositionError.PERMISSION_DENIED`. */
const PERMISO_DENEGADO = 1;

const esCoordenada = ({ lat, lng }: Coordinates) => Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/**
 * La ubicación de la persona, que solo se pide cuando ella lo decide. Vive en memoria: no
 * se guarda ni va en la URL.
 */
@Service()
export class UbicacionStore {
  private readonly geolocalizacion = inject(GEOLOCALIZACION);
  /** Si el navegador puede dar la ubicación; si no, reintentar no sirve. */
  readonly disponible = this.geolocalizacion !== null;

  private readonly estadoActual = signal<EstadoUbicacion>('sin-pedir');
  readonly estado = this.estadoActual.asReadonly();
  private readonly ultima = signal<Coordinates | null>(null);
  readonly posicion = this.ultima.asReadonly();
  /** Identifica la petición vigente, para ignorar una respuesta que ya no se espera. */
  private intento = 0;

  /** Pide la ubicación. Resuelve en `true` si la obtuvo y la petición sigue vigente. */
  pedir(): Promise<boolean> {
    const geolocalizacion = this.geolocalizacion;
    if (!geolocalizacion) {
      this.terminar('no-disponible', null);
      return Promise.resolve(false);
    }
    if (this.estado() === 'buscando') return Promise.resolve(false);

    const intento = ++this.intento;
    this.estadoActual.set('buscando');
    return new Promise((resolver) => {
      const responder = (estado: EstadoUbicacion, posicion: Coordinates | null) => {
        const vigente = intento === this.intento;
        if (vigente) this.terminar(estado, posicion);
        resolver(vigente && posicion !== null);
      };

      geolocalizacion.getCurrentPosition(
        ({ coords }) => {
          const lugar = { lat: coords.latitude, lng: coords.longitude };
          if (esCoordenada(lugar)) responder('lista', lugar);
          else responder('no-disponible', null);
        },
        ({ code }) => responder(code === PERMISO_DENEGADO ? 'denegada' : 'no-disponible', null),
        OPCIONES,
      );
    });
  }

  /** Abandona la petición en curso y quita el aviso de error. */
  descartar(): void {
    this.intento++;
    this.estadoActual.set(this.posicion() ? 'lista' : 'sin-pedir');
  }

  private terminar(estado: EstadoUbicacion, posicion: Coordinates | null): void {
    this.estadoActual.set(estado);
    this.ultima.set(posicion);
  }
}
