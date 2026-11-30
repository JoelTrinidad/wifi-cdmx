import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { crearRepositorioFalso, favoritoDe } from './core/favoritos/favoritos.fixtures';
import { FavoritosRepository } from './core/favoritos/favoritos.repository';
import { FavoritosStore } from './core/favoritos/favoritos.store';
import { ListaFavoritosStore } from './core/favoritos/lista-favoritos.store';
import { DATASET_PARA_RECOMENDAR } from './core/recomendacion/recomendacion.fixtures';
import { RecomendacionStore } from './core/recomendacion/recomendacion.store';
import { GEOLOCALIZACION } from './core/ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa, ubicar } from './core/ubicacion/geolocalizacion.fixtures';
import { VistaStore } from './core/vista/vista.store';
import { DATASET_DE_PRUEBA } from './core/wifi/wifi.fixtures';
import type { WifiDataset } from './core/wifi/wifi-dataset';
import { WifiRepository } from './core/wifi/wifi.repository';
import { CREAR_MAPA } from './shared/ui/mapa/motor-mapa';
import { crearMotorFalso, type MotorFalso } from './shared/ui/mapa/motor-mapa.fixtures';

const ENFOCABLES = 'a[href], button, select, input, textarea, [tabindex]:not([tabindex="-1"])';

let fixture: ComponentFixture<App>;
let motor: MotorFalso;
let geolocalizacion: ReturnType<typeof crearGeolocalizacionFalsa>;

async function crearApp(
  dataset: WifiDataset = DATASET_DE_PRUEBA,
  favoritos = crearRepositorioFalso(),
): Promise<HTMLElement> {
  motor = crearMotorFalso();
  geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      provideRouter([{ path: '**', children: [] }]),
      { provide: WifiRepository, useValue: { cargar: async () => dataset } },
      { provide: CREAR_MAPA, useValue: motor.crear },
      { provide: FavoritosRepository, useValue: favoritos },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
    deferBlockBehavior: DeferBlockBehavior.Manual,
  });
  fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/** Abre la app en una URL, con el mapa ya cargado. */
async function crearAppEn(url: string, guardados = [] as ReturnType<typeof favoritoDe>[]) {
  const raiz = await crearApp(DATASET_PARA_RECOMENDAR, crearRepositorioFalso(guardados));
  await TestBed.inject(Router).navigateByUrl(url);
  const [bloque] = await fixture.getDeferBlocks();
  await bloque?.render(DeferBlockState.Complete);
  await fixture.whenStable();

  return {
    raiz,
    recomendacion: TestBed.inject(RecomendacionStore),
    shell: raiz.querySelector<HTMLElement>('.shell'),
    // Última llamada al mapa.
    puntos: () => motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0].features ?? [],
    senales: () => motor.mapas[0]?.senalar.mock.calls.at(-1),
  };
}

describe('App (shell)', () => {
  it('muestra el nombre de la app como h1', async () => {
    const raiz = await crearApp();

    const h1 = raiz.querySelectorAll('h1');
    expect(h1.length).toBe(1);
    expect(h1[0].textContent?.trim()).toBe('Wi-Fi CDMX');
  });

  it('tiene «Saltar al panel» como primer elemento enfocable', async () => {
    const raiz = await crearApp();

    const primero = raiz.querySelector(ENFOCABLES);
    expect(primero?.textContent?.trim()).toBe('Saltar al panel');
  });

  it('al pulsar «Saltar al panel» enfoca el panel sin navegar', async () => {
    const raiz = await crearApp();
    const salto = raiz.querySelector<HTMLAnchorElement>(ENFOCABLES);
    const panel = raiz.querySelector<HTMLElement>('main#panel');

    const evento = new MouseEvent('click', { bubbles: true, cancelable: true });
    salto?.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(panel);
  });

  it('pone el router-outlet dentro del panel, enfocable por programa', async () => {
    const raiz = await crearApp();

    const panel = raiz.querySelector('main#panel');
    expect(panel?.getAttribute('tabindex')).toBe('-1');
    expect(panel?.querySelector('router-outlet')).not.toBeNull();
  });

  it('pone el área del mapa fuera del panel', async () => {
    const raiz = await crearApp();

    const area = raiz.querySelector('.area-mapa');
    expect(area).not.toBeNull();
    expect(area?.closest('main')).toBeNull();
  });

  it('carga el mapa en diferido y mientras tanto lo anuncia', async () => {
    const raiz = await crearApp();

    const estado = raiz.querySelector('.area-mapa [role="status"]');
    expect(estado?.textContent?.trim()).toBe('Cargando mapa…');
    expect(raiz.querySelector('app-mapa')).toBeNull();
  });

  it('entrega al mapa un punto por cada sitio', async () => {
    await crearApp();
    const [bloque] = await fixture.getDeferBlocks();

    await bloque?.render(DeferBlockState.Complete);
    await fixture.whenStable();

    expect(motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0].features.length).toBe(3);
  });

  it('con filtro entrega y encuadra solo los sitios de la alcaldía', async () => {
    await crearApp();
    await TestBed.inject(Router).navigateByUrl('/?alcaldia=coyoacan');
    const [bloque] = await fixture.getDeferBlocks();

    await bloque?.render(DeferBlockState.Complete);
    await fixture.whenStable();

    expect(motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0].features.length).toBe(1);
    expect(motor.mapas[0]?.encuadrar).toHaveBeenLastCalledWith([-99.16, 19.35, -99.16, 19.35]);
  });

  it('incluye la barra superior y la navegación inferior', async () => {
    const raiz = await crearApp();

    expect(raiz.querySelector('app-barra-superior')).not.toBeNull();
    expect(raiz.querySelector('app-nav-inferior')).not.toBeNull();
  });

  it('en Recomendación el mapa muestra solo los resultados numerados y su origen', async () => {
    const { puntos, senales } = await crearAppEn('/recomendacion?alcaldia=iztapalapa');

    const [marcadores, origen, seleccion] = senales() ?? [];
    expect(puntos()).toEqual([]);
    expect(marcadores?.map((m) => m.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(origen).toEqual(DATASET_PARA_RECOMENDAR.centers.iztapalapa);
    expect(seleccion).toBeNull();
  });

  it('con ubicación, el origen del mapa se distingue del centro de una alcaldía', async () => {
    const { senales } = await crearAppEn('/recomendacion');
    const aqui = { lat: 19.357, lng: -99.092 };

    await ubicar(geolocalizacion, aqui);
    await fixture.whenStable();

    const [marcadores, origen] = senales() ?? [];
    expect(marcadores?.length).toBe(10);
    expect(origen).toEqual({ ...aqui, esUbicacion: true });
  });

  it('encuadra la página de resultados y cambia los marcadores al paginar', async () => {
    const { recomendacion, senales } = await crearAppEn('/recomendacion?alcaldia=iztapalapa');
    const encuadrar = motor.mapas[0]?.encuadrar;
    const [, sur, , norte] = encuadrar?.mock.calls.at(-1)?.[0] ?? [];
    // Del origen al décimo sitio: 500 m, sin llegar a Coyoacán.
    expect(sur).toBeCloseTo(19.357, 4);
    expect(norte).toBeCloseTo(19.3615, 3);

    recomendacion.irA(2);
    await fixture.whenStable();

    expect(senales()?.[0].map((m) => m.numero)).toEqual([11, 12]);
  });

  it('seleccionar en la lista o en el mapa es lo mismo', async () => {
    const { raiz, recomendacion, senales } = await crearAppEn('/recomendacion?alcaldia=iztapalapa');
    const id = recomendacion.deLaPagina()[1]?.sitio.id ?? '';

    motor.crear.mock.calls[0]?.[0].alSeleccionar(id);
    await fixture.whenStable();

    expect(recomendacion.seleccion()).toBe(id);
    expect(senales()?.[2]).toBe(id);
    expect(raiz.querySelector('app-mapa')).not.toBeNull();
  });

  it('al volver a Mapa quita los marcadores y muestra los puntos', async () => {
    const { puntos, senales } = await crearAppEn('/recomendacion?alcaldia=iztapalapa');

    await TestBed.inject(Router).navigateByUrl('/mapa?alcaldia=iztapalapa');
    await fixture.whenStable();

    expect(senales()).toEqual([[], null, null]);
    expect(puntos().length).toBe(12);
  });

  it('en móvil deja ver solo la lista de resultados hasta pedir el mapa', async () => {
    const { shell } = await crearAppEn('/recomendacion?alcaldia=iztapalapa');
    expect(shell?.classList).toContain('shell--solo-lista');

    TestBed.inject(VistaStore).mostrar('mapa');
    await fixture.whenStable();

    expect(shell?.classList).not.toContain('shell--solo-lista');
  });

  it('en móvil, antes de elegir alcaldía el panel ocupa todo el alto', async () => {
    const { shell } = await crearAppEn('/recomendacion');

    expect(shell?.classList).toContain('shell--solo-lista');
  });

  it('en la sección Mapa el mapa sigue visible', async () => {
    const { shell } = await crearAppEn('/mapa');

    expect(shell?.classList).not.toContain('shell--solo-lista');
  });

  describe('en Favoritos', () => {
    const GUARDADOS = DATASET_PARA_RECOMENDAR.sites.slice(0, 2).map((s) => favoritoDe(s));

    async function crearConFavoritos(guardados = GUARDADOS) {
      const contexto = await crearAppEn('/favoritos?alcaldia=iztapalapa', guardados);
      // La vista pide los favoritos; aquí las rutas no montan vistas.
      TestBed.inject(FavoritosStore).cargar();
      await fixture.whenStable();
      return contexto;
    }

    it('el mapa muestra los favoritos numerados y su origen', async () => {
      const { puntos, senales } = await crearConFavoritos();

      const [marcadores, origen] = senales() ?? [];
      expect(puntos()).toEqual([]);
      expect(marcadores?.map((m) => [m.prefijo, m.numero])).toEqual([
        ['Favorito', 1],
        ['Favorito', 2],
      ]);
      expect(origen).toEqual(DATASET_PARA_RECOMENDAR.centers.iztapalapa);
    });

    it('pulsar un marcador selecciona el favorito y no un resultado', async () => {
      const { recomendacion, senales } = await crearConFavoritos();
      const id = GUARDADOS[1]?.siteId ?? '';

      motor.crear.mock.calls[0]?.[0].alSeleccionar(id);
      await fixture.whenStable();

      expect(TestBed.inject(ListaFavoritosStore).seleccion()).toBe(id);
      expect(recomendacion.seleccion()).toBeNull();
      expect(senales()?.[2]).toBe(id);
    });

    it('sin favoritos el mapa conserva los puntos', async () => {
      const { puntos, senales } = await crearConFavoritos([]);

      expect(senales()).toEqual([[], null, null]);
      expect(puntos().length).toBe(12);
    });

    it('en móvil deja ver solo la lista hasta pedir el mapa', async () => {
      const { shell } = await crearConFavoritos();
      expect(shell?.classList).toContain('shell--solo-lista');

      TestBed.inject(VistaStore).mostrar('mapa');
      await fixture.whenStable();

      expect(shell?.classList).not.toContain('shell--solo-lista');
    });
  });
});
