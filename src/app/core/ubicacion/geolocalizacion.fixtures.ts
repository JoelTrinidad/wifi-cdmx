import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import type { Coordinates } from '../wifi/wifi.model';
import { UbicacionStore } from './ubicacion.store';

/** Un navegador que responde a la petición de ubicación cuando la prueba lo decide. */
export function crearGeolocalizacionFalsa() {
  const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
  const peticion = () => {
    const [exito, error] = getCurrentPosition.mock.lastCall ?? [];
    if (!exito || !error) throw new Error('Nadie ha pedido la ubicación');
    return { exito, error };
  };

  return {
    getCurrentPosition,
    watchPosition: vi.fn<Geolocation['watchPosition']>(),
    clearWatch: vi.fn<Geolocation['clearWatch']>(),
    responder({ lat, lng }: Coordinates): void {
      peticion().exito({ coords: { latitude: lat, longitude: lng } } as GeolocationPosition);
    },
    /** 1 es permiso denegado, 2 posición no disponible y 3 tiempo agotado. */
    fallar(code: 1 | 2 | 3): void {
      peticion().error({ code } as GeolocationPositionError);
    },
  };
}

/** Pide la ubicación y la responde, como si la persona hubiera dado permiso. */
export async function ubicar(
  falsa: ReturnType<typeof crearGeolocalizacionFalsa>,
  lugar: Coordinates,
): Promise<void> {
  const peticion = TestBed.inject(UbicacionStore).pedir();
  falsa.responder(lugar);
  await peticion;
}
