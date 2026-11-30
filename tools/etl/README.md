# ETL de puntos Wi-Fi

Convierte el archivo oficial en el JSON estático que usa la aplicación.

## Archivo de entrada

`data/raw/wifi.xlsx` es el archivo oficial, sin cambios. Se versiona para que el ETL
dé el mismo resultado aunque cambie el portal. Para actualizarlo, descárgalo del
conjunto y reemplázalo.

## Fuente y licencia

"Puntos de acceso WiFi en la CDMX", Agencia Digital de Innovación Pública (ADIP),
Portal de Datos Abiertos de la Ciudad de México, actualización del 8 de septiembre
de 2025.

- Conjunto: <https://datos.cdmx.gob.mx/en/dataset/puntos-de-acceso-wifi-en-la-cdmx>
- Licencia: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Comandos

- `npm run etl:profile`: resume filas, vacíos, coordenadas y valores de la hoja.
- `npm run typecheck:tools`: revisa los tipos de `tools/`.
