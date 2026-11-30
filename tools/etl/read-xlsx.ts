import { readSheet, type SheetData } from 'read-excel-file/node';

export const SOURCE_PATH = 'data/raw/wifi.xlsx';
export const SHEET_NAME = 'CDMX';

/** Lee la hoja completa, incluida la fila de encabezados, sin validar su contenido. */
export function readTable(path: string = SOURCE_PATH): Promise<SheetData> {
  return readSheet(path, SHEET_NAME);
}
