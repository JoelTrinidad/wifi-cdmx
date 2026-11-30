# Reporte del ETL

- Filas leídas: 35350
- Puntos de acceso válidos: 34981
- Sitios generados: 27486
- Filas descartadas: 4
- Filas excluidas: 365
- Sitios por revisar: 8

## Descartadas: datos que no se pueden usar

| Fila | Motivo |
| --- | --- |
| 6145_PROSOC_AP_01 | fuera-de-la-ciudad |
| 6145_PROSOC_AP_02 | fuera-de-la-ciudad |
| 802273_P_AP_01 | coordenada-sin-decimales |
| 802273_P_AP_02 | coordenada-sin-decimales |

## Excluidas: datos válidos que no ubican un lugar

| Motivo | Filas |
| --- | --- |
| coordenada-compartida | 365 |

## Por revisar: se conservan

La alcaldía del sitio no aparece entre sus vecinos más cercanos.

| Sitio | Alcaldía en el archivo | Alcaldía de los vecinos |
| --- | --- | --- |
| 19.253486_-99.244716 | magdalena-contreras | tlalpan |
| 19.282255_-99.140997 | xochimilco | tlalpan |
| 19.285980_-99.075240 | xochimilco | iztapalapa |
| 19.291500_-99.077124 | xochimilco | iztapalapa |
| 19.299498_-99.083183 | xochimilco | iztapalapa |
| 19.318595_-99.230458 | venustiano-carranza | magdalena-contreras |
| 19.335610_-99.197127 | coyoacan | alvaro-obregon |
| 19.356277_-99.263122 | cuajimalpa | alvaro-obregon |
