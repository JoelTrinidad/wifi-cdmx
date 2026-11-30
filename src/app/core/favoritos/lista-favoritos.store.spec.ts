import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DATASET_PARA_RECOMENDAR } from '../recomendacion/recomendacion.fixtures';
import type { WifiSite } from '../wifi/wifi.model';
import { WifiRepository } from '../wifi/wifi.repository';
import { crearRepositorioFalso, favoritoDe } from './favoritos.fixtures';
import { FavoritosRepository } from './favoritos.repository';
import { FavoritosStore } from './favoritos.store';
import { ListaFavoritosStore } from './lista-favoritos.store';

@Component({ template: '' })
class Vacia {}

const [PRIMERO, SEGUNDO] = DATASET_PARA_RECOMENDAR.sites as [WifiSite, WifiSite];
const DESAPARECIDO = { ...favoritoDe(PRIMERO), siteId: 'sitio-que-no-existe' };

async function crear(url = '/favoritos') {
  const repositorio = crearRepositorioFalso([
    favoritoDe(SEGUNDO),
    DESAPARECIDO,
    favoritoDe(PRIMERO),
  ]);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_PARA_RECOMENDAR } },
      { provide: FavoritosRepository, useValue: repositorio },
    ],
  });
  await TestBed.inject(Router).navigateByUrl(url);
  const favoritos = TestBed.inject(FavoritosStore);
  const lista = TestBed.inject(ListaFavoritosStore);
  favoritos.cargar();
  await TestBed.inject(ApplicationRef).whenStable();
  return { favoritos, lista };
}

describe('ListaFavoritosStore', () => {
  it('numera solo los sitios que siguen en los datos', async () => {
    const { lista } = await crear();

    expect(lista.elementos().map((e) => [e.sitio?.id ?? null, e.numero])).toEqual([
      [SEGUNDO.id, 1],
      [null, null],
      [PRIMERO.id, 2],
    ]);
  });

  it('sin origen no calcula distancias', async () => {
    const { lista } = await crear();

    expect(lista.origen()).toBeNull();
    expect(lista.elementos().map((e) => e.distancia)).toEqual([null, null, null]);
  });

  it('con alcaldía mide desde su centro', async () => {
    const { lista } = await crear('/favoritos?alcaldia=iztapalapa');

    expect(lista.origen()).toEqual(DATASET_PARA_RECOMENDAR.centers.iztapalapa);
    expect(lista.elementos().map((e) => e.distancia)).toEqual([
      '100 m al norte',
      null,
      '50 m al norte',
    ]);
  });

  it('olvida la selección cuando el sitio deja de ser favorito', async () => {
    const { favoritos, lista } = await crear();
    lista.seleccionar(PRIMERO.id);
    expect(lista.seleccion()).toBe(PRIMERO.id);

    await favoritos.alternar(PRIMERO);

    expect(lista.seleccion()).toBeNull();
  });
});
