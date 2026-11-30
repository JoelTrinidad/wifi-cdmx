import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DATASET_PARA_RECOMENDAR } from '../../core/recomendacion/recomendacion.fixtures';
import { RecomendacionStore } from '../../core/recomendacion/recomendacion.store';
import type { WifiDataset } from '../../core/wifi/wifi-dataset';
import { WifiRepository } from '../../core/wifi/wifi.repository';
import { VistaRecomendacion } from './vista-recomendacion';

@Component({ template: '' })
class Vacia {}

async function crear(
  url = '/recomendacion?alcaldia=iztapalapa',
  cargar: () => Promise<WifiDataset> = async () => DATASET_PARA_RECOMENDAR,
) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar } },
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  const fixture = TestBed.createComponent(VistaRecomendacion);
  const raiz = fixture.nativeElement as HTMLElement;
  document.body.append(raiz);
  await fixture.whenStable();
  return { fixture, raiz, router };
}

const anuncio = (raiz: HTMLElement) =>
  raiz.querySelector('[aria-live="polite"]')?.textContent?.trim();

describe('VistaRecomendacion', () => {
  afterEach(() => document.body.replaceChildren());

  it('sin alcaldía pide elegir desde dónde buscar', async () => {
    const { raiz } = await crear('/recomendacion');

    expect(raiz.querySelector('app-estado-panel')?.textContent).toContain(
      'Elige desde dónde buscar',
    );
    expect(raiz.querySelector('app-estado-panel button')).toBeNull();
    expect(raiz.querySelector('select')).not.toBeNull();
    expect(raiz.querySelector('ol')).toBeNull();
  });

  it('lista diez resultados numerados y marca solo el primero como recomendado', async () => {
    const { raiz } = await crear();

    const tarjetas = [...raiz.querySelectorAll('ol app-tarjeta-resultado')];
    expect(tarjetas.length).toBe(10);
    expect(tarjetas[0]?.textContent).toContain('Resultado 1:');
    expect(tarjetas.filter((t) => t.textContent?.includes('Recomendado')).length).toBe(1);
  });

  it('dice desde dónde mide y cómo se ordena', async () => {
    const { raiz } = await crear();

    expect(raiz.textContent).toContain('Desde el centro de la alcaldía');
    expect(raiz.querySelector('details summary')?.textContent?.trim()).toBe('¿Cómo se ordena?');
    expect(raiz.querySelector('details')?.textContent).toContain('60 %');
  });

  it('anuncia cuántos resultados hay', async () => {
    const { raiz } = await crear();

    expect(anuncio(raiz)).toBe('12 sitios en Iztapalapa, ordenados por puntuación. Página 1 de 2.');
  });

  it('al cambiar de página lo anuncia y enfoca el encabezado de la lista', async () => {
    const { fixture, raiz } = await crear();

    [...raiz.querySelectorAll<HTMLButtonElement>('app-paginador button')].at(-1)?.click();
    await fixture.whenStable();

    expect(raiz.querySelectorAll('ol li').length).toBe(2);
    expect(raiz.querySelector('ol')?.getAttribute('start')).toBe('11');
    expect(anuncio(raiz)).toBe('Página 2 de 2');
    expect(document.activeElement?.textContent?.trim()).toBe('Sitios recomendados');
  });

  it('marca la tarjeta elegida', async () => {
    const { fixture, raiz } = await crear();

    raiz.querySelectorAll<HTMLButtonElement>('ol button')[1]?.click();
    await fixture.whenStable();

    const filas = raiz.querySelectorAll('ol li');
    expect(filas[1]?.textContent).toContain('Seleccionado');
    expect(filas[0]?.textContent).not.toContain('Seleccionado');
  });

  it('«Ver toda la ciudad» quita el filtro y lleva a Mapa', async () => {
    const { fixture, raiz, router } = await crear();

    raiz.querySelector<HTMLButtonElement>('.filtro-quitar')?.click();
    await fixture.whenStable();

    expect(router.url).toBe('/mapa');
  });

  it('si no hay sitios cerca del centro lo dice y permite salir', async () => {
    const { raiz } = await crear('/recomendacion?alcaldia=tlalpan');

    expect(raiz.querySelector('app-estado-panel')?.textContent).toContain(
      'No hay sitios para mostrar',
    );
    expect(raiz.querySelector('app-estado-panel button')).not.toBeNull();
  });

  it('si la carga falla permite reintentar', async () => {
    const { raiz } = await crear(undefined, async () => {
      throw new Error('sin red');
    });

    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos cargar los datos',
    );
  });

  it('en móvil permite pasar de la lista al mapa', async () => {
    const { fixture, raiz } = await crear();
    expect(raiz.classList).not.toContain('ver-mapa');

    raiz.querySelector<HTMLButtonElement>('app-conmutador-vista button')?.click();
    await fixture.whenStable();

    expect(raiz.classList).toContain('ver-mapa');
  });

  it('sin resultados no ofrece cambiar de vista', async () => {
    const { raiz } = await crear('/recomendacion');

    expect(raiz.querySelector('app-conmutador-vista')).toBeNull();
  });

  it('desplaza la lista hasta el sitio elegido en el mapa', async () => {
    const desplazar = vi.fn();
    Element.prototype.scrollIntoView = desplazar;
    const { fixture } = await crear();
    const store = TestBed.inject(RecomendacionStore);

    store.seleccionar(store.deLaPagina()[4]?.sitio.id ?? '');
    await fixture.whenStable();

    expect(desplazar).toHaveBeenCalledWith({ block: 'nearest' });
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it('en «Ver mapa» deja a la vista el conmutador, no el final de la tarjeta', async () => {
    const desplazados: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      desplazados.push(this.localName);
    };
    const { fixture, raiz } = await crear();
    const store = TestBed.inject(RecomendacionStore);
    store.seleccionar(store.deLaPagina()[4]?.sitio.id ?? '');
    await fixture.whenStable();

    raiz.querySelector<HTMLButtonElement>('app-conmutador-vista button')?.click();
    await fixture.whenStable();

    expect(desplazados.at(-1)).toBe('app-conmutador-vista');
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });
});
