import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { WifiRepository } from '../wifi/wifi.repository';
import { DATASET_PARA_RECOMENDAR } from './recomendacion.fixtures';
import { RecomendacionStore } from './recomendacion.store';

@Component({ template: '' })
class Vacia {}

async function crear(url: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_PARA_RECOMENDAR } },
    ],
  });
  const router = TestBed.inject(Router);
  const store = TestBed.inject(RecomendacionStore);
  const navegar = async (destino: string) => {
    await router.navigateByUrl(destino);
    await new Promise((resolver) => setTimeout(resolver));
  };
  await navegar(url);
  return { store, navegar };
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
});
