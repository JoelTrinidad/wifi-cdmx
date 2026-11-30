import type { WifiDataset } from './wifi-dataset';
import { ALCALDIA_IDS, type SitesFile, type WifiMeta } from './wifi.model';

// Datos mínimos para las pruebas. No forman parte del paquete de la app.

export const SITIOS_DE_PRUEBA: SitesFile = {
  alcaldias: [...ALCALDIA_IDS],
  programs: ['Pilares', 'Poste C5'],
  sites: [
    [19.357, -99.092, ALCALDIA_IDS.indexOf('iztapalapa'), [1], 1],
    [19.358, -99.093, ALCALDIA_IDS.indexOf('iztapalapa'), [0, 1], 3],
    [19.35, -99.16, ALCALDIA_IDS.indexOf('coyoacan'), [0], 2],
  ],
};

export const META_DE_PRUEBA: WifiMeta = {
  datasetDate: '2025-09-08',
  centers: Object.fromEntries(
    ALCALDIA_IDS.map((id) => [id, { lat: 19.4, lng: -99.1 }]),
  ) as WifiMeta['centers'],
};

export const DATASET_DE_PRUEBA: WifiDataset = {
  ...META_DE_PRUEBA,
  sites: [
    {
      id: '19.357000_-99.092000',
      lat: 19.357,
      lng: -99.092,
      alcaldia: 'iztapalapa',
      programs: ['Poste C5'],
      accessPoints: 1,
    },
    {
      id: '19.358000_-99.093000',
      lat: 19.358,
      lng: -99.093,
      alcaldia: 'iztapalapa',
      programs: ['Pilares', 'Poste C5'],
      accessPoints: 3,
    },
    {
      id: '19.350000_-99.160000',
      lat: 19.35,
      lng: -99.16,
      alcaldia: 'coyoacan',
      programs: ['Pilares'],
      accessPoints: 2,
    },
  ],
};
