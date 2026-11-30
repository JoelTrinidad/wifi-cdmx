import { distanciaM, rumboDe, textoDistancia } from './distancia';

const CENTRO = { lat: 19.4, lng: -99.1 };

describe('distanciaM', () => {
  it('es cero entre un punto y él mismo', () => {
    expect(distanciaM(CENTRO, CENTRO)).toBe(0);
  });

  it('mide en línea recta: una milésima de latitud son unos 111 m', () => {
    expect(distanciaM(CENTRO, { lat: 19.401, lng: -99.1 })).toBeCloseTo(111.2, 0);
  });

  it('acorta la longitud según la latitud', () => {
    expect(distanciaM(CENTRO, { lat: 19.4, lng: -99.099 })).toBeCloseTo(104.9, 0);
  });
});

describe('rumboDe', () => {
  it.each([
    ['n', 0.001, 0],
    ['ne', 0.001, 0.001],
    ['e', 0, 0.001],
    ['se', -0.001, 0.001],
    ['s', -0.001, 0],
    ['so', -0.001, -0.001],
    ['o', 0, -0.001],
    ['no', 0.001, -0.001],
  ] as const)('reconoce el rumbo %s', (rumbo, dLat, dLng) => {
    const destino = { lat: CENTRO.lat + dLat, lng: CENTRO.lng + dLng };

    expect(rumboDe(CENTRO, destino)).toBe(rumbo);
  });
});

describe('textoDistancia', () => {
  it.each([
    [183, 'ne', '180 m al noreste'],
    [3, 'n', '10 m al norte'],
    [994, 'o', '990 m al oeste'],
    [996, 's', '1.0 km al sur'],
    [1240, 'so', '1.2 km al suroeste'],
  ] as const)('%d m hacia %s se lee «%s»', (metros, rumbo, texto) => {
    expect(textoDistancia(metros, rumbo)).toBe(texto);
  });
});
