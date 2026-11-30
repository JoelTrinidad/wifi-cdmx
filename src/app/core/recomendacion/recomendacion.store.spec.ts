import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GEOLOCALIZACION } from '../ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa, ubicar } from '../ubicacion/geolocalizacion.fixtures';
import { WifiRepository } from '../wifi/wifi.repository';
import { DATASET_PARA_RECOMENDAR } from './recomendacion.fixtures';
import { RecomendacionStore } from './recomendacion.store';

@Component({ template: '' })
class Vacia {}

const AQUI = { lat: 19.357, lng: -99.092 };

async function crear(url: string) {
  const geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_PARA_RECOMENDAR } },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
  });
  const router = TestBed.inject(Router);
  const store = TestBed.inject(RecomendacionStore);
  const navegar = async (destino: string) => {
    await router.navigateByUrl(destino);
    await new Promise((resolver) => setTimeout(resolver));
  };
  await navegar(url);
  return { store, navegar, geolocalizacion };
}

describe('RecomendacionStore', () => {
  it('sin alcaldía no hay origen ni resultados', async () => {
    const { store } = await crear('/recomendacion');

    expect(store.origen()).toBeNull();
    expect(store.resultados()).toEqual([]);
  });

  it('mide desde el centro de la alcaldía y pagina de diez en diez', async () => {
    const { store } = await crear('/recomendacion?alcaldia=iztapalapa');

    expect(store.origen()).toEqual({ lat: 19.357, lng: -99.092 });
    expect(store.resultados().length).toBe(12);
    expect(store.paginas()).toBe(2);
    expect(store.deLaPagina().map((r) => r.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('numera la segunda página a continuación', async () => {
    const { store } = await crear('/recomendacion?alcaldia=iztapalapa');

    store.irA(2);

    expect(store.deLaPagina().map((r) => r.numero)).toEqual([11, 12]);
  });

  it('no sale del rango de páginas', async () => {
    const { store } = await crear('/recomendacion?alcaldia=iztapalapa');

    store.irA(9);
    expect(store.pagina()).toBe(2);

    store.irA(0);
    expect(store.pagina()).toBe(1);
  });

  it('selecciona un sitio y lo olvida al cambiar de página', async () => {
    const { store } = await crear('/recomendacion?alcaldia=iztapalapa');

    store.seleccionar('sitio-02');
    expect(store.seleccion()).toBe('sitio-02');

    store.irA(2);
    expect(store.seleccion()).toBeNull();
  });

  it('vuelve a la primera página al cambiar de alcaldía', async () => {
    const { store, navegar } = await crear('/recomendacion?alcaldia=iztapalapa');
    store.irA(2);

    await navegar('/recomendacion?alcaldia=coyoacan');

    expect(store.pagina()).toBe(1);
  });

  it('sin alcaldía mide desde la ubicación y busca en toda la ciudad', async () => {
    const { store, geolocalizacion } = await crear('/recomendacion');

    await ubicar(geolocalizacion, AQUI);

    expect(store.desdeUbicacion()).toBe(true);
    expect(store.origen()).toEqual(AQUI);
    expect(store.resultados().length).toBe(12);
  });

  it('con una alcaldía elegida mide desde su centro, haya o no ubicación', async () => {
    const { store, geolocalizacion } = await crear('/recomendacion?alcaldia=iztapalapa');

    await ubicar(geolocalizacion, { lat: 19.36, lng: -99.09 });

    expect(store.desdeUbicacion()).toBe(false);
    expect(store.origen()).toEqual({ lat: 19.357, lng: -99.092 });
  });

  it('vuelve a la primera página con una ubicación nueva', async () => {
    const { store, geolocalizacion } = await crear('/recomendacion');
    await ubicar(geolocalizacion, AQUI);
    store.irA(2);

    await ubicar(geolocalizacion, { lat: 19.3571, lng: -99.092 });

    expect(store.pagina()).toBe(1);
  });
});
