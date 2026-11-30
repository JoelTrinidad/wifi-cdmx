import type {
  AlcaldiaId,
  Coordinates,
  SitesFile,
  WifiSite,
} from '../../src/app/core/wifi/wifi.model.ts';
import type { AccessPoint } from './rules.ts';

export interface SiteToReview {
  id: string;
  alcaldia: AlcaldiaId;
  nearbyAlcaldia: AlcaldiaId;
}

function pending(): never {
  throw new Error('sin implementar');
}

export const groupBySite: (points: AccessPoint[]) => WifiSite[] = pending;

export const alcaldiaCenters: (sites: WifiSite[]) => Record<AlcaldiaId, Coordinates> = pending;

export const findSitesToReview: (sites: WifiSite[], neighbors?: number) => SiteToReview[] = pending;

export const toSitesFile: (sites: WifiSite[]) => SitesFile = pending;
