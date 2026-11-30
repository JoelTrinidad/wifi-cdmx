import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, Routes } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { crearRepositorioFalso } from './core/favoritos/favoritos.fixtures';
import { FavoritosRepository } from './core/favoritos/favoritos.repository';
import { DATASET_DE_PRUEBA } from './core/wifi/wifi.fixtures';
import { WifiRepository } from './core/wifi/wifi.repository';
import { CREAR_MAPA } from './shared/ui/mapa/motor-mapa';
import { crearMotorFalso } from './shared/ui/mapa/motor-mapa.fixtures';

@Component({ template: '<h2 tabindex="-1">Vista de prueba</h2>' })
class VistaDePrueba {}

/** Rutas mínimas para probar el foco sin depender de las vistas reales. */
const RUTAS_DE_PRUEBA: Routes = [
  { path: 'mapa', component: VistaDePrueba },
  { path: 'recomendacion', component: VistaDePrueba },
  { path: 'favoritos', component: VistaDePrueba },
];

let fixture: ComponentFixture<App>;
let router: Router;

async function crearApp(rutas: Routes = routes): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      provideRouter(rutas),
      { provide: WifiRepository, useValue: { cargar: async () => DATASET_DE_PRUEBA } },
      { provide: CREAR_MAPA, useValue: crearMotorFalso().crear },
      { provide: FavoritosRepository, useValue: crearRepositorioFalso() },
    ],
  });
  fixture = TestBed.createComponent(App);
  router = TestBed.inject(Router);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/** Navega sin propagar el error de ruta inexistente: la aserción dice qué falló. */
async function navegar(url: string): Promise<void> {
  await router.navigateByUrl(url).catch(() => false);
  await fixture.whenStable();
}

async function pulsar(enlace: HTMLAnchorElement | undefined): Promise<void> {
  enlace?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  await fixture.whenStable();
}

function enlace(raiz: HTMLElement, selector: string, texto: string): HTMLAnchorElement | undefined {
  return [...raiz.querySelectorAll<HTMLAnchorElement>(`${selector} a`)].find(
    (a) => a.textContent?.trim() === texto,
  );
}

describe('Rutas', () => {
  afterEach(() => {
    (document.activeElement as HTMLElement | null)?.blur();
  });

  it('redirige la raíz a /mapa', async () => {
    await crearApp();

    await navegar('/');

    expect(router.url).toBe('/mapa');
  });

  it('redirige una ruta desconocida a /mapa', async () => {
    await crearApp();

    await navegar('/no-existe');

    expect(router.url).toBe('/mapa');
  });

  it.each([
    ['/mapa', 'Mapa · Wi-Fi CDMX'],
    ['/recomendacion', 'Recomendación · Wi-Fi CDMX'],
    ['/favoritos', 'Favoritos · Wi-Fi CDMX'],
  ])('en %s pone el título «%s»', async (url, titulo) => {
    await crearApp();

    await navegar(url);

    expect(TestBed.inject(Title).getTitle()).toBe(titulo);
  });

  it.each([
    ['/mapa', 'Wi-Fi gratuito, cerca de donde estés.'],
    ['/recomendacion', 'Recomendación'],
    ['/favoritos', 'Favoritos'],
  ])('en %s carga la vista en el panel con su h2 «%s»', async (url, texto) => {
    const raiz = await crearApp();

    await navegar(url);

    const h2 = raiz.querySelector<HTMLElement>('main#panel h2');
    expect(h2?.textContent?.trim()).toBe(texto);
    expect(h2?.getAttribute('tabindex')).toBe('-1');
  });

  it('al navegar desde la barra superior enfoca el h2 de la vista', async () => {
    const raiz = await crearApp(RUTAS_DE_PRUEBA);
    await navegar('/mapa');

    await pulsar(enlace(raiz, 'app-barra-superior', 'Recomendación'));

    expect(router.url).toBe('/recomendacion');
    expect(document.activeElement).toBe(raiz.querySelector('main#panel h2'));
  });

  it('al navegar desde la navegación inferior enfoca el h2 de la vista', async () => {
    const raiz = await crearApp(RUTAS_DE_PRUEBA);
    await navegar('/mapa');

    await pulsar(enlace(raiz, 'app-nav-inferior', 'Favoritos'));

    expect(router.url).toBe('/favoritos');
    expect(document.activeElement).toBe(raiz.querySelector('main#panel h2'));
  });

  it('no mueve el foco en la carga inicial ni en navegaciones por código', async () => {
    const raiz = await crearApp(RUTAS_DE_PRUEBA);

    await navegar('/mapa');
    await navegar('/favoritos');

    expect(raiz.querySelector('main#panel h2')).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});
