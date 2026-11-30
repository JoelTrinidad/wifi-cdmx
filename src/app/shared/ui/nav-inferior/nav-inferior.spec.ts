import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NavInferior } from './nav-inferior';

@Component({ template: '' })
class Vacia {}

const RUTAS = [
  { path: 'mapa', component: Vacia },
  { path: 'recomendacion', component: Vacia },
  { path: 'favoritos', component: Vacia },
];

async function crearNav(url: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [NavInferior],
    providers: [provideRouter(RUTAS)],
  });
  const fixture = TestBed.createComponent(NavInferior);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('NavInferior', () => {
  it('enlaza las tres secciones con texto visible', async () => {
    const raiz = await crearNav('/mapa');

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

  it('oculta los iconos a lectores de pantalla', async () => {
    const raiz = await crearNav('/mapa');

    const iconos = [...raiz.querySelectorAll('nav a svg')];
    expect(iconos.length).toBe(3);
    expect(iconos.every((svg) => svg.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('marca solo la sección activa con aria-current="page"', async () => {
    const raiz = await crearNav('/favoritos');

    const activos = [...raiz.querySelectorAll('nav a[aria-current="page"]')];
    expect(activos.map((a) => a.textContent?.trim())).toEqual(['Favoritos']);
  });

  it('conserva el filtro al cambiar de sección', async () => {
    const raiz = await crearNav('/mapa?alcaldia=coyoacan');

    const destinos = [...raiz.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(destinos).toEqual([
      '/mapa?alcaldia=coyoacan',
      '/recomendacion?alcaldia=coyoacan',
      '/favoritos?alcaldia=coyoacan',
    ]);
  });
});
