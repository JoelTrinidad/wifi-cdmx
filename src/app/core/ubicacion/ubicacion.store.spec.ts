import { TestBed } from '@angular/core/testing';
import { GEOLOCALIZACION } from './geolocalizacion';
import { crearGeolocalizacionFalsa } from './geolocalizacion.fixtures';
import { UbicacionStore } from './ubicacion.store';

const AQUI = { lat: 19.357, lng: -99.092 };

function crear(navegador: Geolocation | null = null) {
  const falsa = crearGeolocalizacionFalsa();
  TestBed.configureTestingModule({
    providers: [{ provide: GEOLOCALIZACION, useValue: navegador ?? falsa }],
  });
  return { store: TestBed.inject(UbicacionStore), falsa };
}

describe('UbicacionStore', () => {
  it('no pide la ubicación hasta que se le pide', () => {
    const { store, falsa } = crear();

    expect(store.disponible).toBe(true);
    expect(store.estado()).toBe('sin-pedir');
    expect(store.posicion()).toBeNull();
    expect(falsa.getCurrentPosition).not.toHaveBeenCalled();
  });

  it('mientras el navegador responde está buscando, con un tiempo límite', () => {
    const { store, falsa } = crear();

    void store.pedir();

    expect(store.estado()).toBe('buscando');
    expect(falsa.getCurrentPosition.mock.lastCall?.[2]?.timeout).toBeGreaterThan(0);
  });

  it('con respuesta guarda la posición', async () => {
    const { store, falsa } = crear();
    const peticion = store.pedir();

    falsa.responder(AQUI);

    await expect(peticion).resolves.toBe(true);
    expect(store.estado()).toBe('lista');
    expect(store.posicion()).toEqual(AQUI);
  });

  it('no repite la petición mientras hay una en curso', async () => {
    const { store, falsa } = crear();
    void store.pedir();

    await expect(store.pedir()).resolves.toBe(false);

    expect(falsa.getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it.each([
    [1, 'denegada'],
    [2, 'no-disponible'],
    [3, 'no-disponible'],
  ] as const)('con el error %i queda en «%s» y sin posición', async (codigo, estado) => {
    const { store, falsa } = crear();
    const primera = store.pedir();
    falsa.responder(AQUI);
    await primera;
    const segunda = store.pedir();

    falsa.fallar(codigo);

    await expect(segunda).resolves.toBe(false);
    expect(store.estado()).toBe(estado);
    expect(store.posicion()).toBeNull();
  });

  it('rechaza una posición que no es una coordenada', async () => {
    const { store, falsa } = crear();
    const peticion = store.pedir();

    falsa.responder({ lat: Number.NaN, lng: -99 });

    await expect(peticion).resolves.toBe(false);
    expect(store.estado()).toBe('no-disponible');
    expect(store.posicion()).toBeNull();
  });

  it('sin soporte del navegador lo dice y no ofrece reintentar', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: GEOLOCALIZACION, useValue: null }],
    });
    const store = TestBed.inject(UbicacionStore);

    await expect(store.pedir()).resolves.toBe(false);

    expect(store.disponible).toBe(false);
    expect(store.estado()).toBe('no-disponible');
  });

  it('descartar quita el error', async () => {
    const { store, falsa } = crear();
    const peticion = store.pedir();
    falsa.fallar(1);
    await peticion;

    store.descartar();

    expect(store.estado()).toBe('sin-pedir');
  });

  it('descartar abandona la petición e ignora su respuesta', async () => {
    const { store, falsa } = crear();
    const peticion = store.pedir();

    store.descartar();
    falsa.responder(AQUI);

    await expect(peticion).resolves.toBe(false);
    expect(store.estado()).toBe('sin-pedir');
    expect(store.posicion()).toBeNull();
  });

  it('descartar conserva una posición ya obtenida', async () => {
    const { store, falsa } = crear();
    const peticion = store.pedir();
    falsa.responder(AQUI);
    await peticion;

    store.descartar();

    expect(store.estado()).toBe('lista');
    expect(store.posicion()).toEqual(AQUI);
  });
});
