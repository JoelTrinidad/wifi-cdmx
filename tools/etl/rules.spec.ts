import { describe, expect, it } from 'vitest';
import { ALCALDIA_IDS, ALCALDIA_NAMES } from '../../src/app/core/wifi/wifi.model.ts';
import type { RawRow } from './raw-row.ts';
import { normalizeAlcaldia, parseCoordinate, toRawRows, validateRows } from './rules.ts';

const row = (changes: Partial<RawRow> = {}): RawRow => ({
  id: 'AP_01',
  programa: 'Pilares',
  latitud: 19.4326077,
  longitud: -99.1332081,
  alcaldia: 'Cuauhtemoc',
  ...changes,
});

describe('toRawRows', () => {
  it('asigna cada celda según el encabezado', () => {
    const rows = toRawRows([
      ['id', 'programa', 'latitud', 'longitud', 'alcaldia'],
      ['AP_01', 'Pilares', 19.4, -99.1, 'Tlalpan'],
    ]);

    expect(rows).toEqual([
      { id: 'AP_01', programa: 'Pilares', latitud: 19.4, longitud: -99.1, alcaldia: 'Tlalpan' },
    ]);
  });

  it('rechaza una hoja a la que le falta una columna', () => {
    expect(() => toRawRows([['id', 'programa', 'latitud', 'longitud']])).toThrow(/alcaldia/);
  });
});

describe('parseCoordinate', () => {
  it('acepta números', () => {
    expect(parseCoordinate(19.4)).toBe(19.4);
  });

  it('limpia espacios, saltos de línea y comas sobrantes', () => {
    expect(parseCoordinate('19.56244779963221, ')).toBe(19.56244779963221);
    expect(parseCoordinate('\n-99.2088389')).toBe(-99.2088389);
  });

  it.each([null, '', 'sin dato', '19.4 -99.1', true])('rechaza %j', (value) => {
    expect(parseCoordinate(value)).toBeNull();
  });
});

describe('normalizeAlcaldia', () => {
  it('reconoce los nombres visibles de las 16 alcaldías', () => {
    expect(ALCALDIA_IDS.map((id) => normalizeAlcaldia(ALCALDIA_NAMES[id]))).toEqual([
      ...ALCALDIA_IDS,
    ]);
  });

  it.each([
    ['IZTAPALAPA', 'iztapalapa'],
    ['Alvaro Obregon', 'alvaro-obregon'],
    ['Magdalena Contreras', 'magdalena-contreras'],
    ['  Gustavo  A. Madero ', 'gustavo-a-madero'],
  ])('normaliza %j', (name, id) => {
    expect(normalizeAlcaldia(name)).toBe(id);
  });

  it('devuelve null si no la reconoce', () => {
    expect(normalizeAlcaldia('Toluca')).toBeNull();
  });
});

describe('validateRows', () => {
  it('convierte una fila válida en un punto de acceso', () => {
    const result = validateRows([row({ id: '\tAP_01 ', programa: ' Pilares ' })]);

    expect(result.points).toEqual([
      {
        rowId: 'AP_01',
        program: 'Pilares',
        lat: 19.4326077,
        lng: -99.1332081,
        alcaldia: 'cuauhtemoc',
      },
    ]);
    expect(result.discarded).toEqual([]);
  });

  it('acepta identificadores numéricos', () => {
    expect(validateRows([row({ id: 20001 })]).points[0]?.rowId).toBe('20001');
  });

  it.each([
    ['campo-vacio', { programa: '  ' }],
    ['campo-vacio', { latitud: null }],
    ['coordenada-no-numerica', { latitud: 'abc' }],
    ['coordenada-sin-decimales', { longitud: -99 }],
    ['fuera-de-la-ciudad', { longitud: -98.8802653 }],
    ['alcaldia-desconocida', { alcaldia: 'Toluca' }],
  ])('descarta con el motivo %s', (reason, changes) => {
    const result = validateRows([row(changes)]);

    expect(result.points).toEqual([]);
    expect(result.discarded).toEqual([{ rowId: 'AP_01', reason }]);
  });

  it('identifica por su posición una fila sin id', () => {
    expect(validateRows([row({ id: null })]).discarded).toEqual([
      { rowId: 'fila-2', reason: 'campo-vacio' },
    ]);
  });

  it('excluye la coordenada que comparten cientos de registros de transporte', () => {
    const result = validateRows([row({ latitud: 19.3678961, longitud: -99.13332992 })]);

    expect(result.points).toEqual([]);
    expect(result.excluded).toEqual([{ rowId: 'AP_01', reason: 'coordenada-compartida' }]);
  });
});
