import { DatosInvalidosError, parseDataset } from './wifi-dataset';
import { DATASET_DE_PRUEBA, META_DE_PRUEBA, SITIOS_DE_PRUEBA } from './wifi.fixtures';

function conSitio(sitio: unknown): unknown {
  return { ...SITIOS_DE_PRUEBA, sites: [sitio] };
}

describe('parseDataset', () => {
  it('convierte el formato compacto en sitios con id, alcaldía y programas', () => {
    expect(parseDataset(SITIOS_DE_PRUEBA, META_DE_PRUEBA)).toEqual(DATASET_DE_PRUEBA);
  });

  it('acepta un archivo sin sitios', () => {
    const datos = parseDataset({ ...SITIOS_DE_PRUEBA, sites: [] }, META_DE_PRUEBA);

    expect(datos.sites).toEqual([]);
  });

  it.each([
    ['no es un objeto', '<!doctype html>'],
    ['no tiene sitios', { alcaldias: [], programs: [] }],
    ['trae una alcaldía desconocida', { ...SITIOS_DE_PRUEBA, alcaldias: ['otra'] }],
    ['trae un programa que no es texto', { ...SITIOS_DE_PRUEBA, programs: [1] }],
  ])('rechaza un archivo de sitios que %s', (_caso, archivo) => {
    expect(() => parseDataset(archivo, META_DE_PRUEBA)).toThrow(DatosInvalidosError);
  });

  it.each([
    ['una latitud que no es número', ['19.3', -99.1, 0, [0], 1]],
    ['una longitud fuera de rango', [19.3, -999, 0, [0], 1]],
    ['una alcaldía fuera del catálogo', [19.3, -99.1, 99, [0], 1]],
    ['un programa fuera del catálogo', [19.3, -99.1, 0, [9], 1]],
    ['ningún programa', [19.3, -99.1, 0, [], 1]],
    ['cero puntos de acceso', [19.3, -99.1, 0, [0], 0]],
    ['columnas de menos', [19.3, -99.1]],
  ])('rechaza un sitio con %s', (_caso, sitio) => {
    expect(() => parseDataset(conSitio(sitio), META_DE_PRUEBA)).toThrow(DatosInvalidosError);
  });

  it.each([
    ['no es un objeto', null],
    ['no tiene fecha válida', { ...META_DE_PRUEBA, datasetDate: 'ayer' }],
    ['le falta el centro de una alcaldía', { ...META_DE_PRUEBA, centers: {} }],
  ])('rechaza metadatos si %s', (_caso, meta) => {
    expect(() => parseDataset(SITIOS_DE_PRUEBA, meta)).toThrow(DatosInvalidosError);
  });
});
