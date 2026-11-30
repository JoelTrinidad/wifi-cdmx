import { describe, expect, it } from 'vitest';
import { ALCALDIA_IDS, type WifiSite } from '../../src/app/core/wifi/wifi.model.ts';
import { alcaldiaCenters, findSitesToReview, groupBySite, toSitesFile } from './group.ts';
import type { AccessPoint } from './rules.ts';

const point = (changes: Partial<AccessPoint> = {}): AccessPoint => ({
  rowId: 'AP_01',
  program: 'Pilares',
  lat: 19.4,
  lng: -99.1,
  alcaldia: 'cuauhtemoc',
  ...changes,
});

const site = (changes: Partial<WifiSite> = {}): WifiSite => ({
  id: '19.400000_-99.100000',
  lat: 19.4,
  lng: -99.1,
  alcaldia: 'cuauhtemoc',
  programs: ['Pilares'],
  accessPoints: 1,
  ...changes,
});

describe('groupBySite', () => {
  it('une los puntos que comparten coordenada y cuenta cuántos son', () => {
    const sites = groupBySite([
      point({ program: 'Pilares' }),
      point({ program: 'MiCalle' }),
      point({ program: 'Pilares' }),
    ]);

    expect(sites).toEqual([site({ programs: ['MiCalle', 'Pilares'], accessPoints: 3 })]);
  });

  it('agrupa coordenadas iguales hasta el sexto decimal', () => {
    const sites = groupBySite([point({ lat: 19.40000001 }), point({ lat: 19.40000004 })]);

    expect(sites).toHaveLength(1);
    expect(sites[0]?.lat).toBe(19.4);
  });

  it('no depende del orden de entrada', () => {
    const points = [point({ lat: 19.5 }), point({ lat: 19.3 }), point({ program: 'MiCalle' })];

    expect(groupBySite([...points].reverse())).toEqual(groupBySite(points));
  });

  it('ante alcaldías distintas en un sitio conserva la más frecuente', () => {
    const sites = groupBySite([
      point({ alcaldia: 'tlalpan' }),
      point({ alcaldia: 'coyoacan' }),
      point({ alcaldia: 'tlalpan' }),
    ]);

    expect(sites[0]?.alcaldia).toBe('tlalpan');
  });
});

describe('alcaldiaCenters', () => {
  const oneEach = ALCALDIA_IDS.map((alcaldia) => site({ alcaldia }));

  it('usa la mediana, que no se desplaza por un sitio lejano', () => {
    const centers = alcaldiaCenters([
      ...oneEach,
      site({ alcaldia: 'tlalpan', lat: 19.41, lng: -99.11 }),
      site({ alcaldia: 'tlalpan', lat: 19.59, lng: -99.35 }),
    ]);

    expect(centers.tlalpan).toEqual({ lat: 19.41, lng: -99.11 });
  });

  it('promedia los dos valores centrales si la cantidad es par', () => {
    const centers = alcaldiaCenters([
      ...oneEach,
      site({ alcaldia: 'tlahuac', lat: 19.42, lng: -99.12 }),
    ]);

    expect(centers.tlahuac).toEqual({ lat: 19.41, lng: -99.11 });
  });

  it('falla si una alcaldía no tiene sitios', () => {
    expect(() => alcaldiaCenters(oneEach.slice(1))).toThrow(/alvaro-obregon/);
  });
});

describe('findSitesToReview', () => {
  const cluster = [1, 2, 3].map((step) =>
    site({ id: `cercano-${step}`, lat: 19.4 + step / 10_000, alcaldia: 'coyoacan' }),
  );

  it('señala un sitio cuya alcaldía no aparece entre sus vecinos', () => {
    const odd = site({ id: 'raro', alcaldia: 'milpa-alta' });

    expect(findSitesToReview([odd, ...cluster], 3)).toEqual([
      { id: 'raro', alcaldia: 'milpa-alta', nearbyAlcaldia: 'coyoacan' },
    ]);
  });

  it('mide la cercanía aunque los vecinos estén lejos entre sí', () => {
    const far = [1, 2, 3].map((step) =>
      site({ id: `lejano-${step}`, lat: 19.1 + step / 100, alcaldia: 'tlalpan' }),
    );

    expect(findSitesToReview([...cluster, ...far], 2)).toEqual([]);
  });
});

describe('toSitesFile', () => {
  it('sustituye alcaldías y programas por su posición en las listas', () => {
    const file = toSitesFile([site({ programs: ['MiCalle', 'Pilares'], accessPoints: 4 })]);

    expect(file.programs).toEqual(['MiCalle', 'Pilares']);
    expect(file.alcaldias).toEqual([...ALCALDIA_IDS]);
    expect(file.sites).toEqual([[19.4, -99.1, ALCALDIA_IDS.indexOf('cuauhtemoc'), [0, 1], 4]]);
  });
});
