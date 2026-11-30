import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Favorito } from './favorito.model';
import { crearRepositorioFalso, favoritoDe, SITIO_A, SITIO_B } from './favoritos.fixtures';
import { FavoritosRepository } from './favoritos.repository';
import { FavoritosStore } from './favoritos.store';

const ANTIGUO = favoritoDe(SITIO_B, new Date('2026-10-01'));
const RECIENTE = favoritoDe(SITIO_A, new Date('2026-11-01'));

const estable = () => TestBed.inject(ApplicationRef).whenStable();

function configurar(repositorio = crearRepositorioFalso()) {
  TestBed.configureTestingModule({
    providers: [{ provide: FavoritosRepository, useValue: repositorio }],
  });
  return { store: TestBed.inject(FavoritosStore), repositorio };
}

async function cargado(repositorio = crearRepositorioFalso()) {
  const contexto = configurar(repositorio);
  contexto.store.cargar();
  await estable();
  return contexto;
}

/** Promesa que la prueba resuelve o rechaza cuando quiere. */
function pendiente() {
  let resolver!: () => void;
  let rechazar!: () => void;
  const promesa = new Promise<void>((si, no) => {
    resolver = () => si();
    rechazar = () => no(new Error('sin red'));
  });
  // Evita un rechazo sin atender si quien la recibe nunca la espera.
  promesa.catch(() => undefined);
  return { promesa, resolver, rechazar };
}

const ids = (store: FavoritosStore) => store.lista().map((f) => f.siteId);

describe('FavoritosStore', () => {
  it('no consulta los favoritos hasta que se piden', async () => {
    const { store, repositorio } = configurar();
    await estable();

    expect(repositorio.listar).not.toHaveBeenCalled();
    expect(store.listos()).toBe(false);
  });

  it('carga una sola vez', async () => {
    const { store, repositorio } = await cargado(crearRepositorioFalso([RECIENTE]));

    store.cargar();
    await estable();

    expect(repositorio.listar).toHaveBeenCalledOnce();
    expect(store.estado()).toBe('listo');
    expect(store.listos()).toBe(true);
    expect(store.esFavorito(SITIO_A.id)).toBe(true);
    expect(store.esFavorito(SITIO_B.id)).toBe(false);
  });

  it('sin favoritos queda vacío y se puede guardar', async () => {
    const { store } = await cargado();

    expect(store.estado()).toBe('vacio');
    expect(store.listos()).toBe(true);
  });

  it('si la carga falla permite reintentar', async () => {
    const repositorio = crearRepositorioFalso([RECIENTE]);
    repositorio.listar.mockRejectedValueOnce(new Error('sin red'));
    const { store } = await cargado(repositorio);
    expect(store.estado()).toBe('error');
    expect(store.listos()).toBe(false);

    store.reintentarCarga();
    await estable();

    expect(store.estado()).toBe('listo');
  });

  it('mientras reintenta indica que está cargando', async () => {
    const repositorio = crearRepositorioFalso();
    repositorio.listar
      .mockRejectedValueOnce(new Error('sin red'))
      .mockReturnValueOnce(new Promise<Favorito[]>(() => undefined));
    const { store } = await cargado(repositorio);

    store.reintentarCarga();
    // Sin esperar a que se estabilice: la segunda carga nunca termina.
    TestBed.tick();

    expect(store.estado()).toBe('cargando');
    expect(store.listos()).toBe(false);
  });

  it('guarda mostrando el cambio antes de que el servidor responda', async () => {
    const { store, repositorio } = await cargado(crearRepositorioFalso([ANTIGUO]));
    const escritura = pendiente();
    repositorio.guardar.mockReturnValueOnce(escritura.promesa);

    const cambio = store.alternar(SITIO_A);

    expect(ids(store)).toEqual([SITIO_A.id, SITIO_B.id]);
    expect(store.anuncio().texto).toBe('Guardado en favoritos');
    escritura.resolver();
    await cambio;
    expect(repositorio.guardar).toHaveBeenCalledWith(
      expect.objectContaining({ siteId: SITIO_A.id, alcaldia: SITIO_A.alcaldia }),
    );
    expect(store.fallo()).toBeNull();
  });

  it('quita un sitio guardado', async () => {
    const { store, repositorio } = await cargado(crearRepositorioFalso([RECIENTE]));

    await store.alternar(SITIO_A);

    expect(repositorio.quitar).toHaveBeenCalledWith(SITIO_A.id);
    expect(store.estado()).toBe('vacio');
    expect(store.anuncio().texto).toBe('Quitado de favoritos');
  });

  it('numera cada anuncio para repetir el mismo texto', async () => {
    const { store } = await cargado();

    await store.alternar(SITIO_A);
    const primero = store.anuncio().vez;
    await store.alternar(SITIO_B);

    expect(store.anuncio().vez).toBe(primero + 1);
  });

  it('no cambia nada antes de cargar', async () => {
    const { store, repositorio } = configurar();

    await store.alternar(SITIO_A);

    expect(repositorio.guardar).not.toHaveBeenCalled();
    expect(store.lista()).toEqual([]);
  });

  it('si guardar falla revierte, lo informa y permite reintentar', async () => {
    const { store, repositorio } = await cargado();
    repositorio.guardar.mockRejectedValueOnce(new Error('sin red'));

    await store.alternar(SITIO_A);

    expect(store.lista()).toEqual([]);
    expect(store.fallo()).toEqual(
      expect.objectContaining({ guardar: true, favorito: expect.anything() }),
    );

    await store.reintentarCambio();

    expect(ids(store)).toEqual([SITIO_A.id]);
    expect(store.fallo()).toBeNull();
  });

  it('si quitar falla devuelve el favorito a su lugar', async () => {
    const { store, repositorio } = await cargado(crearRepositorioFalso([RECIENTE, ANTIGUO]));
    repositorio.quitar.mockRejectedValueOnce(new Error('sin red'));

    await store.quitar(RECIENTE);

    expect(ids(store)).toEqual([SITIO_A.id, SITIO_B.id]);
    expect(store.fallo()?.guardar).toBe(false);
  });

  it('el aviso se va al cerrarlo o con la siguiente acción', async () => {
    const { store, repositorio } = await cargado();
    repositorio.guardar.mockRejectedValue(new Error('sin red'));

    await store.alternar(SITIO_A);
    store.cerrarFallo();
    expect(store.fallo()).toBeNull();

    await store.alternar(SITIO_A);
    repositorio.guardar.mockResolvedValue(undefined);
    await store.alternar(SITIO_B);

    expect(store.fallo()).toBeNull();
  });

  it('escribe en orden los cambios seguidos de un mismo sitio', async () => {
    const { store, repositorio } = await cargado();
    const escritura = pendiente();
    repositorio.guardar.mockReturnValueOnce(escritura.promesa);

    const guardar = store.alternar(SITIO_A);
    const quitar = store.alternar(SITIO_A);
    await Promise.resolve();

    expect(repositorio.quitar).not.toHaveBeenCalled();
    escritura.resolver();
    await Promise.all([guardar, quitar]);
    expect(repositorio.quitar).toHaveBeenCalledOnce();
    expect(store.lista()).toEqual([]);
  });

  it('un fallo anterior no deshace una pulsación posterior', async () => {
    const { store, repositorio } = await cargado();
    const escritura = pendiente();
    repositorio.guardar.mockReturnValueOnce(escritura.promesa);

    const primero = store.alternar(SITIO_A);
    const segundo = store.alternar(SITIO_A);
    const tercero = store.alternar(SITIO_A);
    escritura.rechazar();
    await Promise.all([primero, segundo, tercero]);

    expect(ids(store)).toEqual([SITIO_A.id]);
    expect(store.fallo()).toBeNull();
  });

  it('si falla el último cambio vuelve a lo que quedó guardado', async () => {
    const { store, repositorio } = await cargado();
    repositorio.quitar.mockRejectedValueOnce(new Error('sin red'));

    await Promise.all([store.alternar(SITIO_A), store.alternar(SITIO_A)]);

    expect(ids(store)).toEqual([SITIO_A.id]);
    expect(store.fallo()?.guardar).toBe(false);
  });
});
