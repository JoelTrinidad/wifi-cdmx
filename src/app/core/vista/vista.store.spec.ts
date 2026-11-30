import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VistaStore } from './vista.store';

@Component({ template: '' })
class Vacia {}

async function crear(url: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', component: Vacia }])],
  });
  const router = TestBed.inject(Router);
  const store = TestBed.inject(VistaStore);
  const ir = async (destino: string) => {
    await router.navigateByUrl(destino);
    await new Promise((resolver) => setTimeout(resolver));
  };
  await ir(url);
  return { store, ir };
}

describe('VistaStore', () => {
  it.each([
    ['/', 'mapa'],
    ['/mapa?alcaldia=coyoacan', 'mapa'],
    ['/recomendacion?alcaldia=coyoacan', 'recomendacion'],
    ['/favoritos', 'favoritos'],
  ])('en %s la sección es %s', async (url, seccion) => {
    const { store } = await crear(url);

    expect(store.seccion()).toBe(seccion);
  });

  it('en móvil empieza en la lista y puede mostrar el mapa', async () => {
    const { store } = await crear('/recomendacion');
    expect(store.vistaMovil()).toBe('lista');

    store.mostrar('mapa');

    expect(store.vistaMovil()).toBe('mapa');
  });

  it('conserva la vista al cambiar solo la alcaldía', async () => {
    const { store, ir } = await crear('/recomendacion?alcaldia=coyoacan');
    store.mostrar('mapa');

    await ir('/recomendacion?alcaldia=iztapalapa');

    expect(store.vistaMovil()).toBe('mapa');
  });

  it('vuelve a la lista al cambiar de sección', async () => {
    const { store, ir } = await crear('/recomendacion');
    store.mostrar('mapa');

    await ir('/favoritos');

    expect(store.vistaMovil()).toBe('lista');
  });
});
