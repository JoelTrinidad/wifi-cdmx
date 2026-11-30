import type { WifiSite } from '../wifi/wifi.model';
import { MAXIMO_RESULTADOS, recomendar } from './score';

const ORIGEN = { lat: 19.4, lng: -99.1 };

/** Sitio a `metros` al norte del origen. */
function sitio(id: string, metros: number, accessPoints = 1): WifiSite {
  return {
    id,
    lat: ORIGEN.lat + metros / 111_195,
    lng: ORIGEN.lng,
    alcaldia: 'iztapalapa',
    programs: ['Pilares'],
    accessPoints,
  };
}

describe('recomendar', () => {
  it('descarta los sitios a 1 km o más del origen', () => {
    const sitios = [sitio('cerca', 900), sitio('lejos', 1100)];

    const resultado = recomendar(ORIGEN, sitios, sitios);

    expect(resultado.map((r) => r.sitio.id)).toEqual(['cerca']);
  });

  it('combina 60 % de cercanía y 40 % de densidad', () => {
    const denso = sitio('denso', 500, 9);
    const solo = sitio('solo', 0, 1);

    const resultado = recomendar(ORIGEN, [denso, solo], [denso, solo]);

    // denso: 60 × 0.5 + 40 × 1; solo: 60 × 1 + 40 × ln(2) / ln(10).
    expect(resultado.map((r) => [r.sitio.id, r.puntuacion])).toEqual([
      ['solo', 72],
      ['denso', 70],
    ]);
  });

  it('cuenta los puntos a menos de 250 m, incluidos los de sitios que no son candidatos', () => {
    const candidato = sitio('a', 100, 2);
    const vecino = sitio('b', 300, 5);
    const distante = sitio('c', 400, 7);

    const [primero] = recomendar(ORIGEN, [candidato], [candidato, vecino, distante]);

    expect(primero?.puntosCercanos).toBe(7);
  });

  it('informa la distancia y el rumbo desde el origen', () => {
    const [primero] = recomendar(ORIGEN, [sitio('a', 200)], []);

    expect(primero?.distanciaM).toBeCloseTo(200, 0);
    expect(primero?.rumbo).toBe('n');
  });

  it.each([
    [100, 25, 'Muy cerca, con muchos puntos alrededor.'],
    [400, 12, 'Cerca, con una densidad media de puntos.'],
    [800, 3, 'Más lejos, con pocos puntos alrededor.'],
  ])('a %d m con %d puntos explica «%s»', (metros, puntos, razon) => {
    const candidato = sitio('a', metros, puntos);

    const [primero] = recomendar(ORIGEN, [candidato], [candidato]);

    expect(primero?.razon).toBe(razon);
  });

  it('desempata por distancia y después por identificador', () => {
    const empatados = [sitio('b', 100), sitio('a', 100)];
    // A 100 y 101 m ambos redondean a 54 puntos; gana el más cercano aunque su id sea mayor.
    const casiEmpatados = [sitio('a', 101), sitio('b', 100)];

    expect(recomendar(ORIGEN, empatados, []).map((r) => r.sitio.id)).toEqual(['a', 'b']);
    expect(recomendar(ORIGEN, casiEmpatados, []).map((r) => r.sitio.id)).toEqual(['b', 'a']);
  });

  it(`devuelve como máximo ${MAXIMO_RESULTADOS} resultados`, () => {
    const sitios = Array.from({ length: 50 }, (_, i) => sitio(`s${i}`, i * 10));

    expect(recomendar(ORIGEN, sitios, sitios).length).toBe(MAXIMO_RESULTADOS);
  });

  it('sin candidatos devuelve una lista vacía', () => {
    expect(recomendar(ORIGEN, [], [])).toEqual([]);
  });
});
