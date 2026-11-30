import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GEOLOCALIZACION } from '../../core/ubicacion/geolocalizacion';
import { crearGeolocalizacionFalsa } from '../../core/ubicacion/geolocalizacion.fixtures';
import type { WifiDataset } from '../../core/wifi/wifi-dataset';
import { DATASET_DE_PRUEBA } from '../../core/wifi/wifi.fixtures';
import { WifiRepository } from '../../core/wifi/wifi.repository';
import { VistaMapa } from './vista-mapa';

@Component({ template: '' })
class Vacia {}

function crear(cargar: () => Promise<WifiDataset>) {
  const repositorio = { cargar: vi.fn(cargar) };
  const geolocalizacion = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: Vacia }]),
      { provide: WifiRepository, useValue: repositorio },
      { provide: GEOLOCALIZACION, useValue: geolocalizacion },
    ],
  });
  const fixture = TestBed.createComponent(VistaMapa);
  fixture.detectChanges();
  return { fixture, raiz: fixture.nativeElement as HTMLElement, repositorio, geolocalizacion };
}

describe('VistaMapa', () => {
  it('muestra el esqueleto mientras carga, con el encabezado ya visible', () => {
    const { raiz } = crear(() => new Promise(() => undefined));

    expect(raiz.querySelector('h2')).not.toBeNull();
    expect(raiz.querySelector('app-esqueleto-lista')?.textContent).toContain('Cargando sitios…');
  });

  it('con datos muestra el resumen y el selector de alcaldía', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);

    await fixture.whenStable();

    expect(raiz.querySelector('app-datos-resumen')?.textContent).toContain('3 sitios');
    expect(raiz.querySelectorAll('app-selector-alcaldia option').length).toBe(3);
    expect(raiz.querySelector('.filtro-total')?.textContent?.trim()).toBe(
      '3 sitios en toda la ciudad',
    );
    expect(raiz.querySelector('.filtro-quitar')).toBeNull();
    expect(raiz.querySelector('app-esqueleto-lista')).toBeNull();
  });

  it('al elegir una alcaldía anuncia cuántos sitios tiene', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);
    await fixture.whenStable();

    const select = raiz.querySelector('select');
    if (select) select.value = 'coyoacan';
    select?.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const total = raiz.querySelector('.filtro-total');
    expect(total?.getAttribute('role')).toBe('status');
    expect(total?.textContent?.trim()).toBe('1 sitio en Coyoacán');
  });

  it('sin filtro no repite en pantalla el total que ya muestra el resumen', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);
    await fixture.whenStable();
    const total = raiz.querySelector('.filtro-total');
    expect(total?.classList).toContain('sr-only');

    const select = raiz.querySelector('select');
    if (select) select.value = 'coyoacan';
    select?.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(total?.classList).not.toContain('sr-only');
  });

  it('«Ver toda la ciudad» quita el filtro y deja el foco en el selector', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);
    document.body.append(raiz);
    await TestBed.inject(Router).navigateByUrl('/?alcaldia=iztapalapa');
    await fixture.whenStable();
    const quitar = raiz.querySelector<HTMLButtonElement>('.filtro-quitar');
    expect(quitar?.textContent?.trim()).toBe('Ver toda la ciudad');

    quitar?.click();
    await fixture.whenStable();

    expect(raiz.querySelector('.filtro-total')?.textContent).toContain('toda la ciudad');
    expect(document.activeElement).toBe(raiz.querySelector('select'));
    raiz.remove();
  });

  it('avisa en el selector que al elegir se verán las recomendaciones', async () => {
    const { fixture, raiz } = crear(async () => DATASET_DE_PRUEBA);

    await fixture.whenStable();

    const ayuda = raiz.querySelector('select')?.getAttribute('aria-describedby');
    expect(raiz.querySelector(`#${ayuda}`)?.textContent?.trim()).toBe(
      'Al elegir verás los sitios recomendados.',
    );
  });

  it('sin sitios muestra el estado vacío', async () => {
    const { fixture, raiz } = crear(async () => ({ ...DATASET_DE_PRUEBA, sites: [] }));

    await fixture.whenStable();

    expect(raiz.querySelector('app-estado-panel')?.textContent).toContain(
      'No hay sitios para mostrar',
    );
  });

  it('si la carga falla permite reintentar', async () => {
    let intentos = 0;
    const { fixture, raiz, repositorio } = crear(async () => {
      if (++intentos === 1) throw new Error('sin red');
      return DATASET_DE_PRUEBA;
    });
    await fixture.whenStable();
    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos cargar los datos',
    );

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(repositorio.cargar).toHaveBeenCalledTimes(2);
    expect(raiz.querySelector('app-datos-resumen')).not.toBeNull();
  });

  it('al reintentar deja el foco en el encabezado, porque el aviso desaparece', async () => {
    let intentos = 0;
    const { fixture, raiz } = crear(async () => {
      if (++intentos === 1) throw new Error('sin red');
      return DATASET_DE_PRUEBA;
    });
    document.body.append(raiz);
    await fixture.whenStable();

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(raiz.querySelector('h2'));
    raiz.remove();
  });

  it('«Usar mi ubicación» la pide y lleva a Recomendación', async () => {
    const { fixture, raiz, geolocalizacion } = crear(async () => DATASET_DE_PRUEBA);
    await fixture.whenStable();
    expect(geolocalizacion.getCurrentPosition).not.toHaveBeenCalled();

    raiz.querySelector<HTMLButtonElement>('app-boton-ubicacion button')?.click();
    expect(geolocalizacion.getCurrentPosition).toHaveBeenCalledOnce();
    geolocalizacion.responder({ lat: 19.357, lng: -99.092 });
    await new Promise((resolver) => setTimeout(resolver));
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/recomendacion');
  });

  it('si se deniega la ubicación lo explica', async () => {
    const { fixture, raiz, geolocalizacion } = crear(async () => DATASET_DE_PRUEBA);
    await fixture.whenStable();

    raiz.querySelector<HTMLButtonElement>('app-boton-ubicacion button')?.click();
    geolocalizacion.fallar(1);
    await fixture.whenStable();

    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No tenemos permiso para usar tu ubicación',
    );
  });
});
