import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BarraSuperior } from './barra-superior';

@Component({ template: '' })
class Vacia {}

const RUTAS = [
  { path: 'mapa', component: Vacia },
  { path: 'recomendacion', component: Vacia },
  { path: 'favoritos', component: Vacia },
];

async function crearBarra(url: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [BarraSuperior],
    providers: [provideRouter(RUTAS)],
  });
  const fixture = TestBed.createComponent(BarraSuperior);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('BarraSuperior', () => {
  it('muestra el nombre de la app como h1 dentro de un header', async () => {
    const raiz = await crearBarra('/mapa');

    expect(raiz.querySelector('header h1')?.textContent?.trim()).toBe('Wi-Fi CDMX');
  });

  it('enlaza las tres secciones dentro de la navegación «Secciones»', async () => {
    const raiz = await crearBarra('/mapa');

    const enlaces = [...raiz.querySelectorAll('nav[aria-label="Secciones"] a')];
    expect(enlaces.map((a) => a.textContent?.trim())).toEqual([
      'Mapa',
      'Recomendación',
      'Favoritos',
    ]);
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual([
      '/mapa',
      '/recomendacion',
      '/favoritos',
    ]);
  });

  it('marca solo la sección activa con aria-current="page"', async () => {
    const raiz = await crearBarra('/recomendacion');

    const activos = [...raiz.querySelectorAll('nav a[aria-current="page"]')];
    expect(activos.map((a) => a.textContent?.trim())).toEqual(['Recomendación']);
  });

  it('conserva el filtro al cambiar de sección', async () => {
    const raiz = await crearBarra('/mapa?alcaldia=coyoacan');

    const destinos = [...raiz.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(destinos).toEqual([
      '/mapa?alcaldia=coyoacan',
      '/recomendacion?alcaldia=coyoacan',
      '/favoritos?alcaldia=coyoacan',
    ]);
  });
});
