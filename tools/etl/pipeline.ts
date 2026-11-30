import type { SitesFile, WifiMeta } from '../../src/app/core/wifi/wifi.model.ts';
import { alcaldiaCenters, findSitesToReview, groupBySite, toSitesFile } from './group.ts';
import type { RawCell } from './raw-row.ts';
import { buildReport } from './report.ts';
import { toRawRows, validateRows } from './rules.ts';

/** Los dos archivos que consume la app y el reporte de la corrida. */
export interface EtlOutput {
  sites: SitesFile;
  meta: WifiMeta;
  report: string;
}

/** No lee ni escribe archivos: con la misma hoja y la misma fecha da la misma salida. */
export function runEtl(table: RawCell[][], datasetDate: string): EtlOutput {
  const rows = toRawRows(table);
  const validation = validateRows(rows);
  const sites = groupBySite(validation.points);
  const review = findSitesToReview(sites);

  return {
    sites: toSitesFile(sites),
    meta: { datasetDate, centers: alcaldiaCenters(sites) },
    report: buildReport({ rowsRead: rows.length, validation, sites, review }),
  };
}
