import { aGeoJson, limitesDe } from './geojson';
import { DATASET_DE_PRUEBA } from './wifi.fixtures';

describe('aGeoJson', () => {
  it('crea un punto por sitio, con longitud antes que latitud', () => {
    const geojson = aGeoJson(DATASET_DE_PRUEBA.sites);

    expect(geojson.type).toBe('FeatureCollection');
    expect(geojson.features.length).toBe(3);
    expect(geojson.features[1]).toEqual({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-99.093, 19.358] },
      properties: {
        id: '19.358000_-99.093000',
        nombre: 'Pilares y Poste C5 · Iztapalapa',
        puntos: 3,
      },
    });
  });
});

describe('limitesDe', () => {
  it('devuelve oeste, sur, este y norte de los sitios', () => {
    expect(limitesDe(DATASET_DE_PRUEBA.sites)).toEqual([-99.16, 19.35, -99.092, 19.358]);
  });

  it('no inventa límites si no hay sitios', () => {
    expect(limitesDe([])).toBeNull();
  });
});
