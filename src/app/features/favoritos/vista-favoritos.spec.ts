import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { Favorito } from '../../core/favoritos/favorito.model';
import { crearRepositorioFalso, favoritoDe } from '../../core/favoritos/favoritos.fixtures';
import { FavoritosRepository } from '../../core/favoritos/favoritos.repository';
import { DATASET_PARA_RECOMENDAR } from '../../core/recomendacion/recomendacion.fixtures';
import { GEOLOCALIZACION } from '../../core/ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa, ubicar } from '../../core/ubicacion/geolocalizacion.fixtures';
import type { WifiDataset } from '../../core/wifi/wifi-dataset';
import type { WifiSite } from '../../core/wifi/wifi.model';
import { WifiRepository } from '../../core/wifi/wifi.repository';
import { VistaFavoritos } from './vista-favoritos';

@Component({ template: '' })
class Vacia {}

const [PRIMERO, SEGUNDO] = DATASET_PARA_RECOMENDAR.sites as [WifiSite, WifiSite];
const GUARDADOS = [favoritoDe(PRIMERO), favoritoDe(SEGUNDO)];

interface Opciones {
  url?: string;
  guardados?: Favorito[];
  repositorio?: ReturnType<typeof crearRepositorioFalso>;
  cargar?: () => Promise<WifiDataset>;
}

async function crear({
  url = '/favoritos',
  guardados = GUARDADOS,
  repositorio = crearRepositorioFalso(guardados),
  cargar = async () => DATASET_PARA_RECOMENDAR,
}: Opciones = {}) {
  const geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar } },
      { provide: FavoritosRepository, useValue: repositorio },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  const fixture = TestBed.createComponent(VistaFavoritos);
  const raiz = fixture.nativeElement as HTMLElement;
  document.body.append(raiz);
  await fixture.whenStable();
  return { fixture, raiz, router, repositorio, geolocalizacion };
}

const tarjetas = (raiz: HTMLElement) => [...raiz.querySelectorAll('li app-tarjeta-resultado')];
const estrellas = (raiz: HTMLElement) => [...raiz.querySelectorAll<HTMLElement>('li .estrella')];
const boton = (raiz: HTMLElement, texto: string) =>
  [...raiz.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto);

describe('VistaFavoritos', () => {
  afterEach(() => document.body.replaceChildren());

  it('mientras carga muestra un esqueleto', async () => {
    const repositorio = crearRepositorioFalso();
    repositorio.listar.mockReturnValue(new Promise<Favorito[]>(() => undefined));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: WifiRepository, useValue: { cargar: async () => DATASET_PARA_RECOMENDAR } },
        { provide: FavoritosRepository, useValue: repositorio },
      ],
    });
    const fixture = TestBed.createComponent(VistaFavoritos);

    // Sin `whenStable()`: la carga nunca termina.
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Cargando favoritos…');
  });

  it('sin favoritos explica cómo guardar y lleva a Recomendación', async () => {
    const { fixture, raiz, router } = await crear({
      url: '/favoritos?alcaldia=iztapalapa',
      guardados: [],
    });
    expect(raiz.textContent).toContain('Aún no tienes favoritos');

    boton(raiz, 'Ir a recomendación')?.click();
    await fixture.whenStable();

    expect(router.url).toBe('/recomendacion?alcaldia=iztapalapa');
  });

  it('si los favoritos no cargan permite reintentar', async () => {
    const repositorio = crearRepositorioFalso(GUARDADOS);
    repositorio.listar.mockRejectedValueOnce(new Error('sin red'));
    const { fixture, raiz } = await crear({ repositorio });
    expect(raiz.textContent).toContain('No pudimos cargar tus favoritos');

    boton(raiz, 'Reintentar')?.click();
    await fixture.whenStable();

    expect(tarjetas(raiz).length).toBe(2);
  });

  it('al reintentar los favoritos deja el foco en el encabezado', async () => {
    const repositorio = crearRepositorioFalso(GUARDADOS);
    repositorio.listar.mockRejectedValueOnce(new Error('sin red'));
    const { fixture, raiz } = await crear({ repositorio });

    boton(raiz, 'Reintentar')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(raiz.querySelector('h2'));
  });

  it('lista los favoritos numerados y dice dónde se guardan', async () => {
    const { raiz } = await crear();

    expect(raiz.textContent).toContain('Tus favoritos se guardan en este navegador.');
    expect(tarjetas(raiz).length).toBe(2);
    expect(tarjetas(raiz)[1]?.textContent).toContain('Número 2:');
    expect(estrellas(raiz).map((e) => e.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
    expect(raiz.textContent).not.toContain('Distancias desde');
  });

  it('con alcaldía muestra las distancias y desde dónde se miden', async () => {
    const { raiz } = await crear({ url: '/favoritos?alcaldia=iztapalapa' });

    expect(raiz.textContent).toContain('Distancias desde el centro de la alcaldía · Iztapalapa');
    expect(tarjetas(raiz)[0]?.textContent).toContain('50 m al norte');
  });

  it('marca el sitio elegido desde su nombre', async () => {
    const { fixture, raiz } = await crear();

    raiz.querySelectorAll<HTMLButtonElement>('li .nombre')[1]?.click();
    await fixture.whenStable();

    expect(tarjetas(raiz)[1]?.textContent).toContain('Seleccionado');
    expect(tarjetas(raiz)[0]?.textContent).not.toContain('Seleccionado');
  });

  it('al quitar uno lo anuncia y enfoca la estrella que ocupa su lugar', async () => {
    const { fixture, raiz, repositorio } = await crear();

    estrellas(raiz)[0]?.click();
    await fixture.whenStable();

    expect(repositorio.quitar).toHaveBeenCalledWith(PRIMERO.id);
    expect(tarjetas(raiz).length).toBe(1);
    expect(raiz.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'Quitado de favoritos',
    );
    expect(document.activeElement).toBe(estrellas(raiz)[0]);
  });

  it('al quitar el último enfoca «Ir a recomendación»', async () => {
    const { fixture, raiz } = await crear({ guardados: [favoritoDe(PRIMERO)] });

    estrellas(raiz)[0]?.click();
    await fixture.whenStable();

    expect(document.activeElement?.textContent?.trim()).toBe('Ir a recomendación');
  });

  it('si no se puede quitar lo devuelve, avisa y regresa el foco a su estrella', async () => {
    const repositorio = crearRepositorioFalso(GUARDADOS);
    repositorio.quitar.mockRejectedValueOnce(new Error('sin red'));
    const { fixture, raiz } = await crear({ repositorio });

    estrellas(raiz)[0]?.click();
    await fixture.whenStable();

    expect(tarjetas(raiz).length).toBe(2);
    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos quitar el favorito',
    );
    expect(document.activeElement).toBe(estrellas(raiz)[0]);

    boton(raiz, 'Cerrar')?.click();
    await fixture.whenStable();

    expect(raiz.querySelector('[role="alert"]')).toBeNull();
    expect(document.activeElement).toBe(estrellas(raiz)[0]);
  });

  it('en móvil permite pasar de la lista al mapa', async () => {
    const { fixture, raiz } = await crear();
    expect(raiz.classList).not.toContain('ver-mapa');

    raiz.querySelector<HTMLButtonElement>('app-conmutador-vista button')?.click();
    await fixture.whenStable();

    expect(raiz.classList).toContain('ver-mapa');
  });

  it('si los datos del mapa fallan permite reintentar', async () => {
    const { raiz } = await crear({
      cargar: async () => {
        throw new Error('sin red');
      },
    });

    expect(raiz.textContent).toContain('No pudimos cargar los datos');
    expect(raiz.textContent).not.toContain('ya no aparece');
  });

  it('al reintentar los datos del mapa deja el foco en el encabezado', async () => {
    let intentos = 0;
    const { fixture, raiz } = await crear({
      cargar: async () => {
        if (++intentos === 1) throw new Error('sin red');
        return DATASET_PARA_RECOMENDAR;
      },
    });

    boton(raiz, 'Reintentar')?.click();
    await fixture.whenStable();

    expect(tarjetas(raiz).length).toBe(2);
    expect(document.activeElement).toBe(raiz.querySelector('h2'));
  });

  it('con ubicación mide desde ella y lo dice', async () => {
    const { fixture, raiz, geolocalizacion } = await crear();

    await ubicar(geolocalizacion, { lat: 19.357, lng: -99.092 });
    await fixture.whenStable();

    expect(raiz.textContent).toContain('Distancias desde tu ubicación (en línea recta)');
    expect(tarjetas(raiz)[0]?.textContent).toContain('50 m al norte');
  });
});
