import { ALCALDIA_NAMES, type WifiSite } from './wifi.model';

// Solo cambia cómo se muestran: los datos conservan el valor original.
const NOMBRES_CORTOS: Readonly<Record<string, string>> = {
  'Clinicas, Centros de Salud y Hospitales': 'Salud',
  'Sitios Publicos (Albergues, Bibliotecas, Centros Culturales, Embarcaderos, Museos, Parques,etc)':
    'Sitio público',
  'Transporte (Metrobus, Cablebus, Tren Ligero, Trolebus, etc.)': 'Transporte',
  'Colonias Periféricas': 'Colonias periféricas',
  'Unidades Habitacionales': 'Unidad habitacional',
};

/** Nombre con que la interfaz presenta un sitio: «Programa · Alcaldía». */
export function nombreSitio({ programs, alcaldia }: Pick<WifiSite, 'programs' | 'alcaldia'>) {
  const programas = programs.map((programa) => NOMBRES_CORTOS[programa] ?? programa);
  return `${programas.join(' y ')} · ${ALCALDIA_NAMES[alcaldia]}`;
}
