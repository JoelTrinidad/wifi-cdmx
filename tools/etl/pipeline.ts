import type { SitesFile, WifiMeta } from '../../src/app/core/wifi/wifi.model.ts';
import type { RawCell } from './raw-row.ts';

export interface EtlOutput {
  sites: SitesFile;
  meta: WifiMeta;
  report: string;
}

function pending(): never {
  throw new Error('sin implementar');
}

export const runEtl: (table: RawCell[][], datasetDate: string) => EtlOutput = pending;
