import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GEOLOCALIZACION } from '../ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa, ubicar } from '../ubicacion/geolocalizacion.fixtures';
import { UbicacionStore } from '../ubicacion/ubicacion.store';
import { DATASET_DE_PRUEBA } from '../wifi/wifi.fixtures';
import { WifiRepository } from '../wifi/wifi.repository';
import { FiltroStore } from './filtro.store';

@Component({ template: '' })
class Vacia {}

const AQUI = { lat: 19.357, lng: -99.092 };

async function crear(url: string) {
  const geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_DE_PRUEBA } },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
  });
  const router = TestBed.inject(Router);
  const store = TestBed.inject(FiltroStore);
  await router.navigateByUrl(url);
  await new Promise((resolver) => setTimeout(resolver));
  return { store, router, geolocalizacion };
}

describe('FiltroStore', () => {
  it('sin parámetro muestra todos los sitios', async () => {
    const { store } = await crear('/mapa');

    expect(store.alcaldia()).toBeNull();
    expect(store.visibles().length).toBe(3);
  });

  it('toma la alcaldía de la URL y filtra los sitios', async () => {
    const { store } = await crear('/mapa?alcaldia=iztapalapa');

    expect(store.alcaldia()).toBe('iztapalapa');
    expect(store.visibles().map((sitio) => sitio.alcaldia)).toEqual(['iztapalapa', 'iztapalapa']);
  });

  it('ignora una alcaldía desconocida', async () => {
    const { store } = await crear('/mapa?alcaldia=narnia');

    expect(store.alcaldia()).toBeNull();
    expect(store.visibles().length).toBe(3);
  });

  it('al elegir una alcaldía la guarda en la URL y lleva a Recomendación', async () => {
    const { store, router } = await crear('/mapa');

    await store.elegir('coyoacan');

    expect(router.url).toBe('/recomendacion?alcaldia=coyoacan');
    expect(store.visibles().length).toBe(1);
  });

  it('al quitar el filtro limpia la URL y vuelve a Mapa', async () => {
    const { store, router } = await crear('/recomendacion?alcaldia=coyoacan');

    await store.elegir(null);

    expect(router.url).toBe('/mapa');
    expect(store.alcaldia()).toBeNull();
  });

  describe('con ubicación', () => {
    it('al obtenerla quita la alcaldía y lleva a Recomendación', async () => {
      const { store, router, geolocalizacion } = await crear('/mapa?alcaldia=coyoacan');
      const peticion = store.usarUbicacion();

      geolocalizacion.responder(AQUI);
      await peticion;

      expect(router.url).toBe('/recomendacion');
    });

    it('si no la obtiene se queda donde estaba', async () => {
      const { store, router, geolocalizacion } = await crear('/mapa?alcaldia=coyoacan');
      const peticion = store.usarUbicacion();

      geolocalizacion.fallar(1);
      await peticion;

      expect(geolocalizacion.getCurrentPosition).toHaveBeenCalledOnce();
      expect(router.url).toBe('/mapa?alcaldia=coyoacan');
    });

    it('si la persona ya se fue a otro lado, no la mueve', async () => {
      const { store, router, geolocalizacion } = await crear('/mapa');
      const peticion = store.usarUbicacion();
      await router.navigateByUrl('/favoritos');

      geolocalizacion.responder(AQUI);
      await peticion;

      expect(router.url).toBe('/favoritos');
    });

    it('«Todas las alcaldías» recomienda en toda la ciudad', async () => {
      const { store, router, geolocalizacion } = await crear('/recomendacion?alcaldia=coyoacan');
      await ubicar(geolocalizacion, AQUI);

      await store.elegir(null);

      expect(router.url).toBe('/recomendacion');
    });

    it('quitar el filtro lleva a Mapa', async () => {
      const { store, router, geolocalizacion } = await crear('/mapa?alcaldia=coyoacan');
      await ubicar(geolocalizacion, AQUI);

      await store.quitar();

      expect(router.url).toBe('/mapa');
    });

    it('elegir una alcaldía quita el aviso de ubicación', async () => {
      const { store, geolocalizacion } = await crear('/mapa');
      const peticion = store.usarUbicacion();
      geolocalizacion.fallar(1);
      await peticion;

      await store.elegir('coyoacan');

      expect(TestBed.inject(UbicacionStore).estado()).toBe('sin-pedir');
    });
  });
});
