/** Valor de una celda tal como lo entrega read-excel-file; una celda vacía llega como `null`. */
export type RawCell = string | number | boolean | Date | null;

/** Fila del XLSX tal como llega, sin validar. */
export interface RawRow {
  id: RawCell;
  programa: RawCell;
  latitud: RawCell;
  longitud: RawCell;
  alcaldia: RawCell;
}
