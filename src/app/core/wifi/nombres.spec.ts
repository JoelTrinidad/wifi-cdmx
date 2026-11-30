import { nombreSitio } from './nombres';

describe('nombreSitio', () => {
  it('une programa y alcaldía', () => {
    expect(nombreSitio({ programs: ['Pilares'], alcaldia: 'iztapalapa' })).toBe(
      'Pilares · Iztapalapa',
    );
  });

  it.each([
    ['Clinicas, Centros de Salud y Hospitales', 'Salud'],
    [
      'Sitios Publicos (Albergues, Bibliotecas, Centros Culturales, Embarcaderos, Museos, Parques,etc)',
      'Sitio público',
    ],
    ['Transporte (Metrobus, Cablebus, Tren Ligero, Trolebus, etc.)', 'Transporte'],
    ['Colonias Periféricas', 'Colonias periféricas'],
    ['Unidades Habitacionales', 'Unidad habitacional'],
  ])('acorta «%s» como «%s»', (programa, corto) => {
    expect(nombreSitio({ programs: [programa], alcaldia: 'tlahuac' })).toBe(`${corto} · Tláhuac`);
  });

  it('une con «y» los programas de un sitio', () => {
    expect(nombreSitio({ programs: ['Escuelas', 'Pilares'], alcaldia: 'iztapalapa' })).toBe(
      'Escuelas y Pilares · Iztapalapa',
    );
  });
});
