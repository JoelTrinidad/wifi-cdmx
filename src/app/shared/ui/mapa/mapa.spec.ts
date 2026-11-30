import { TestBed } from '@angular/core/testing';
import { aGeoJson } from '../../../core/wifi/geojson';
import type { PuntosGeoJson } from '../../../core/wifi/geojson';
import { DATASET_DE_PRUEBA } from '../../../core/wifi/wifi.fixtures';
import { Mapa } from './mapa';
import { crearMotorFalso, type MotorFalso } from './motor-mapa.fixtures';
import { CREAR_MAPA } from './motor-mapa';

const VACIO: PuntosGeoJson = { type: 'FeatureCollection', features: [] };

const puntos = (): PuntosGeoJson => ({
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-99.1, 19.4] },
      properties: { id: 'a', nombre: 'Pilares · Iztapalapa', puntos: 1 },
    },
  ],
});

async function crear(motor: MotorFalso = crearMotorFalso()) {
  TestBed.configureTestingModule({ providers: [{ provide: CREAR_MAPA, useValue: motor.crear }] });
  const fixture = TestBed.createComponent(Mapa);
  fixture.componentRef.setInput('puntos', VACIO);
  fixture.componentRef.setInput('limites', null);
  await fixture.whenStable();
  return { fixture, motor, raiz: fixture.nativeElement as HTMLElement };
}

describe('Mapa', () => {
  it('crea un solo mapa dentro de una región con nombre', async () => {
    const { raiz, motor } = await crear();

    const region = raiz.querySelector('[role="region"]');
    expect(region?.getAttribute('aria-label')).toBe(
      'Mapa de puntos de Wi-Fi gratuito. La lista ofrece las mismas acciones.',
    );
    expect(motor.crear).toHaveBeenCalledOnce();
    expect(motor.crear.mock.calls[0]?.[0].contenedor).toBe(region);
  });

  it('entrega los puntos al mapa y los actualiza cuando cambian', async () => {
    const { fixture, motor } = await crear();
    const nuevos = puntos();

    fixture.componentRef.setInput('puntos', nuevos);
    await fixture.whenStable();

    expect(motor.mapas[0]?.mostrar.mock.calls.at(-1)?.[0]).toBe(nuevos);
    expect(motor.crear).toHaveBeenCalledOnce();
  });

  it('encuadra los límites que recibe', async () => {
    const { fixture, motor } = await crear();
    expect(motor.mapas[0]?.encuadrar).not.toHaveBeenCalled();

    fixture.componentRef.setInput('limites', [-99.2, 19.3, -99.0, 19.5]);
    await fixture.whenStable();

    expect(motor.mapas[0]?.encuadrar).toHaveBeenCalledWith([-99.2, 19.3, -99.0, 19.5]);
  });

  it('entrega al mapa los marcadores, el origen y la selección', async () => {
    const { fixture, motor } = await crear();
    const marcadores = [{ id: 'a', numero: 1, nombre: 'Pilares', lat: 19.4, lng: -99.1 }];
    const origen = { lat: 19.35, lng: -99.09 };

    fixture.componentRef.setInput('marcadores', marcadores);
    fixture.componentRef.setInput('origen', origen);
    fixture.componentRef.setInput('seleccion', 'a');
    await fixture.whenStable();

    expect(motor.mapas[0]?.senalar).toHaveBeenLastCalledWith(marcadores, origen, 'a');
    expect(motor.crear).toHaveBeenCalledOnce();
  });

  it('avisa qué sitio se eligió en el mapa', async () => {
    const { fixture, motor } = await crear();
    const elegidos: string[] = [];
    fixture.componentInstance.seleccionar.subscribe((id) => elegidos.push(id));

    motor.crear.mock.calls[0]?.[0].alSeleccionar('a');

    expect(elegidos).toEqual(['a']);
  });

  it('destruye el mapa al salir', async () => {
    const { fixture, motor } = await crear();

    fixture.destroy();

    expect(motor.mapas[0]?.destruir).toHaveBeenCalledOnce();
  });

  it('destruye un mapa que termina de crearse después de salir', async () => {
    const motor = crearMotorFalso({ enEspera: true });
    TestBed.configureTestingModule({
      providers: [{ provide: CREAR_MAPA, useValue: motor.crear }],
    });
    const fixture = TestBed.createComponent(Mapa);
    fixture.componentRef.setInput('puntos', aGeoJson(DATASET_DE_PRUEBA.sites));
    fixture.componentRef.setInput('limites', null);
    fixture.detectChanges();

    fixture.destroy();
    await motor.completar();

    expect(motor.mapas[0]?.destruir).toHaveBeenCalledOnce();
  });

  it('si el mapa falla muestra el aviso y «Reintentar» crea uno nuevo', async () => {
    const { fixture, motor, raiz } = await crear();

    motor.crear.mock.calls[0]?.[0].alFallar();
    await fixture.whenStable();
    expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
      'No se pudo cargar el mapa',
    );

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(motor.mapas[0]?.destruir).toHaveBeenCalledOnce();
    expect(motor.crear).toHaveBeenCalledTimes(2);
    expect(raiz.querySelector('[role="alert"]')).toBeNull();
  });

  it('al reintentar deja el foco en el mapa, porque el aviso desaparece', async () => {
    const { fixture, motor, raiz } = await crear();
    document.body.append(raiz);
    motor.crear.mock.calls[0]?.[0].alFallar();
    await fixture.whenStable();

    raiz.querySelector<HTMLButtonElement>('app-estado-panel button')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(raiz.querySelector('[role="region"]'));
    raiz.remove();
  });

  it('muestra el aviso si el mapa no se puede crear', async () => {
    const { raiz } = await crear(crearMotorFalso({ rechaza: true }));

    expect(raiz.querySelector('[role="alert"]')).not.toBeNull();
  });
});
