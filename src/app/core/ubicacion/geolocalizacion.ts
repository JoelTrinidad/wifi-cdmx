import { InjectionToken } from '@angular/core';

/** La geolocalización del navegador, o `null` si no la ofrece. */
export const GEOLOCALIZACION = new InjectionToken<Geolocation | null>('GEOLOCALIZACION', {
  providedIn: 'root',
  factory: () => globalThis.navigator?.geolocation ?? null,
});
