import { CITY_BOUNDS } from './city-bounds.ts';
import { readTable } from './read-xlsx.ts';

const [header = [], ...rows] = await readTable(process.argv[2]);
const columns = header.map((cell) => String(cell));

function countBy(values: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}

const emptyByColumn = Object.fromEntries(
  columns.map((name, index) => [name, rows.filter((row) => row[index] === null).length]),
);

const latIndex = columns.indexOf('latitud');
const lngIndex = columns.indexOf('longitud');
let textCoordinates = 0;
let outOfBounds = 0;

for (const row of rows) {
  const lat = row[latIndex];
  const lng = row[lngIndex];
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    textCoordinates++;
  } else if (
    lat < CITY_BOUNDS.minLat ||
    lat > CITY_BOUNDS.maxLat ||
    lng < CITY_BOUNDS.minLng ||
    lng > CITY_BOUNDS.maxLng
  ) {
    outOfBounds++;
  }
}

const valuesOf = (name: string) => rows.map((row) => String(row[columns.indexOf(name)]));

console.log('Columnas:', columns.join(', '));
console.log('Filas:', rows.length);
console.log('Celdas vacías por columna:', emptyByColumn);
console.log('Filas con coordenadas como texto:', textCoordinates);
console.log('Filas con coordenadas fuera de la ciudad:', outOfBounds);
console.log('Variantes de alcaldía:', countBy(valuesOf('alcaldia')));
console.log('Programas:', countBy(valuesOf('programa')));
