import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { WifiDataset } from './wifi-dataset';
import { DATASET_DE_PRUEBA } from './wifi.fixtures';
import type { WifiSite } from './wifi.model';
import { WifiRepository } from './wifi.repository';
import { WifiStore } from './wifi.store';

function crear(cargar: () => Promise<WifiDataset>) {
  const repositorio = { cargar: vi.fn(cargar) };
  TestBed.configureTestingModule({
    providers: [{ provide: WifiRepository, useValue: repositorio }],
  });
  return { store: TestBed.inject(WifiStore), repositorio };
}

const asentar = () => TestBed.inject(ApplicationRef).whenStable();

describe('WifiStore', () => {
  it('empieza cargando y sin sitios', () => {
    const { store } = crear(() => new Promise(() => undefined));
    TestBed.tick();

    expect(store.estado()).toBe('cargando');
    expect(store.sitios()).toEqual([]);
    expect(store.fecha()).toBeNull();
  });

  it('queda listo con los sitios y la fecha de los datos', async () => {
    const { store } = crear(async () => DATASET_DE_PRUEBA);

    await asentar();

    expect(store.estado()).toBe('listo');
    expect(store.sitios()).toEqual(DATASET_DE_PRUEBA.sites);
    expect(store.fecha()).toBe('2025-09-08');
  });

  it('queda vacío si no hay sitios', async () => {
    const { store } = crear(async () => ({ ...DATASET_DE_PRUEBA, sites: [] }));

    await asentar();

    expect(store.estado()).toBe('vacio');
  });

  it('queda en error si la carga falla', async () => {
    const { store } = crear(() => Promise.reject(new Error('sin red')));

    await asentar();

    expect(store.estado()).toBe('error');
    expect(store.sitios()).toEqual([]);
  });

  it('al reintentar vuelve a cargar y se recupera', async () => {
    let intentos = 0;
    const { store, repositorio } = crear(async () => {
      if (++intentos === 1) throw new Error('sin red');
      return DATASET_DE_PRUEBA;
    });
    await asentar();

    store.reintentar();
    await asentar();

    expect(repositorio.cargar).toHaveBeenCalledTimes(2);
    expect(store.estado()).toBe('listo');
  });

  it('mientras reintenta indica que está cargando', async () => {
    let intentos = 0;
    const { store } = crear(() =>
      ++intentos === 1 ? Promise.reject(new Error('sin red')) : new Promise(() => undefined),
    );
    await asentar();

    store.reintentar();
    // Sin `asentar()`: la segunda carga nunca termina.
    TestBed.tick();

    expect(store.estado()).toBe('cargando');
  });

  it('cuenta sitios y puntos de acceso por alcaldía, en orden alfabético', async () => {
    // Va al final de los datos y debe quedar primero: el acento de «Álvaro» no altera el orden.
    const alvaroObregon: WifiSite = {
      id: '19.360000_-99.190000',
      lat: 19.36,
      lng: -99.19,
      alcaldia: 'alvaro-obregon',
      programs: ['Pilares'],
      accessPoints: 5,
    };
    const { store } = crear(async () => ({
      ...DATASET_DE_PRUEBA,
      sites: [...DATASET_DE_PRUEBA.sites, alvaroObregon],
    }));

    await asentar();

    expect(store.conteos()).toEqual([
      { alcaldia: 'alvaro-obregon', nombre: 'Álvaro Obregón', sitios: 1, puntos: 5 },
      { alcaldia: 'coyoacan', nombre: 'Coyoacán', sitios: 1, puntos: 2 },
      { alcaldia: 'iztapalapa', nombre: 'Iztapalapa', sitios: 2, puntos: 4 },
    ]);
  });
});
