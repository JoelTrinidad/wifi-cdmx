import { TestBed } from '@angular/core/testing';
import {
  CONECTAR_ALMACEN,
  FavoritosRepository,
  type DocumentoFavorito,
} from './favoritos.repository';

const fecha = (iso: string) => ({ toDate: () => new Date(iso) });

function documento(id: string, cambios: Record<string, unknown> = {}): DocumentoFavorito {
  return {
    id,
    datos: {
      siteId: id,
      alcaldia: 'iztapalapa',
      lat: 19.357,
      lng: -99.06,
      createdAt: fecha('2026-11-01'),
      ...cambios,
    },
  };
}

function crear(documentos: DocumentoFavorito[] = []) {
  const almacen = {
    listar: vi.fn(async () => documentos),
    guardar: vi.fn(async () => undefined),
    quitar: vi.fn(async () => undefined),
  };
  const conectar = vi.fn(async () => almacen);
  TestBed.configureTestingModule({
    providers: [{ provide: CONECTAR_ALMACEN, useValue: conectar }],
  });
  return { repositorio: TestBed.inject(FavoritosRepository), almacen, conectar };
}

describe('FavoritosRepository', () => {
  it('convierte la fecha y ordena del más reciente al más antiguo', async () => {
    const { repositorio } = crear([
      documento('a'),
      documento('b', { createdAt: fecha('2026-11-20') }),
    ]);

    const favoritos = await repositorio.listar();

    expect(favoritos.map((f) => f.siteId)).toEqual(['b', 'a']);
    expect(favoritos[0]).toEqual({
      siteId: 'b',
      alcaldia: 'iztapalapa',
      lat: 19.357,
      lng: -99.06,
      createdAt: new Date('2026-11-20'),
    });
  });

  it.each<[string, DocumentoFavorito]>([
    ['no es un objeto', { id: 'x', datos: 'texto' }],
    ['no coincide su id', documento('x', { siteId: 'otro' })],
    ['tiene una alcaldía desconocida', documento('x', { alcaldia: 'toluca' })],
    ['tiene una latitud que no es número', documento('x', { lat: '19' })],
    ['tiene una longitud no finita', documento('x', { lng: Number.NaN })],
    ['no tiene fecha', documento('x', { createdAt: null })],
    ['tiene una fecha inválida', documento('x', { createdAt: fecha('no') })],
  ])('descarta un documento que %s', async (_, invalido) => {
    const { repositorio } = crear([invalido, documento('a')]);

    const favoritos = await repositorio.listar();

    expect(favoritos.map((f) => f.siteId)).toEqual(['a']);
  });

  it('guarda solo los campos del contrato', async () => {
    const { repositorio, almacen } = crear();
    const datos = { siteId: 'a', alcaldia: 'iztapalapa', lat: 19.357, lng: -99.06 } as const;

    await repositorio.guardar({ ...datos, createdAt: new Date() } as typeof datos);

    expect(almacen.guardar).toHaveBeenCalledWith(datos);
  });

  it('quita por id', async () => {
    const { repositorio, almacen } = crear();

    await repositorio.quitar('a');

    expect(almacen.quitar).toHaveBeenCalledWith('a');
  });

  it('conecta una sola vez', async () => {
    const { repositorio, conectar } = crear();

    await Promise.all([repositorio.listar(), repositorio.quitar('a')]);
    await repositorio.listar();

    expect(conectar).toHaveBeenCalledOnce();
  });

  it('si la conexión falla, la intenta de nuevo la siguiente vez', async () => {
    const { repositorio, conectar } = crear([documento('a')]);
    conectar.mockRejectedValueOnce(new Error('sin red'));

    await expect(repositorio.listar()).rejects.toThrow('sin red');

    expect((await repositorio.listar()).length).toBe(1);
  });
});
