import { describe, expect, it } from 'vitest';
import { ALCALDIA_IDS, ALCALDIA_NAMES } from '../../src/app/core/wifi/wifi.model.ts';
import { runEtl } from './pipeline.ts';
import type { RawCell } from './raw-row.ts';

const header: RawCell[] = ['id', 'programa', 'latitud', 'longitud', 'alcaldia'];
const valid: RawCell[][] = ALCALDIA_IDS.map((id, index) => [
  `AP_${index}`,
  'Pilares',
  19.2001 + index / 100,
  -99.1001,
  ALCALDIA_NAMES[id],
]);
const incomplete: RawCell[] = ['AP_SIN_PROGRAMA', null, 19.3001, -99.1001, 'Tlalpan'];
const shared: RawCell[] = ['20001', 'Transporte', 19.3678961, -99.13332992, 'Iztapalapa'];

const table = [header, ...valid, incomplete, shared];

describe('runEtl', () => {
  const run = () => runEtl(table, '2025-09-08');

  it('genera los sitios y los metadatos', () => {
    const output = run();

    expect(output.sites.sites).toHaveLength(16);
    expect(output.meta.datasetDate).toBe('2025-09-08');
    expect(Object.keys(output.meta.centers)).toEqual([...ALCALDIA_IDS]);
  });

  it('reporta cuántas filas leyó, descartó y excluyó, con su motivo', () => {
    const { report } = run();

    expect(report).toContain('Filas leídas: 18');
    expect(report).toContain('Filas descartadas: 1');
    expect(report).toContain('AP_SIN_PROGRAMA | campo-vacio');
    expect(report).toContain('Filas excluidas: 1');
  });

  it('produce la misma salida aunque cambie el orden de las filas', () => {
    const reversed = [header, ...table.slice(1).reverse()];

    expect(runEtl(reversed, '2025-09-08')).toEqual(run());
  });
});
