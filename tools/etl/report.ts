import type { WifiSite } from '../../src/app/core/wifi/wifi.model.ts';
import { compareText, type SiteToReview } from './group.ts';
import type { RejectedRow, ValidationResult } from './rules.ts';

interface ReportInput {
  rowsRead: number;
  validation: ValidationResult;
  sites: WifiSite[];
  review: SiteToReview[];
}

function table(header: string[], rows: string[][]): string {
  if (rows.length === 0) return 'Ninguna.';
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

function byReason(rows: RejectedRow[]): string[][] {
  const counts = new Map<string, number>();
  for (const { reason } of rows) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  return [...counts]
    .sort(([a], [b]) => compareText(a, b))
    .map(([reason, count]) => [reason, String(count)]);
}

/** Reporte sin fechas ni horas: con los mismos datos produce el mismo texto. */
export function buildReport({ rowsRead, validation, sites, review }: ReportInput): string {
  const { points, discarded, excluded } = validation;
  const discardedRows = [...discarded]
    .sort((a, b) => compareText(a.rowId, b.rowId))
    .map(({ rowId, reason }) => [rowId, reason]);

  return [
    '# Reporte del ETL',
    [
      `- Filas leídas: ${rowsRead}`,
      `- Puntos de acceso válidos: ${points.length}`,
      `- Sitios generados: ${sites.length}`,
      `- Filas descartadas: ${discarded.length}`,
      `- Filas excluidas: ${excluded.length}`,
      `- Sitios por revisar: ${review.length}`,
    ].join('\n'),
    '## Descartadas: datos que no se pueden usar',
    table(['Fila', 'Motivo'], discardedRows),
    '## Excluidas: datos válidos que no ubican un lugar',
    table(['Motivo', 'Filas'], byReason(excluded)),
    '## Por revisar: se conservan',
    'La alcaldía del sitio no aparece entre sus vecinos más cercanos.',
    table(
      ['Sitio', 'Alcaldía en el archivo', 'Alcaldía de los vecinos'],
      review.map(({ id, alcaldia, nearbyAlcaldia }) => [id, alcaldia, nearbyAlcaldia]),
    ),
  ]
    .join('\n\n')
    .concat('\n');
}
