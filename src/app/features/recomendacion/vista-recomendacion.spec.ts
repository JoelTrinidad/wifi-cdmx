import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { crearRepositorioFalso } from '../../core/favoritos/favoritos.fixtures';
import { FavoritosRepository } from '../../core/favoritos/favoritos.repository';
import { DATASET_PARA_RECOMENDAR } from '../../core/recomendacion/recomendacion.fixtures';
import { RecomendacionStore } from '../../core/recomendacion/recomendacion.store';
import { GEOLOCALIZACION } from '../../core/ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa } from '../../core/ubicacion/geolocalizacion.fixtures';
import type { WifiDataset } from '../../core/wifi/wifi-dataset';
import { WifiRepository } from '../../core/wifi/wifi.repository';
import { WifiStore } from '../../core/wifi/wifi.store';
import { VistaRecomendacion } from './vista-recomendacion';

@Component({ template: '' })
class Vacia {}

async function crear(
  url = '/recomendacion?alcaldia=iztapalapa',
  cargar: () => Promise<WifiDataset> = async () => DATASET_PARA_RECOMENDAR,
  favoritos = crearRepositorioFalso(),
  estadoDeNavegacion?: Record<string, unknown>,
) {
  const geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: { cargar } },
      { provide: FavoritosRepository, useValue: favoritos },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url, { state: estadoDeNavegacion });
  // Quien llega desde otra vista ya trae los datos cargados.
  if (estadoDeNavegacion) {
    TestBed.inject(WifiStore);
    await TestBed.inject(ApplicationRef).whenStable();
  }
  const fixture = TestBed.createComponent(VistaRecomendacion);
  const raiz = fixture.nativeElement as HTMLElement;
  document.body.append(raiz);
  await fixture.whenStable();
  return { fixture, raiz, router, favoritos, geolocalizacion };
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

    raiz.querySelectorAll<HTMLButtonElement>('ol .nombre')[1]?.click();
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

  it('al reintentar la carga deja el foco en el encabezado', async () => {
    let intentos = 0;
    const { fixture, raiz } = await crear(undefined, async () => {
      if (++intentos === 1) throw new Error('sin red');
      return DATASET_PARA_RECOMENDAR;
    });

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(raiz.querySelector('h2'));
  });

  it('al reintentar los favoritos deja el foco en el encabezado de la lista', async () => {
    const favoritos = crearRepositorioFalso();
    favoritos.listar.mockRejectedValueOnce(new Error('sin red'));
    const { fixture, raiz } = await crear(undefined, undefined, favoritos);

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(raiz.querySelector('app-estado-panel')).toBeNull();
    expect(document.activeElement?.textContent?.trim()).toBe('Sitios recomendados');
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

  describe('ubicación', () => {
    const AQUI = { lat: 19.357, lng: -99.092 };
    const boton = (raiz: HTMLElement) =>
      raiz.querySelector<HTMLButtonElement>('app-boton-ubicacion button');

    /** Pulsa «Usar mi ubicación», responde con `lugar` y espera a que la vista cambie. */
    async function usarDesde(url: string, lugar = AQUI) {
      const contexto = await crear(url);
      boton(contexto.raiz)?.focus();
      boton(contexto.raiz)?.click();
      contexto.geolocalizacion.responder(lugar);
      await new Promise((resolver) => setTimeout(resolver));
      await contexto.fixture.whenStable();
      return contexto;
    }

    it('sin alcaldía la ofrece sin pedirla todavía', async () => {
      const { raiz, geolocalizacion } = await crear('/recomendacion');

      expect(boton(raiz)?.textContent?.trim()).toBe('Usar mi ubicación');
      expect(raiz.textContent).toContain('Usa tu ubicación o elige una alcaldía');
      expect(geolocalizacion.getCurrentPosition).not.toHaveBeenCalled();
    });

    it('lista los sitios cercanos y dice desde dónde mide', async () => {
      const { raiz } = await usarDesde('/recomendacion');

      expect(raiz.querySelectorAll('ol li').length).toBe(10);
      expect(raiz.textContent).toContain('Desde tu ubicación (en línea recta)');
      expect(raiz.querySelector('details')?.textContent).toContain('cercanía a tu ubicación');
      expect(raiz.querySelector('.filtro-quitar')).toBeNull();
      expect(anuncio(raiz)).toBe(
        '12 sitios cerca de tu ubicación, ordenados por puntuación. Página 1 de 2.',
      );
      expect(document.activeElement).toBe(boton(raiz));
    });

    it('desde una alcaldía, usar la ubicación quita el filtro', async () => {
      const { raiz, router } = await usarDesde('/recomendacion?alcaldia=iztapalapa');

      expect(router.url).toBe('/recomendacion');
      expect(raiz.textContent).toContain('Desde tu ubicación');
    });

    it('si no hay sitios cerca lo dice y deja elegir alcaldía', async () => {
      const { raiz } = await usarDesde('/recomendacion', { lat: 19.2, lng: -99.0 });

      expect(raiz.textContent).toContain('No hay sitios cerca de tu ubicación');
      expect(raiz.querySelector('ol')).toBeNull();
      expect(raiz.querySelector('select')).not.toBeNull();
    });

    it('si se deniega, la lista de la alcaldía sigue', async () => {
      const { fixture, raiz, router, geolocalizacion } = await crear();

      boton(raiz)?.click();
      geolocalizacion.fallar(1);
      await fixture.whenStable();

      expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
        'No tenemos permiso para usar tu ubicación',
      );
      expect(raiz.querySelectorAll('ol li').length).toBe(10);
      expect(router.url).toBe('/recomendacion?alcaldia=iztapalapa');
    });

    it('al llegar por el botón desde Mapa, el foco sigue en él', async () => {
      const { raiz } = await crear('/recomendacion', undefined, undefined, {
        enfocarBusqueda: 'ubicacion',
      });

      expect(document.activeElement).toBe(boton(raiz));
    });
  });

  describe('favoritos', () => {
    const estrella = (raiz: HTMLElement) => raiz.querySelector<HTMLButtonElement>('ol .estrella');
    const aviso = (raiz: HTMLElement) => raiz.querySelector('app-estado-panel.aviso');
    const pulsar = (raiz: HTMLElement, texto: string) =>
      [...raiz.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto)?.click();

    async function conFallo() {
      const repositorio = crearRepositorioFalso();
      repositorio.guardar.mockRejectedValueOnce(new Error('sin red'));
      const contexto = await crear(undefined, undefined, repositorio);
      estrella(contexto.raiz)?.focus();
      estrella(contexto.raiz)?.click();
      await contexto.fixture.whenStable();
      return contexto;
    }

    it('guarda un sitio desde su estrella y lo anuncia', async () => {
      const { fixture, raiz, favoritos } = await crear();

      estrella(raiz)?.click();
      await fixture.whenStable();

      expect(favoritos.guardar).toHaveBeenCalledWith(
        expect.objectContaining({ siteId: 'sitio-01' }),
      );
      expect(estrella(raiz)?.getAttribute('aria-pressed')).toBe('true');
      expect(raiz.textContent).toContain('Guardado en favoritos');
    });

    it('si no se puede guardar revierte la estrella y avisa antes del paginador', async () => {
      const { raiz } = await conFallo();

      expect(estrella(raiz)?.getAttribute('aria-pressed')).toBe('false');
      expect(aviso(raiz)?.textContent).toContain('No pudimos guardar el favorito');
      expect(aviso(raiz)?.nextElementSibling?.localName).toBe('app-paginador');
      expect(document.activeElement).toBe(estrella(raiz));
    });

    it('«Reintentar» guarda y deja el foco en la estrella', async () => {
      const { fixture, raiz } = await conFallo();

      pulsar(raiz, 'Reintentar');
      await fixture.whenStable();

      expect(aviso(raiz)).toBeNull();
      expect(estrella(raiz)?.getAttribute('aria-pressed')).toBe('true');
      expect(document.activeElement).toBe(estrella(raiz));
    });

    it('«Cerrar» quita el aviso y deja el foco en la estrella', async () => {
      const { fixture, raiz } = await conFallo();

      pulsar(raiz, 'Cerrar');
      await fixture.whenStable();

      expect(aviso(raiz)).toBeNull();
      expect(document.activeElement).toBe(estrella(raiz));
    });

    it('si los favoritos no cargan lo dice sin bloquear la lista', async () => {
      const repositorio = crearRepositorioFalso();
      repositorio.listar.mockRejectedValueOnce(new Error('sin red'));
      const { fixture, raiz } = await crear(undefined, undefined, repositorio);
      expect(raiz.textContent).toContain('No pudimos cargar tus favoritos');
      expect(raiz.querySelectorAll('ol li').length).toBe(10);
      expect(estrella(raiz)?.getAttribute('aria-disabled')).toBe('true');

      pulsar(raiz, 'Reintentar');
      await fixture.whenStable();

      expect(estrella(raiz)?.getAttribute('aria-disabled')).toBeNull();
    });
  });
});
