# DISENO.md — Wi-Fi CDMX

La carpeta `docs/` que se cita aquí es material local y no se versiona.

Fuente de verdad de la interfaz. Léelo antes de tocar cualquier vista. Reemplaza a
`docs/diseno/plan-de-diseno.md`, que queda como historial.

`docs/diseno/referencia/` es la maqueta aprobada: vidrio oscuro sobre una foto de la
ciudad, barra clara, panel a la izquierda y mapa a la derecha. Sirve de referencia
visual, pero tiene tamaños fijos (1440 × 900 y 360 × 800), datos de ejemplo y rutas
`/_blob/`. **Nada de eso se copia**: las cifras, puntuaciones, programas y razones de
la maqueta son ilustrativos, y la etiqueta «Datos de ejemplo» no existe en la app.

La tarea principal es una: **encontrar un punto conveniente cerca de un lugar y
entender por qué se recomienda.**

## 1. Contenido y tono

- Español, de tú, con frases cortas.
- Cada sitio se nombra «Programa · Alcaldía», por ejemplo «Pilares · Iztapalapa». No
  se inventan nombres ni direcciones.
- **Solo se habla de cercanía y densidad.** Los datos no miden velocidad ni
  disponibilidad, así que ningún texto las menciona ni las insinúa.
- Toda distancia lleva rumbo en ocho direcciones (norte, noreste, este, sureste, sur,
  suroeste, oeste, noroeste): «180 m al noreste». Es en línea recta, no una ruta.
  - Por debajo de 1 km se redondea a 10 m («180 m»); desde 1 km, con un decimal
    («1.2 km»).
- Siempre se dice desde dónde se mide: con alcaldía elegida, «Desde el centro de la
  alcaldía»; sin ella y con ubicación, «Desde tu ubicación».
- Cifras y fechas se formatean con `Intl` en `es-MX` (fecha con día numérico, mes
  corto y año). Su salida puede variar según el motor («sep» o «sept») y se acepta
  tal cual: las pruebas no fijan esa cadena.

### Qué es un sitio

El XLSX oficial tiene una fila por **punto de acceso**, con las columnas `id`,
`programa`, `latitud`, `longitud` y `alcaldia`. Un **sitio** agrupa los puntos de
acceso que comparten coordenadas. De ahí salen «N puntos de acceso en el sitio» y la
densidad alrededor. Algunos nombres de alcaldía vienen sin acento («Cuauhtemoc»): el
ETL los normaliza a los 16 nombres oficiales que muestra el selector.

Las cifras del inicio **salen de los archivos que genera el ETL** y no se escriben a
mano: el número de sitios (27,486) se cuenta en `sites.json` y la fecha de los datos
(8 de septiembre de 2025, según el portal) viene de `meta.json`.

### Nombres de programa en la interfaz

Los datos conservan el valor original; solo la interfaz usa un nombre corto.

| Valor en los datos                                                                              | En la interfaz       |
| ----------------------------------------------------------------------------------------------- | -------------------- |
| Clinicas, Centros de Salud y Hospitales                                                         | Salud                |
| Sitios Publicos (Albergues, Bibliotecas, Centros Culturales, Embarcaderos, Museos, Parques,etc) | Sitio público        |
| Transporte (Metrobus, Cablebus, Tren Ligero, Trolebus, etc.)                                    | Transporte           |
| Colonias Periféricas                                                                            | Colonias periféricas |
| Unidades Habitacionales                                                                         | Unidad habitacional  |
| Poste C5, MiCalle, Escuelas, Pilares, Aeropuerto, Utopías                                       | Igual                |

Si un sitio tiene varios programas, se muestran todos unidos con « y »: «Escuelas y
Pilares · Iztapalapa».

## 2. Flujo principal

1. **Elegir el origen:** pulsar «Usar mi ubicación» o escoger una alcaldía, desde
   cuyo centro se mide.
2. **Comparar** la lista ordenada. Cada tarjeta muestra distancia y rumbo,
   puntuación, puntos de acceso, densidad y la razón. El mapa resalta la selección.
3. **Guardar** el favorito desde la tarjeta.

Reglas:

- **Ubicación.** Se pide solo cuando la persona pulsa el botón, nunca al cargar. Sin
  permiso, todo el flujo funciona eligiendo una alcaldía.
- **Elegir alcaldía o ubicación** lleva a Recomendación: el mapa se filtra y aparece
  la lista. Para que ese cambio no sorprenda, el selector tiene una pista visible
  ligada con `aria-describedby`: «Al elegir verás los sitios recomendados.»
- **Usar mi ubicación** quita la alcaldía elegida y recomienda en toda la ciudad desde
  la ubicación. Si la persona navega mientras el navegador responde, no se la mueve.
- **Volver a Mapa** conserva el filtro y muestra solo los puntos.
- **Quitar el filtro.** «Ver toda la ciudad» quita el filtro y lleva a Mapa. Elegir
  «Todas las alcaldías» hace lo mismo sin ubicación; con ubicación, la recomendación
  abarca toda la ciudad desde ella.
- **Dónde vive el filtro.** En un store de `core/`. La alcaldía también va en la URL
  (`?alcaldia=iztapalapa`) para que atrás y recargar la conserven. **La ubicación
  nunca va en la URL ni se guarda.**
- **Rutas,** todas con carga diferida:

  | Ruta                                | Sección       | Título del documento       |
  | ----------------------------------- | ------------- | -------------------------- |
  | `/mapa` (inicio; `/` redirige aquí) | Mapa          | Mapa · Wi-Fi CDMX          |
  | `/recomendacion`                    | Recomendación | Recomendación · Wi-Fi CDMX |
  | `/favoritos`                        | Favoritos     | Favoritos · Wi-Fi CDMX     |

No hay pantalla de detalle, porque la tarjeta ya muestra la información.

## 3. Composición

No se copian los tamaños fijos de la maqueta. La composición es fluida, con un solo
punto de corte en **800 px**.

**Escritorio (desde 800 px)**

- Recuadro de vidrio centrado, de hasta 1152 × 680, con al menos 24 px de margen.
- Columnas `minmax(360px, 2fr) 3fr`, separadas por `--espacio-4`: panel a la
  izquierda, mapa a la derecha.
- La lista se desplaza dentro del panel; búsqueda y paginación quedan fijas.
- Con poca altura, la página se desplaza en lugar de cortar el contenido.

**Móvil (por debajo de 800 px, o con zoom alto)**

- Marco de foto de 8 px, barra con el nombre, contenido y navegación inferior.
- Se diseña a 360 px y **debe funcionar a 320 px sin desplazamiento horizontal**,
  como exige WCAG 1.4.10.

**Mapa único.** El mapa se crea una sola vez en `app.html`. En móvil se oculta o se
muestra con CSS según la vista (mapa o lista), sin destruirlo, y se llama a
`resize()` al mostrarlo.

**Carga diferida.** MapLibre es pesado, así que `app-mapa` va dentro de un bloque
`@defer` en `app.html` y no entra en el paquete inicial.

- **`@placeholder` y `@loading`.** Muestran lo mismo para que no parpadee: el área
  del mapa con fondo `--mapa-fondo` y «Cargando mapa…» (estado de la sección 6).
- **`@error`.** Si el bloque no carga, se muestra `error-mapa`.
- **La lista no espera al mapa.** Funciona desde que llegan los datos.

## 4. Pantallas

| Vista           | Móvil                                                       | Escritorio                                                                    |
| --------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Mapa (inicio)   | Búsqueda abierta, tres datos en una línea y mapa con grupos | Separador «Toda la ciudad», titular, búsqueda y tres datos; mapa a la derecha |
| Mapa con filtro | Resumen de búsqueda y mapa filtrado                         | Separador con la alcaldía, búsqueda y «Ver toda la ciudad»                    |
| Recomendación   | Resumen de búsqueda, «Ver mapa / Ver lista» y paginación    | Búsqueda, separador con origen, «¿Cómo se ordena?», lista paginada y mapa     |
| Favoritos       | Nota, «Ver mapa / Ver lista» y tarjetas de favorito         | Nota y tarjetas de favorito en el panel; mapa a la derecha                    |

```text
Móvil · Mapa (inicio)        Móvil · Recomendación        Escritorio · Recomendación
+----------------------+     +----------------------+     +--------------------------------------------+
|      Wi-Fi CDMX      |     |      Wi-Fi CDMX      |     |  Wi-Fi CDMX     Mapa  Recomendación  Favs  |
| Alcaldía [Todas   v] |     | Iztapalapa [Cambiar] |     | [Alcaldía     v] [Usar mi ubicación] |     |
| [Usar mi ubicación]  |     | Desde el centro …    |     | --( Iztapalapa )------------------  |     |
| N sitios · 16 alc. … |     | [Ver mapa][Ver lista]|     | Desde el centro de la alcaldía      | mapa|
|                      |     | 1. Tarjeta       [*] |     | > ¿Cómo se ordena?                  |     |
|    mapa con grupos   |     | 2. Tarjeta       [*] |     | 1. Tarjeta                      [*] |     |
|                      |     | [<]  Pág. 1 de 4 [>] |     | [<]       Página 1 de 4         [>] |     |
| Mapa  Recom.   Favs  |     | Mapa  Recom.   Favs  |     +-------------------------------------+-----+
+----------------------+     +----------------------+
```

### Mapa (inicio)

- **Escritorio.** Separador «Toda la ciudad», titular «Wi-Fi gratuito, cerca de
  donde estés.», búsqueda y los tres datos. Con un filtro activo, el separador lleva
  la alcaldía y aparece un botón secundario «Ver toda la ciudad».
- **Móvil (propuesta).** Arriba, la búsqueda abierta: selector y «Usar mi
  ubicación», sin «Cerrar» mientras no haya elección. Debajo, los tres datos en una
  línea de `--text-nota`. Luego, el mapa con grupos y la navegación inferior. El
  titular de 42 px no cabe a 360 px, así que queda como `h2` visualmente oculto para
  lectores de pantalla.
- **Puntos y grupos.** Pulsar un grupo acerca el mapa.
- **Punto suelto.** Pulsarlo muestra un rótulo con programa, alcaldía y puntos de
  acceso: «Pilares · Iztapalapa» y «3 puntos de acceso».
  - Se cierra con Esc, con su botón «Cerrar» de 44 px o al pulsar fuera.
  - No es una pantalla de detalle ni lleva acciones.

### Recomendación

- **Escritorio.** Búsqueda; separador con la alcaldía (o «Tu ubicación») y la nota
  de origen; un `<details>` «¿Cómo se ordena?» que explica la puntuación (su texto se
  escribe en la etapa del score); la lista `<ol>` numerada y el paginador.
- **Móvil.** Resumen de búsqueda con «Cambiar», conmutador «Ver mapa / Ver lista»
  (la lista por defecto), contenido y paginador (solo en la lista).
  - En «Ver mapa», pulsar un marcador numerado muestra **la misma tarjeta** sobre el
    mapa, encima de la navegación.
  - Seleccionar una tarjeta en la lista no cambia de vista por sí solo: al pasar a
    «Ver mapa», la selección aparece centrada.
- **Paginación.** 10 resultados por página. El tope de resultados se fija en la
  etapa del score.
- **Correspondencia.** El número de cada tarjeta coincide con su marcador.

**Tarjeta de resultado:**

- Número.
- «Programa · Alcaldía»: botón que selecciona el sitio.
- Estrella de favorito.
- Distancia y rumbo.
- «Puntuación N/100».
- «N puntos de acceso en el sitio».
- «N puntos a menos de 250 m».
- Razón en una frase.
- Marcas «Recomendado» y «Seleccionado». _Propuesta:_ «Recomendado» solo en el
  primer resultado de la página 1, para que la marca signifique algo.

Las razones de la maqueta («Muy cerca y con muchos puntos alrededor.», «El más
cercano, con pocos puntos alrededor.», «Más lejos, con densidad media de puntos.»)
son **plantillas de ejemplo**. Sus umbrales, y el radio de 250 m, se fijan en la
etapa del score.

### Favoritos (propuesta)

- **Reutiliza `app-tarjeta-resultado` en modo `favorito`,** sin puntuación ni
  razón. Muestra:
  - **Número**, ligado a su marcador en el mapa. Casi todos los sitios comparten
    «Programa · Alcaldía» con otro, así que el número es lo que los distingue.
  - «Programa · Alcaldía».
  - **Distancia y rumbo**, solo cuando hay origen (ubicación o alcaldía elegida),
    con la nota de origen arriba de la lista.
  - «N puntos de acceso en el sitio».
  - La estrella rellena; pulsarla quita el favorito. Su nombre accesible incluye el
    número: «Favorito: Pilares · Iztapalapa, número 2».
- Pulsar el nombre selecciona el sitio y centra el mapa en él.
- Arriba de la lista, una nota visible: «Tus favoritos se guardan en este
  navegador.» Usan Auth anónima: si se borran los datos del navegador, se pierden.
- **Móvil:** el mismo conmutador «Ver mapa / Ver lista».
- **Sitio que ya no está en los datos:** la tarjeta dice «Este sitio ya no aparece
  en los datos», no lleva número ni marcador y solo permite quitarlo.

```text
Móvil · Favoritos            Escritorio · Favoritos
+----------------------+     +--------------------------------------------+
|      Wi-Fi CDMX      |     |  Wi-Fi CDMX     Mapa  Recomendación  Favs  |
| Tus favoritos se     |     | Favoritos                           |     |
| guardan en este nav. |     | Tus favoritos se guardan en este    |     |
| [Ver mapa][Ver lista]|     | navegador. Desde tu ubicación       | mapa|
| 1 Pilares · Iztapal. |     | 1 Pilares · Iztapalapa          [★] |     |
| 180 m al noreste [★] |     |   180 m al noreste · 3 puntos acc. |     |
| 2 Pilares · Iztapal. |     | 2 Pilares · Iztapalapa          [★] |     |
| Mapa  Recom.   Favs  |     +-------------------------------------+-----+
+----------------------+
```

## 5. Componentes

**Reglas de reparto (de CLAUDE.md):**

- `shared/ui/` recibe todo por inputs y emite outputs; no usa stores ni
  repositorios.
- Las features no se importan entre sí: lo que comparten Mapa y Recomendación vive
  en `shared/ui/` o en un store de `core/`.

### `shared/ui/`

| Componente              | Entradas                                                                                                                                                                            | Salidas                                              | Lo usan                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------ |
| `appBoton` (directiva)  | `variante: 'principal' \| 'secundario'`, `deshabilitado` (pone `aria-disabled`)                                                                                                     | —                                                    | Todos                                |
| `app-barra-superior`    | — (la sección activa sale de `RouterLink` con `ariaCurrentWhenActive="page"`)                                                                                                       | —                                                    | Shell                                |
| `app-nav-inferior`      | — (igual que la barra)                                                                                                                                                              | —                                                    | Shell, móvil                         |
| `app-selector-alcaldia` | `valor`, `alcaldias`, `deshabilitado`                                                                                                                                               | `cambio`                                             | `app-busqueda`                       |
| `app-busqueda`          | `alcaldia`, `origen`, `abierta`, `cargando`                                                                                                                                         | `alcaldiaCambio`, `usarUbicacion`, `abrir`, `cerrar` | Mapa, Recomendación                  |
| `app-boton-ubicacion`   | `estado`, `disponible`                                                                                                                                                              | `usar`                                               | Mapa, Recomendación                  |
| `app-separador`         | `etiqueta`, `nota?`                                                                                                                                                                 | —                                                    | Mapa, Recomendación                  |
| `app-datos-resumen`     | `sitios`, `alcaldias`, `fecha`                                                                                                                                                      | —                                                    | Mapa                                 |
| `app-tarjeta-resultado` | `sitio`, `modo: 'resultado' \| 'favorito'`, `numero?` (en ambos modos), `distancia?` (con su rumbo, solo si hay origen), `recomendado`, `seleccionado`, `favorito`, `favoritoListo` | `seleccionar`, `alternarFavorito`                    | Recomendación, Favoritos, mapa móvil |
| `app-paginador`         | `pagina`, `total`                                                                                                                                                                   | `cambio`                                             | Recomendación                        |
| `app-conmutador-vista`  | `vista: 'mapa' \| 'lista'`                                                                                                                                                          | `cambio`                                             | Recomendación, Favoritos             |
| `app-estado-panel`      | `tipo` (sección 6), `variante: 'bloque' \| 'aviso'`                                                                                                                                 | `accion`, `cerrar`                                   | Todas                                |
| `app-esqueleto-lista`   | `texto`, `filas`                                                                                                                                                                    | —                                                    | Recomendación, Favoritos             |
| `app-mapa`              | `puntos`, `resultados`, `origen`, `seleccion`, `filtro`                                                                                                                             | `seleccionar`, `error`                               | Shell, dentro de `@defer`            |

- `app-busqueda` incluye el resumen contraído de móvil («Cambiar») y la búsqueda
  abierta («Usar mi ubicación», «Cerrar»).
- `app-mapa` envuelve MapLibre con OpenFreeMap: grupos, puntos, marcadores
  numerados, origen (círculo para la ubicación, rombo para el centro de la
  alcaldía, ambos con rótulo), rótulo del punto suelto, botones de zoom y
  atribución. Sustituye al mapa esquemático de la maqueta y se carga con `@defer`
  (sección 3).

### Shell, `features/` y `core/`

- **Shell (`app.html` / `app.ts`).**
  - Contiene el enlace «Saltar al panel», `app-barra-superior`, el recuadro de
    vidrio (clase global, no componente), el panel con `router-outlet`, `app-mapa` y
    `app-nav-inferior`.
  - `app.ts` lee los stores y pasa los datos al mapa.
- **`features/mapa`, `features/recomendacion` y `features/favoritos`:** una por ruta;
  cada una compone piezas de `shared/ui`.
- **`core/`:** stores de sitios y filtro, de ubicación, de favoritos y de vista
  móvil. La vista móvil va en `core/` porque la leen el shell (mostrar el mapa) y la
  feature (el conmutador).
- **Tipos y formato.** Los tipos de la app no copian `docs/diseno/referencia/index.d.ts`.
  - La distancia se guarda en metros (`number`).
  - El rumbo es una unión literal de las ocho direcciones.
  - El texto «180 m al noreste» lo produce una función pura.

### Estilos

`bundle.css` de la maqueta pesa 12.8 KB y el presupuesto de Angular marca error desde
8 KB por componente. Por eso, tokens, reset, recuadro, anillo de foco, `.sr-only`,
botón y tipografía van en `src/styles.scss`. Cada componente solo lleva lo suyo.

## 6. Estados y textos exactos

`app-estado-panel` muestra icono, título, texto y una acción opcional. Los textos son
exactamente estos.

| Tipo                                        | Dónde                                                                                                      | `role`   | Título                                                         | Texto                                                                                                                     | Acción                                                 | Foco                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| Cargando sitios                             | Panel (lista); en móvil, contenido                                                                         | `status` | «Cargando sitios…»                                             | Esqueleto de 4 tarjetas con `aria-busy="true"`; selector y ubicación deshabilitados                                       | —                                                      | No se mueve                     |
| `vacio`                                     | Lista                                                                                                      | `status` | No hay sitios para mostrar                                     | Prueba con otra alcaldía o consulta toda la ciudad.                                                                       | Ver toda la ciudad                                     | No se mueve                     |
| `denegada`                                  | Bajo la búsqueda (en móvil no se contrae)                                                                  | `alert`  | No tenemos permiso para usar tu ubicación                      | Elige una alcaldía y mediremos las distancias desde su centro. Para usar tu ubicación, activa el permiso en el navegador. | Ninguna: el selector está al lado                      | Se queda en «Usar mi ubicación» |
| `sin-ubicacion` _(nuevo)_                   | Bajo la búsqueda (en móvil no se contrae). Ubicación no disponible, tiempo agotado o navegador sin soporte | `alert`  | No pudimos obtener tu ubicación                                | Elige una alcaldía y mediremos las distancias desde su centro.                                                            | Reintentar, solo si el navegador tiene geolocalización | Se queda en «Usar mi ubicación» |
| `sin-cercanos` _(nuevo)_                    | Lista, con origen en la ubicación y ningún sitio dentro del radio                                          | `status` | No hay sitios cerca de tu ubicación                            | Elige una alcaldía para ver los sitios desde su centro.                                                                   | Ninguna: el selector está en la búsqueda               | No se mueve                     |
| `error-datos`                               | Panel completo; en móvil, contenido                                                                        | `alert`  | No pudimos cargar los datos                                    | Revisa tu conexión y vuelve a intentarlo.                                                                                 | Reintentar                                             | Se queda donde estaba           |
| `error-mapa`                                | Sobre el área del mapa; la lista sigue igual                                                               | `alert`  | No se pudo cargar el mapa                                      | La lista sigue funcionando: puedes revisar resultados y guardar favoritos.                                                | Reintentar mapa (en móvil, además, «Ver lista»)        | No se mueve                     |
| `sin-eleccion` _(nuevo)_                    | Recomendación sin origen elegido                                                                           | `status` | Elige desde dónde buscar                                       | Usa tu ubicación o elige una alcaldía para ver los sitios más cercanos.                                                   | Ninguna: la búsqueda está encima                       | —                               |
| Cargando mapa _(nuevo)_                     | Área del mapa (`@placeholder` y `@loading`)                                                                | `status` | «Cargando mapa…»                                               | Fondo `--mapa-fondo`, sin animación con `prefers-reduced-motion`; la lista ya funciona                                    | —                                                      | No se mueve                     |
| Buscando ubicación _(nuevo)_                | Botón «Usar mi ubicación»                                                                                  | `status` | «Buscando tu ubicación…»                                       | El botón queda deshabilitado mientras el navegador responde                                                               | —                                                      | Se queda en el botón            |
| Cargando favoritos _(nuevo)_                | Favoritos                                                                                                  | `status` | «Cargando favoritos…»                                          | Esqueleto                                                                                                                 | —                                                      | —                               |
| `sin-favoritos` _(nuevo)_                   | Favoritos                                                                                                  | `status` | Aún no tienes favoritos                                        | Toca la estrella de un sitio en Recomendación para guardarlo aquí.                                                        | Ir a recomendación                                     | —                               |
| `error-favoritos` _(nuevo)_                 | Favoritos                                                                                                  | `alert`  | No pudimos cargar tus favoritos                                | Revisa tu conexión y vuelve a intentarlo.                                                                                 | Reintentar                                             | —                               |
| `error-guardar` _(nuevo, variante `aviso`)_ | Encima del paginador (escritorio) o de la navegación (móvil)                                               | `alert`  | No pudimos guardar el favorito / No pudimos quitar el favorito | Revisa tu conexión y vuelve a intentarlo.                                                                                 | Reintentar · Cerrar                                    | Se queda en la estrella         |

Detalles:

- **Error al guardar.** La estrella cambia al pulsarla y, si falla, vuelve a su
  estado anterior y aparece el aviso. El aviso no se cierra solo (WCAG 2.2.1): se va
  con «Cerrar», «Reintentar» o la siguiente acción de favorito.
- **Antes de cargar los favoritos,** la estrella usa `aria-disabled="true"` con el
  título «Cargando favoritos…».
- **Si falla el mapa o Firestore,** ninguna acción de la lista se deshabilita.
- **Móvil en «Ver mapa».** Cargando, `vacio` y `error-datos` se muestran con el mismo
  panel sobre el mapa, igual que en la lista.

**Anuncios** (región `aria-live="polite"`, siempre presente en el panel):

| Momento                  | Texto                                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| Resultados por alcaldía  | «40 sitios en Iztapalapa, ordenados por puntuación. Página 1 de 4.»         |
| Resultados por ubicación | «40 sitios cerca de tu ubicación, ordenados por puntuación. Página 1 de 4.» |
| Cambio de página         | «Página 2 de 4»                                                             |
| Favorito                 | «Guardado en favoritos» / «Quitado de favoritos»                            |

Las cifras de la tabla son de ejemplo; el texto se arma con los valores reales.

## 7. Sistema visual

El juego completo está en `docs/diseno/referencia/tokens.css` y se traslada a
`src/styles.scss` como propiedades personalizadas.

| Grupo      | Tokens                                                                                                                                     | Regla de uso                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Vidrio     | `--vidrio` rgba(16,21,28,.72), `--vidrio-solido` (.94), `--vidrio-borde`, `--velo`, `--velo-inferior`, `--superficie`, `--hueso`           | El vidrio no baja de .72. `--vidrio-borde` es decorativo (2.3:1), nunca borde de control                                      |
| Texto      | `--texto` #FFF, `--texto-secundario` #E3E8EF, `--texto-deshabilitado` #AEB7C4                                                              | Sobre vidrio. El deshabilitado va con borde discontinuo                                                                       |
| Acento     | `--primario` #A9D3FF, `--recomendado` #FFD08A                                                                                              | Solo sobre vidrio. «Recomendado» siempre con texto o icono, con texto `--boton-texto`                                         |
| Controles  | `--borde-control` #C5CDD8, `--borde-control-claro` #5B6675, `--boton-fondo`, `--boton-texto`, `--foco`, `--foco-claro`, `--toque-min` 44px | Sobre claro (mapa, barra, blanco): `--borde-control-claro` y `--foco-claro`                                                   |
| Barra      | `--barra` rgba(255,255,255,.88), `--barra-texto` #1A1F26, `--barra-activo` #0B5CAD                                                         | La sección activa, además, en negrita y subrayada                                                                             |
| Mapa       | `--mapa-fondo` #EDEFEA, `--mapa-grupo` #174A7E, calles, parques y agua                                                                     | Mapa claro, nunca desenfocado                                                                                                 |
| Forma      | `--radio-recuadro` 24, `--radio-tarjeta` 14, `--radio-pildora`, `--espacio-1…6` (4–32 px)                                                  | Espaciado en múltiplos de 4 px                                                                                                |
| Tipografía | `--font-sistema`, `--font-serif`; `--text-titular/titulo/cuerpo/secundario/nota`                                                           | Serif solo en el titular. Mínimo 14 px para contenido; 12 px solo en atribución, navegación inferior y etiqueta del separador |

**Fondo y desenfoque**

- El desenfoque va solo en la capa `::before` del recuadro (24 px; 12 px en móvil) y
  en las barras. **Nunca sobre el mapa.**
- Sin `backdrop-filter`, o con `prefers-reduced-transparency: reduce`, se usa
  `--vidrio-solido`. Es una mejora progresiva.
- Con `prefers-reduced-motion: reduce`: sin transiciones, y el mapa usa `jumpTo` en
  lugar de `flyTo`.

**Foto**

- Es decorativa y va como fondo CSS con `image-set()`:
  - Escritorio: `public/img/cdmx-escritorio.avif`, con respaldo `.webp`.
  - Móvil: `cdmx-movil.webp`.
- Va centrada en `cover`, con el degradado de `--velo` a `--velo-inferior`, y
  `--foto-pendiente` mientras carga.
- Dos torres muestran rótulos de marcas: nada sugiere que respalden la app.

**Iconos:** de línea, de 2 px, siempre junto a texto o con nombre accesible. No hay
logotipo; el nombre se escribe en texto.

**Contraste medido** (con el velo más ligero, 35 %, y una foto blanca detrás):

- `--texto` 10.8:1, `--texto-secundario` 8.8:1 y `--borde-control` 6.8:1.
- Acentos y barra superan 4.5:1.
- `--mapa-grupo` sobre `--mapa-fondo`: 7.8:1.
- El texto deshabilitado queda en 4.2:1; WCAG no lo exige en controles
  deshabilitados.

## 8. Accesibilidad (WCAG 2.2 AA)

| Criterio                                  | Cómo se cumple                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1.1 Contenido no textual                | La foto es fondo CSS decorativo. Los iconos llevan texto o `aria-label`. El mapa es una `region` con el nombre «Mapa de puntos de Wi-Fi gratuito. La lista ofrece las mismas acciones.»                                                                                                                                                                                                                   |
| 1.3.1 Información y relaciones            | Un `h1` (Wi-Fi CDMX) y un `h2` por panel. Resultados en `<ol>`. `<label>` visible en el selector. Las líneas del separador llevan `aria-hidden`                                                                                                                                                                                                                                                           |
| 1.4.1 Uso del color                       | La selección se indica con borde, número relleno y el texto «Seleccionado». El favorito, con estrella vacía o rellena más `aria-pressed`                                                                                                                                                                                                                                                                  |
| 1.4.3 / 1.4.11 Contraste                  | Valores de la sección 7. Marcadores y controles sobre el mapa usan `--borde-control-claro` o contorno oscuro                                                                                                                                                                                                                                                                                              |
| 1.4.4 / 1.4.10 Cambio de tamaño y reflujo | Unidades relativas para el texto. Sin desplazamiento horizontal a 320 px. Con zoom alto se pasa a la composición móvil                                                                                                                                                                                                                                                                                    |
| 1.4.12 Espaciado del texto                | Sin alturas fijas en tarjetas, botones ni estados                                                                                                                                                                                                                                                                                                                                                         |
| 1.4.13 Contenido al pasar el puntero      | El rótulo del punto suelto aparece al pulsar, no al pasar el puntero. Se cierra con Esc, con «Cerrar» o al pulsar fuera, y no desaparece al moverse sobre él. Su información (programa, alcaldía y puntos de acceso) también está en las tarjetas                                                                                                                                                         |
| 2.1.1 Teclado                             | Todo (elegir origen, seleccionar, paginar y guardar) se hace desde la lista sin el mapa. Los controles de zoom son botones                                                                                                                                                                                                                                                                                |
| 2.2.1 Tiempo ajustable                    | Ningún aviso se cierra solo                                                                                                                                                                                                                                                                                                                                                                               |
| 2.4.1 Evitar bloques                      | Enlace «Saltar al panel» como primer elemento enfocable                                                                                                                                                                                                                                                                                                                                                   |
| 2.4.2 Título de página                    | Un título por ruta (sección 2)                                                                                                                                                                                                                                                                                                                                                                            |
| 2.4.3 Orden del foco                      | Una regla por origen del cambio. (1) Con la barra superior o la navegación inferior, el foco va al `h2` del panel (`tabindex="-1"`). (2) Desde la búsqueda (elegir alcaldía o ubicación), el foco queda en el mismo control en la vista nueva: el selector o «Usar mi ubicación» en escritorio, «Cambiar» en móvil, porque la búsqueda se contrae. (3) Al cambiar de página, va al encabezado de la lista |
| 2.4.7 Foco visible                        | Anillo de 3 px: `--foco` sobre vidrio y `--foco-claro` sobre claro                                                                                                                                                                                                                                                                                                                                        |
| 2.4.11 Foco no oculto                     | La navegación inferior, el paginador y el aviso fijos no tapan el elemento enfocado: `scroll-padding` en el contenedor y `scroll-margin` en las tarjetas                                                                                                                                                                                                                                                  |
| 2.5.7 Movimientos de arrastre             | Mover el mapa tiene alternativas: botones de zoom, seleccionar en la lista (centra el mapa) y la lista completa                                                                                                                                                                                                                                                                                           |
| 2.5.8 Tamaño del objetivo                 | Todo control mide al menos 44 × 44 px                                                                                                                                                                                                                                                                                                                                                                     |
| 3.1.1 Idioma                              | `lang="es-MX"` en `index.html`                                                                                                                                                                                                                                                                                                                                                                            |
| 3.2.2 Al recibir entradas                 | Elegir alcaldía cambia de sección, y la pista visible del selector lo avisa antes («Al elegir verás los sitios recomendados.»). Seleccionar una tarjeta no cambia de vista. Riesgo por probar: en algunos navegadores el `<select>` nativo dispara `change` con las flechas estando cerrado; si pasa, el cambio de sección se aplica solo al confirmar                                                    |
| 3.3.1 Identificación de errores           | Cada error dice qué pasó y qué hacer (sección 6)                                                                                                                                                                                                                                                                                                                                                          |
| 4.1.2 Nombre, función y valor             | `aria-current="page"` en la sección activa, `aria-pressed` en el favorito y el conmutador, `aria-expanded` en «Cambiar» y «Cerrar», `aria-disabled` en extremos del paginador. Favorito con nombre «Favorito: Programa · Alcaldía, resultado N» en Recomendación y «Favorito: Programa · Alcaldía, número N» en Favoritos                                                                                 |
| 4.1.3 Mensajes de estado                  | Cargando, vacío y anuncios con `status` o `polite`; errores con `alert`                                                                                                                                                                                                                                                                                                                                   |

## 9. Atribuciones

- **Mapa:** la atribución que entrega el estilo de OpenFreeMap (OpenStreetMap,
  OpenMapTiles y OpenFreeMap), siempre visible.
- **Datos:** el crédito visible es exactamente «Datos: ADIP · CC BY 4.0 ·
  modificados». «CC BY 4.0» enlaza a la licencia
  (`https://creativecommons.org/licenses/by/4.0/deed.es`). Va junto a los datos del
  inicio y en la atribución.
- **Foto:** crédito de Pexels visible en la atribución, sin sugerir respaldo de las
  marcas en las torres.

## 10. Cómo se valida

- **Prueba con una persona** que no conozca la app: encontrar un punto cercano,
  explicar por qué se recomienda y guardarlo. Anota dónde duda. La meta es una
  recomendación en tres interacciones o menos.
- **Teclado y lector de pantalla.** Recorrer el flujo solo con teclado y con un
  lector (VoiceOver), y revisar que los cambios de resultados se anuncien.
- **Teléfono real:** con la ubicación denegada y sin conexión al mapa base.
- **Reflujo:** 320 px de ancho y zoom al 400 % en escritorio, sin desplazamiento
  horizontal.
- **Lighthouse:** accesibilidad de 95 o más; rendimiento móvil de 85 o más.

## 11. Pendientes por confirmar

- **Tope de resultados** de Recomendación y **radio** de `sin-cercanos`: se fijan en
  la etapa del score.
- **Crédito de la foto.** Falta confirmar el autor y la licencia en Pexels.
- **Reintento del mapa.** Falta confirmar al implementar cómo reintenta «Reintentar
  mapa» si lo que falló fue el bloque `@defer` y no el mapa base.
- **Error al guardar sin conexión.** Firestore puede encolar escrituras sin
  conexión en lugar de fallar, así que `error-guardar` aparecerá sobre todo por
  permisos o autenticación. Se confirma al implementar los favoritos.

**Fuera de alcance:** búsqueda por dirección, filtro por programa, rutas a pie y
pantalla de detalle.
