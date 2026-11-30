import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DATASET_DE_PRUEBA } from '../wifi/wifi.fixtures';
import { WifiRepository } from '../wifi/wifi.repository';
import { FiltroStore } from './filtro.store';

@Component({ template: '' })
class Vacia {}

async function crear(url: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_DE_PRUEBA } },
    ],
  });
  const router = TestBed.inject(Router);
  const store = TestBed.inject(FiltroStore);
  await router.navigateByUrl(url);
  await new Promise((resolver) => setTimeout(resolver));
  return { store, router };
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
});
