import type { WifiDataset } from '../wifi/wifi-dataset';
import { DATASET_DE_PRUEBA } from '../wifi/wifi.fixtures';
import type { WifiSite } from '../wifi/wifi.model';

// Doce sitios en fila hacia el norte del centro de Iztapalapa, uno cada 50 m: bastan
// para dos páginas, y el más cercano es el primero.

const CENTRO = { lat: 19.357, lng: -99.092 };

const EN_FILA: WifiSite[] = Array.from({ length: 12 }, (_, i) => ({
  id: `sitio-${String(i + 1).padStart(2, '0')}`,
  lat: CENTRO.lat + ((i + 1) * 50) / 111_195,
  lng: CENTRO.lng,
  alcaldia: 'iztapalapa',
  programs: ['Pilares'],
  accessPoints: 1,
}));

export const DATASET_PARA_RECOMENDAR: WifiDataset = {
  ...DATASET_DE_PRUEBA,
  centers: { ...DATASET_DE_PRUEBA.centers, iztapalapa: CENTRO },
  sites: [...EN_FILA, ...DATASET_DE_PRUEBA.sites.filter((s) => s.alcaldia === 'coyoacan')],
};
