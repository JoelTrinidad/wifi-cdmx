import {
  ALCALDIA_IDS,
  siteId,
  type AlcaldiaId,
  type Coordinates,
  type WifiMeta,
  type WifiSite,
} from './wifi.model';

/** Datos que usa la app, ya validados. */
export interface WifiDataset extends WifiMeta {
  sites: WifiSite[];
}

/** Los archivos de datos no cumplen el contrato. */
export class DatosInvalidosError extends Error {}

/**
 * Valida el contenido de sites.json y meta.json y arma los sitios. Un solo dato fuera
 * del contrato rechaza el archivo completo, para no mostrar un mapa incompleto.
 */
export function parseDataset(sitesFile: unknown, meta: unknown): WifiDataset {
  return { ...leerMeta(meta), sites: leerSitios(sitesFile) };
}

function exigir(condicion: boolean, detalle: string): asserts condicion {
  if (!condicion) throw new DatosInvalidosError(detalle);
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esAlcaldia(valor: unknown): valor is AlcaldiaId {
  return (ALCALDIA_IDS as readonly unknown[]).includes(valor);
}

function esNumeroEntre(valor: unknown, minimo: number, maximo: number): valor is number {
  return typeof valor === 'number' && valor >= minimo && valor <= maximo;
}

function leerCoordenadas(lat: unknown, lng: unknown, donde: string): Coordinates {
  exigir(esNumeroEntre(lat, -90, 90), `${donde}: latitud inválida`);
  exigir(esNumeroEntre(lng, -180, 180), `${donde}: longitud inválida`);
  return { lat, lng };
}

/** Devuelve el elemento del catálogo al que apunta un índice. */
function delCatalogo<T>(catalogo: readonly T[], indice: unknown, donde: string): T {
  const valor = typeof indice === 'number' ? catalogo[indice] : undefined;
  exigir(valor !== undefined, `${donde}: índice fuera del catálogo`);
  return valor;
}

function leerSitios(archivo: unknown): WifiSite[] {
  exigir(esObjeto(archivo), 'sites.json no es un objeto');
  const { ['alcaldias']: alcaldias, ['programs']: programas, ['sites']: filas } = archivo;
  exigir(Array.isArray(alcaldias) && alcaldias.every(esAlcaldia), 'alcaldías inválidas');
  exigir(
    Array.isArray(programas) && programas.every((p): p is string => typeof p === 'string'),
    'programas inválidos',
  );
  exigir(Array.isArray(filas), 'sites.json no trae la lista de sitios');

  return filas.map((fila: unknown, i) => {
    const donde = `sitio ${i}`;
    exigir(Array.isArray(fila) && fila.length === 5, `${donde}: columnas inesperadas`);
    const [lat, lng, alcaldia, indices, puntos] = fila as unknown[];
    const coordenadas = leerCoordenadas(lat, lng, donde);
    exigir(Array.isArray(indices) && indices.length > 0, `${donde}: sin programas`);
    exigir(
      typeof puntos === 'number' && Number.isInteger(puntos) && puntos > 0,
      `${donde}: puntos de acceso inválidos`,
    );

    return {
      id: siteId(coordenadas),
      ...coordenadas,
      alcaldia: delCatalogo(alcaldias, alcaldia, donde),
      programs: indices.map((indice: unknown) => delCatalogo(programas, indice, donde)),
      accessPoints: puntos,
    };
  });
}

function leerMeta(meta: unknown): WifiMeta {
  exigir(esObjeto(meta), 'meta.json no es un objeto');
  const { ['datasetDate']: fecha, ['centers']: centros } = meta;
  exigir(
    typeof fecha === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
      !Number.isNaN(Date.parse(fecha)),
    'fecha de los datos inválida',
  );
  exigir(esObjeto(centros), 'faltan los centros');

  const entradas = ALCALDIA_IDS.map((id) => {
    const centro = centros[id];
    exigir(esObjeto(centro), `falta el centro de ${id}`);
    return [id, leerCoordenadas(centro['lat'], centro['lng'], `centro de ${id}`)] as const;
  });

  return {
    datasetDate: fecha,
    centers: Object.fromEntries(entradas) as WifiMeta['centers'],
  };
}
