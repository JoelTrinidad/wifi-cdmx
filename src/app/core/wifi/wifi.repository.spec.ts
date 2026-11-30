import { TestBed } from '@angular/core/testing';
import { DatosInvalidosError } from './wifi-dataset';
import { DATASET_DE_PRUEBA, META_DE_PRUEBA, SITIOS_DE_PRUEBA } from './wifi.fixtures';
import { PETICION, WifiRepository } from './wifi.repository';

const ARCHIVOS: Record<string, unknown> = {
  '/data/sites.json': SITIOS_DE_PRUEBA,
  '/data/meta.json': META_DE_PRUEBA,
};

function crear(peticion: typeof fetch): WifiRepository {
  TestBed.configureTestingModule({ providers: [{ provide: PETICION, useValue: peticion }] });
  return TestBed.inject(WifiRepository);
}

const responder = (archivos: Record<string, unknown>) =>
  vi.fn<typeof fetch>(async (url) => Response.json(archivos[String(url)]));

describe('WifiRepository', () => {
  it('lee los dos archivos de public/data y devuelve los sitios', async () => {
    const peticion = responder(ARCHIVOS);

    const datos = await crear(peticion).cargar();

    expect(datos).toEqual(DATASET_DE_PRUEBA);
    expect(peticion.mock.calls.map(([url]) => url)).toEqual([
      '/data/sites.json',
      '/data/meta.json',
    ]);
  });

  it('pasa la señal de cancelación a las dos peticiones', async () => {
    const peticion = responder(ARCHIVOS);
    const control = new AbortController();

    await crear(peticion).cargar(control.signal);

    expect(peticion).toHaveBeenCalledTimes(2);
    // `toBe` y no `toEqual`: dos AbortSignal distintos son iguales en estructura.
    for (const [, opciones] of peticion.mock.calls) {
      expect(opciones?.signal).toBe(control.signal);
    }
  });

  it('falla si el servidor responde con error', async () => {
    const repositorio = crear(async () => new Response('', { status: 500 }));

    await expect(repositorio.cargar()).rejects.toThrow('500');
  });

  it('falla si el contenido no cumple el contrato', async () => {
    const repositorio = crear(responder({ ...ARCHIVOS, '/data/meta.json': {} }));

    await expect(repositorio.cargar()).rejects.toThrow(DatosInvalidosError);
  });
});
