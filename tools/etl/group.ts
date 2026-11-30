import {
  ALCALDIA_IDS,
  COORDINATE_DECIMALS,
  siteId,
  type AlcaldiaId,
  type Coordinates,
  type SitesFile,
  type WifiSite,
} from '../../src/app/core/wifi/wifi.model.ts';
import type { AccessPoint } from './rules.ts';

/** `nearbyAlcaldia` es la alcaldía más frecuente entre los vecinos del sitio. */
export interface SiteToReview {
  id: string;
  alcaldia: AlcaldiaId;
  nearbyAlcaldia: AlcaldiaId;
}

/** Orden independiente del idioma del sistema, para que la salida sea repetible. */
export function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function round(value: number): number {
  return Number(value.toFixed(COORDINATE_DECIMALS));
}

function mostFrequent<T extends string>(values: T[]): T {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const [first] = [...counts].sort(([a, x], [b, y]) => y - x || compareText(a, b));
  if (!first) throw new Error('No hay valores para comparar');
  return first[0];
}

/**
 * Ordena los sitios por id para que la salida no dependa del orden del archivo. Si los
 * puntos de un sitio difieren en alcaldía, gana la más frecuente.
 */
export function groupBySite(points: AccessPoint[]): WifiSite[] {
  const groups = new Map<string, AccessPoint[]>();
  for (const point of points) {
    const id = siteId(point);
    const group = groups.get(id);
    if (group) group.push(point);
    else groups.set(id, [point]);
  }

  return [...groups]
    .sort(([a], [b]) => compareText(a, b))
    .map(([id, group]) => {
      const [first] = group as [AccessPoint, ...AccessPoint[]];
      return {
        id,
        lat: round(first.lat),
        lng: round(first.lng),
        alcaldia: mostFrequent(group.map((point) => point.alcaldia)),
        programs: [...new Set(group.map((point) => point.program))].sort(compareText),
        accessPoints: group.length,
      };
    });
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const low = sorted[Math.floor((sorted.length - 1) / 2)] ?? 0;
  const high = sorted[Math.ceil((sorted.length - 1) / 2)] ?? 0;
  return round((low + high) / 2);
}

/**
 * Usa la mediana para que un sitio mal ubicado no mueva el centro. Lanza un error si una
 * alcaldía no tiene sitios, en lugar de publicar un centro inventado.
 */
export function alcaldiaCenters(sites: WifiSite[]): Record<AlcaldiaId, Coordinates> {
  const entries = ALCALDIA_IDS.map((alcaldia) => {
    const own = sites.filter((site) => site.alcaldia === alcaldia);
    if (own.length === 0) throw new Error(`La alcaldía ${alcaldia} no tiene sitios`);
    const center = {
      lat: median(own.map((site) => site.lat)),
      lng: median(own.map((site) => site.lng)),
    };
    return [alcaldia, center] as const;
  });
  return Object.fromEntries(entries) as Record<AlcaldiaId, Coordinates>;
}

// Rejilla para buscar vecinos sin comparar cada sitio contra todos los demás.
const CELL_DEGREES = 0.005;
const KM_PER_DEGREE = 111.32;
const LNG_SCALE = Math.cos((19.35 * Math.PI) / 180);
/** Lado más corto de una celda: nada fuera de `ring` anillos está más cerca de esto. */
const CELL_KM = CELL_DEGREES * KM_PER_DEGREE * LNG_SCALE;

function distanceKm(a: Coordinates, b: Coordinates): number {
  return Math.hypot(a.lat - b.lat, (a.lng - b.lng) * LNG_SCALE) * KM_PER_DEGREE;
}

const cellOf = (value: number) => Math.floor(value / CELL_DEGREES);

function nearestSites(origin: WifiSite, grid: Map<string, WifiSite[]>, count: number): WifiSite[] {
  const row = cellOf(origin.lat);
  const column = cellOf(origin.lng);
  const found: { site: WifiSite; km: number }[] = [];

  for (let ring = 0; ; ring++) {
    for (let dr = -ring; dr <= ring; dr++) {
      for (let dc = -ring; dc <= ring; dc++) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) !== ring) continue;
        for (const site of grid.get(`${row + dr}:${column + dc}`) ?? []) {
          if (site !== origin) found.push({ site, km: distanceKm(origin, site) });
        }
      }
    }
    if (found.length < count) continue;
    found.sort((a, b) => a.km - b.km || compareText(a.site.id, b.site.id));
    if ((found[count - 1]?.km ?? Infinity) <= ring * CELL_KM) {
      return found.slice(0, count).map((item) => item.site);
    }
  }
}

/** Sitios cuya alcaldía no aparece entre sus vecinos: posibles errores en el origen. */
export function findSitesToReview(sites: WifiSite[], neighbors = 15): SiteToReview[] {
  const count = Math.min(neighbors, sites.length - 1);
  if (count < 1) return [];

  const grid = new Map<string, WifiSite[]>();
  for (const site of sites) {
    const key = `${cellOf(site.lat)}:${cellOf(site.lng)}`;
    const cell = grid.get(key);
    if (cell) cell.push(site);
    else grid.set(key, [site]);
  }

  return sites.flatMap((site) => {
    const nearby = nearestSites(site, grid, count).map((other) => other.alcaldia);
    if (nearby.includes(site.alcaldia)) return [];
    return [{ id: site.id, alcaldia: site.alcaldia, nearbyAlcaldia: mostFrequent(nearby) }];
  });
}

/** Los catálogos van ordenados para que el mismo conjunto de sitios dé los mismos índices. */
export function toSitesFile(sites: WifiSite[]): SitesFile {
  const programs = [...new Set(sites.flatMap((site) => site.programs))].sort(compareText);

  return {
    alcaldias: [...ALCALDIA_IDS],
    programs,
    sites: sites.map((site) => [
      site.lat,
      site.lng,
      ALCALDIA_IDS.indexOf(site.alcaldia),
      site.programs.map((program) => programs.indexOf(program)),
      site.accessPoints,
    ]),
  };
}
