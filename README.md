# Wi-Fi CDMX

Mapa de los puntos de Wi-Fi gratuito de la Ciudad de México, con filtro por alcaldía,
una recomendación por cercanía y densidad que explica por qué se recomienda cada sitio,
y favoritos guardados en Firestore.

**App publicada:** <https://wifi-cdmx-a50b8.web.app>

## Reto y alcance

Reto técnico, mini-proyecto «Mapa Wi-Fi CDMX + recomendación». La tarea principal de
la app es una: **encontrar un punto conveniente cerca de un lugar y entender por qué se
recomienda.**

- **Toque elegido:** un score simple por proximidad, con explicación legible. El
  clustering del mapa y la lista ordenada lo apoyan.
- **Persistencia:** favoritos en Firestore, con autenticación anónima de Firebase.

Lo que hace la app:

- **Mapa:** puntos y grupos de toda la ciudad, filtrables por alcaldía.
- **Recomendación:** lista ordenada por una puntuación simple de cercanía y densidad,
  medida desde tu ubicación o desde el centro de una alcaldía, con una razón legible.
- **Favoritos:** se guardan en este navegador mediante la sesión anónima.

**Supuestos:**

- Las distancias son en línea recta, no rutas.
- Un sitio agrupa los puntos de acceso que comparten la misma coordenada.
- La recomendación usa solo cercanía y densidad. Los datos no miden velocidad ni
  disponibilidad.
- La ubicación es opcional y se pide solo al pulsar «Usar mi ubicación». Con una
  alcaldía elegida, las distancias se miden desde su centro.

**Cómo se puntúa:** desde tu ubicación o el centro de la alcaldía se consideran los
sitios a menos de 1 km. Cada uno recibe `100 × (0.6 × cercanía + 0.4 × densidad)`:

- **Cercanía:** `1 − distancia / 1 km`.
- **Densidad:** `ln(1 + puntos a 250 m) / ln(1 + máximo entre los candidatos)`.

Se conservan los 40 mejores. La razón de cada sitio combina su distancia («Muy cerca»
hasta 250 m, «Cerca» hasta 600 m, «Más lejos») y los puntos a su alrededor (muchos desde
20, densidad media desde 10). Los pesos y umbrales son una decisión propia, ajustable en
[`score.ts`](src/app/core/recomendacion/score.ts).

La interfaz sigue [DISENO.md](DISENO.md); las reglas de trabajo, [CLAUDE.md](CLAUDE.md).

**Datos:** [Puntos de acceso WiFi en la CDMX](https://datos.cdmx.gob.mx/en/dataset/puntos-de-acceso-wifi-en-la-cdmx),
de la Agencia Digital de Innovación Pública (ADIP), actualizado el 8 de septiembre
de 2025. Datos: ADIP · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ·
modificados.

## Instalación, ejecución y despliegue

Requiere Node 26 y npm. Si usas nvm, `nvm install` toma la versión del proyecto.

```bash
npm ci                # instala dependencias
npm start             # servidor de desarrollo en http://localhost:4200
npm test              # pruebas de la app con Vitest
npm run lint          # ESLint con angular-eslint, incluidas reglas de accesibilidad en plantillas
npm run format:check  # formato con Prettier
npm run build         # compilación de producción en dist/wifi-cdmx/browser
```

**Firebase:** [`firebase-config.json`](src/app/core/firebase/firebase-config.json) es la
configuración web del proyecto, así que la app funciona sin pasos extra. Para usar otro
proyecto: activar el acceso anónimo en Authentication, crear la base de Firestore,
registrar una app web, publicar las reglas y regenerar el archivo (si ya existe, el
comando pregunta antes de reemplazarlo):

```bash
npx firebase apps:sdkconfig WEB --project <id> \
  --out src/app/core/firebase/firebase-config.json
```

**Datos:** `public/data/` está versionado, así que la app no necesita correr el ETL.
Para regenerarlo desde `data/raw/wifi.xlsx`:

```bash
npm run etl             # genera public/data/ y tools/etl/report.md
npm run etl:profile     # resume filas, vacíos, coordenadas y valores de la hoja
npm run test:tools      # pruebas del ETL
npm run typecheck:tools # tipos de tools/
```

**Reglas de Firestore:** se prueban contra el emulador local, que requiere Java 21 y
descarga su binario la primera vez. No usa el proyecto real ni pide iniciar sesión.

```bash
npm run test:rules
```

**Integración continua:** [GitHub Actions](.github/workflows/ci.yml) corre `npm ci`,
lint, formato, pruebas y build de la app, tipos y pruebas de `tools/` y, en un trabajo
aparte, las pruebas de las reglas, en cada pull request a `main` y en cada push a `main`,
con la versión de Node de `.nvmrc`.

**Despliegue en Firebase Hosting** (proyecto `wifi-cdmx-a50b8`):

```bash
npx firebase login                     # una sola vez
npm run build
npx firebase deploy --only firestore:rules,hosting
```

Para probar la configuración de Hosting en local, sin desplegar:
`npx firebase emulators:start --only hosting`.

`firebase.json` sirve `dist/wifi-cdmx/browser` como SPA: cualquier ruta sin archivo
devuelve `index.html`, así que recargar en `/recomendacion` funciona. La caché queda así:

| Recurso                                       | Cache-Control                         |
| --------------------------------------------- | ------------------------------------- |
| `index.html` y rutas de la app                | `no-cache`                            |
| JS y CSS con hash en el nombre                | `public, max-age=31536000, immutable` |
| `/img/**`                                     | `public, max-age=604800`              |
| Archivos sin hash (por ejemplo `favicon.ico`) | Valor por defecto de Hosting          |

## Arquitectura y dependencias

La base es Angular 22 con componentes standalone, sin zone.js y con signals, en
TypeScript estricto. No hay backend propio: la app es estática y solo escribe en
Firestore.

```mermaid
flowchart LR
  xlsx["data/raw/wifi.xlsx"] -->|tools/etl| json["public/data/*.json"]
  json --> wifi["WifiRepository"]
  firestore[("Firestore")] <--> favoritos["FavoritosRepository"]
  wifi --> stores["Stores con signals (core/)"]
  favoritos <--> stores
  navegador["Geolocalización"] --> stores
  stores --> vistas["features/: una por ruta"]
  stores --> shell["Shell"]
  vistas --> ui["shared/ui/"]
  shell --> mapa["app-mapa: MapLibre y OpenFreeMap"]
```

```text
src/
├── app/
│   ├── app.ts, app.html     # Shell: salto al panel, barra, panel con router-outlet,
│   │                        # área del mapa y navegación inferior
│   ├── app.routes.ts        # Rutas con carga diferida
│   ├── core/                # Datos y estado: wifi/, filtro/, ubicacion/, recomendacion/,
│   │                        # vista/, favoritos/ y firebase/
│   ├── features/            # Una carpeta por ruta: mapa, recomendacion, favoritos
│   └── shared/ui/           # Presentación: barra, navegación, estados, resumen y mapa
├── styles.scss              # Tokens, reset, vidrio, foco, botón y tipografía
└── styles/_medios.scss      # Punto de corte compartido por todos los estilos
tools/etl/                   # ETL en Node: del XLSX oficial al JSON estático
data/raw/wifi.xlsx           # Archivo oficial, sin cambios
public/data/                 # Salida del ETL: sites.json y meta.json
```

- **Separación entre features:** una feature no importa a otra.
- **`shared/ui/`:** recibe datos por inputs y no depende de servicios de datos.
- **`tools/etl/`:** de la app solo importa archivos `*.model.ts`, que son TypeScript sin
  Angular ni Firebase. Así el contrato de datos es uno solo y el ETL no depende del
  framework.
- **Estilos:** los comunes son globales. Así cada componente solo lleva lo suyo y queda
  dentro del presupuesto de estilos por componente.

Dependencias principales:

| Dependencia                                | Para qué                                                |
| ------------------------------------------ | ------------------------------------------------------- |
| Vitest y jsdom                             | Pruebas unitarias con el builder de Angular             |
| ESLint, angular-eslint y typescript-eslint | Lint de TypeScript y plantillas, incluida accesibilidad |
| Prettier                                   | Formato                                                 |
| firebase-tools                             | Despliegue y emulador de Firestore                      |
| read-excel-file                            | Lectura del XLSX oficial en el ETL                      |
| maplibre-gl                                | Mapa vectorial con agrupación de puntos                 |
| @types/node                                | Tipos de Node para `tools/`                             |
| firebase                                   | Sesión anónima y Firestore                              |
| @firebase/rules-unit-testing               | Pruebas de las reglas de Firestore                      |

## Modelo de datos

Los puntos Wi-Fi no se guardan en Firestore ni se consultan al portal: la app lee dos
JSON estáticos que el ETL genera desde el XLSX oficial. El contrato está en
[`wifi.model.ts`](src/app/core/wifi/wifi.model.ts).

- **Sitio:** un lugar en el mapa. Agrupa los puntos de acceso que comparten coordenada a
  6 decimales (unos 11 cm) y guarda su alcaldía, sus programas y cuántos puntos tiene.
- **Id del sitio:** sale de la coordenada, por ejemplo `19.253486_-99.244716`. Regenerar
  los datos no cambia el id de un sitio que conserva su coordenada.
- **Alcaldía:** uno de 16 identificadores sin acentos, como `alvaro-obregon`, con su
  nombre visible aparte.

Archivos:

- **`public/data/sites.json`** (829 kB, 188 kB con gzip): catálogos de alcaldías y
  programas, y un arreglo por sitio, `[lat, lng, alcaldía, programas, puntos de acceso]`.
  Alcaldía y programas son índices a los catálogos, para no repetir nombres miles de
  veces.
- **`public/data/meta.json`** (1 kB): fecha del conjunto y centro de cada alcaldía,
  calculado como la mediana de sus sitios para que uno lejano no lo desplace.

**Limpieza:** de 35,350 filas quedan 34,981 puntos válidos en 27,486 sitios.

- **Descartadas (4):** 2 con la longitud sin decimales y 2 fuera de la ciudad.
- **Excluidas (365):** registros de transporte apilados en una sola coordenada que no
  ubica un lugar real.
- **Normalizadas:** 7 coordenadas que llegan como texto y las variantes de escritura de
  las alcaldías.
- **Por revisar (8):** sitios cuya alcaldía no aparece entre sus 15 vecinos más
  cercanos. Se conservan.

El detalle de cada corrida está en [`tools/etl/report.md`](tools/etl/report.md); las
reglas y la fuente, en [`tools/etl/README.md`](tools/etl/README.md). `public/data/` es
una versión modificada del conjunto de la ADIP, bajo la misma licencia CC BY 4.0.

**Favorito:** un documento en `users/{uid}/favorites/{siteId}`, donde `uid` es el de la
sesión anónima. El contrato está en
[`favorito.model.ts`](src/app/core/favoritos/favorito.model.ts).

| Campo       | Tipo      | Contenido                              |
| ----------- | --------- | -------------------------------------- |
| `siteId`    | string    | Id del sitio; igual al del documento   |
| `alcaldia`  | string    | Identificador de la alcaldía           |
| `lat`       | number    | Latitud                                |
| `lng`       | number    | Longitud                               |
| `createdAt` | timestamp | Fecha puesta por el servidor al enviar |

El resto de los datos del sitio sale de `sites.json`. La alcaldía y la coordenada
permiten reconocer un favorito cuyo sitio ya no esté en los datos.

**Consultas e índices:** la app lee completa la subcolección de la sesión y la ordena en
memoria, así que no necesita índices compuestos. Las reglas se resumen en
[Seguridad y validaciones](#seguridad-y-validaciones).

## Estado y navegación

| Ruta             | Vista         | Título del documento       |
| ---------------- | ------------- | -------------------------- |
| `/mapa`          | Mapa (inicio) | Mapa · Wi-Fi CDMX          |
| `/recomendacion` | Recomendación | Recomendación · Wi-Fi CDMX |
| `/favoritos`     | Favoritos     | Favoritos · Wi-Fi CDMX     |

- **Redirecciones:** `/` y cualquier ruta desconocida llevan a `/mapa`.
- **Carga diferida:** cada vista se carga con `loadComponent` en su propio fragmento.
- **Foco:** al cambiar de sección desde la barra o la navegación inferior, el foco va al
  `h2` de la vista nueva. La carga inicial y las navegaciones por código no lo mueven.

**Datos y estado:** los componentes solo conocen los stores.

- **`WifiRepository`** lee `sites.json` y `meta.json` y los valida en tiempo de ejecución
  antes de entregarlos.
- **`WifiStore`** los carga una sola vez con la Resource API y expone con signals el
  estado (cargando, error, vacío o listo), los sitios y los conteos por alcaldía. Permite
  reintentar si la carga falla.
- **`FiltroStore`:** la alcaldía elegida vive en la URL (`?alcaldia=iztapalapa`), así que
  atrás, recargar y compartir el enlace la conservan, y se mantiene al cambiar de sección.
  El mapa recibe solo los sitios filtrados y se encuadra en ellos. Elegir una alcaldía
  lleva a Recomendación; quitarla, a Mapa, salvo que «Todas las alcaldías» se elija con
  ubicación: entonces se recomienda desde ella en toda la ciudad.
- **`UbicacionStore`:** pide la ubicación al navegador solo cuando la persona lo decide y
  la guarda en memoria. Distingue buscando, permiso denegado y no disponible, y valida la
  coordenada recibida. Elegir una alcaldía abandona una petición en curso.
- **`RecomendacionStore`:** decide el origen (el centro de la alcaldía elegida o, sin
  ella, la ubicación), calcula la lista con funciones puras
  ([`score.ts`](src/app/core/recomendacion/score.ts)) y guarda la página y el sitio
  seleccionado, que se reinician al cambiar de origen.
- **`FavoritosRepository`:** abre la sesión anónima la primera vez que se necesita,
  valida cada documento y descarta los que no cumplen el contrato.
- **`FavoritosStore`:** carga los favoritos cuando una vista los pide. Un cambio se ve de
  inmediato; si la escritura falla, se revierte y queda disponible para reintentar. Las
  escrituras de un mismo sitio van en orden.
- **`ListaFavoritosStore`:** cruza cada favorito con los datos del mapa, lo numera,
  calcula su distancia si hay un origen y guarda el seleccionado. Un favorito
  cuyo sitio ya no está en los datos no lleva número ni marcador.
- **`VistaStore`:** la sección activa y, en móvil, si se ve el mapa o la lista. Ocultar el
  mapa es solo CSS: no se destruye.
- **Estados en pantalla:** esqueleto mientras carga; mensaje de error con «Reintentar»
  (`role="alert"`) y mensaje de lista vacía (`role="status"`). Al reintentar se vuelve a
  mostrar la carga. Si un favorito no se puede guardar o quitar, un aviso al pie de la
  lista permite reintentar o cerrar.

**Mapa:** [`app-mapa`](src/app/shared/ui/mapa/mapa.ts) se crea una sola vez en el shell,
recibe por inputs los puntos, el encuadre, los marcadores, el origen y la selección, y
avisa qué marcador se pulsó.

- La librería queda detrás de la interfaz `MapaActivo`; las pruebas usan un motor falso y
  solo [el adaptador](src/app/shared/ui/mapa/maplibre.ts) conoce MapLibre.
- Los puntos entran como una fuente GeoJSON con agrupación nativa. Pulsar un grupo acerca
  el mapa; pulsar un punto muestra programa, alcaldía y puntos de acceso.
- El mapa base es de [OpenFreeMap](https://openfreemap.org), con datos de OpenStreetMap.
  La atribución queda visible sobre el mapa.
- En Recomendación, los puntos se cambian por marcadores numerados que corresponden a las
  tarjetas de la página, con el origen: un rombo en el centro de la alcaldía o un círculo
  en tu ubicación. Elegir en la lista centra el mapa; elegir en el mapa resalta la
  tarjeta.
- En Favoritos se señalan igual los sitios guardados. Sin favoritos se muestran los
  puntos de la ciudad.

## Decisiones técnicas

1. **JSON estático en lugar de consultar el portal o Firestore:** los datos cambian poco,
   la app carga sin cuotas de lectura y el ETL valida antes de publicar.
2. **MapLibre con agrupación nativa:** dibuja 27,486 sitios en el lienzo sin crear un
   elemento del DOM por punto.
3. **Mapa cargado con `@defer`:** la librería, su hoja de estilos y su worker quedan fuera
   del paquete inicial.
4. **Adaptador para el mapa:** permite probar el comportamiento sin WebGL y cambiar de
   librería tocando un archivo.
5. **Firestore Lite con sesión anónima:** guardar favoritos no pide registro. La versión
   «lite» pesa menos y no encola escrituras sin conexión: fallan y la app puede avisar.

## Escalabilidad y mantenimiento

- **Separación de capas:** una vista nueva es una carpeta en `features/` y una ruta; la
  lógica compartida va en `core/` y la presentación en `shared/ui/`.
- **Más datos:** hoy los sitios se descargan una vez (menos de 200 kB con gzip) y se
  filtran en memoria. Si crecieran varias veces, el siguiente paso sería partir el
  archivo por alcaldía o servir teselas vectoriales, y calcular la densidad en el ETL.
- **Cambiar de proveedor:** la base está detrás de `AlmacenFavoritos`, el mapa detrás de
  `MapaActivo` y la geolocalización se inyecta. Cambiar uno es escribir otro adaptador;
  en la base, además, sus reglas.
- **Ajustar la puntuación:** los pesos y umbrales viven en funciones puras con pruebas
  ([`score.ts`](src/app/core/recomendacion/score.ts)). Si cambian, también hay que
  actualizar el texto «¿Cómo se ordena?» y este README.
- **Actualizar los datos:** reemplazar `wifi.xlsx`, correr `npm run etl`, revisar el
  reporte y desplegar. El id sale de la coordenada, así que un favorito se conserva
  mientras la suya no cambie.
- **Mantenimiento:** la CI revisa lint, formato, pruebas, build y reglas en cada pull
  request, y `.nvmrc` fija la versión de Node.

## Seguridad y validaciones

- **Datos externos:** `sites.json`, `meta.json` y los documentos de Firestore se validan
  en tiempo de ejecución antes de usarse.
- **Reglas de Firestore** ([`firestore.rules`](firestore.rules)): cada sesión solo lee,
  guarda y quita los documentos de `users/{uid}/favorites` con su propio `uid`. Al
  guardar se exigen exactamente los campos `siteId`, `alcaldia`, `lat`, `lng` y
  `createdAt`: id igual al del documento, alcaldía conocida, coordenadas en rango y fecha
  puesta por el servidor. Todo lo demás queda denegado.
- **Ubicación:** solo se pide al pulsar el botón. Vive en memoria: no va en la URL, no
  se guarda en el navegador ni se envía a Firestore. Al centrar el mapa, el proveedor del
  mapa base recibe las peticiones de la zona que se ve.
- **Credenciales:** la configuración web de Firebase identifica al proyecto y llega al
  navegador de cualquiera; no da permisos. El acceso lo limitan las reglas. El repo no
  contiene credenciales de servidor, y `.gitignore` excluye `.env` y las cuentas de
  servicio.
- **Entradas:** la alcaldía de la URL se compara con el catálogo, la coordenada del
  navegador se valida y los rótulos del mapa se escriben como texto, nunca como HTML.
- **Dependencias:** al 30 de noviembre de 2026, `npm audit --omit=dev` reporta avisos
  altos por `@grpc/grpc-js`, que usa la versión para Node de Firestore incluida en
  `firebase`. No forma parte de lo que se compila para el navegador, y la corrección que
  propone npm es volver a una versión mayor anterior, así que no se aplicó.

## Rendimiento

- El paquete inicial no incluye MapLibre; se descarga cuando el navegador queda libre.
- La lista de datos y el panel no esperan al mapa.
- El SDK de Firebase va en un fragmento aparte (unos 53 kB comprimidos) que se descarga,
  junto con la sesión, al abrir Recomendación o Favoritos.
- El agrupado ocurre en el worker de MapLibre, fuera del hilo de la interfaz.
- Filtrar solo reemplaza los datos de la fuente; el mapa no se vuelve a crear.
- La densidad se calcula solo para los candidatos y descarta por recuadro antes de medir
  distancias. La lista se pagina de 10 en 10.
- Con los datos completos, ordenar los resultados tomó menos de 100 ms en el peor caso
  probado (en Node, en una computadora; no se midió en un teléfono).
- La compilación de producción carga al inicio unos 80 kB comprimidos. MapLibre suma
  unos 254 kB que llegan después.
- Los dos JSON se piden en paralelo y una sola vez; los favoritos se leen una vez por
  carga de la app. La caché de Hosting se describe en el despliegue.

## Accesibilidad

Meta: WCAG 2.2 AA.

- **Recomendación sin mapa:** la lista numerada permite elegir, comparar y paginar con
  teclado. Los cambios de resultados se anuncian y al cambiar de página el foco va al
  encabezado de la lista.
- **Ubicación:** mientras se busca, el botón sigue enfocable con `aria-disabled` y el
  estado se anuncia. Si falla, un aviso explica qué hacer y todo funciona eligiendo una
  alcaldía.
- **Favoritos:** la estrella es un botón con `aria-pressed` cuyo nombre incluye el sitio
  y su número; además del color, cambia de contorno a rellena. Cada cambio se anuncia.
  Mientras no se puede usar sigue enfocable, con `aria-disabled` y el motivo.
- **Reintentar:** como el aviso desaparece con su botón, el foco pasa al encabezado de
  lo que se vuelve a cargar o, en el mapa, a su región.
- **Foco en favoritos:** al quitar uno, pasa a la estrella que ocupa su lugar. El aviso
  de error no se cierra solo ni tapa la estrella, y al cerrarlo el foco regresa a ella.
- **Selección:** se indica con borde, número relleno y el texto «Seleccionado», no solo
  con color. Los marcadores del mapa son botones con nombre y área de 44 px.
- **«Saltar al panel»** es el primer elemento enfocable y lleva el foco al panel
  principal.
- **Estructura:** un `h1` con el nombre de la app, una navegación «Secciones» y un
  `main` para el panel. La sección activa lleva `aria-current="page"`, negrita y
  subrayado.
- **Foco visible:** anillo de 3 px, claro sobre el vidrio y oscuro sobre la barra.
- **Tamaño de los controles:** cada uno mide al menos 44 × 44 px.
- **Reflujo:** por debajo de 50em (800 px) se usa la composición móvil, también con zoom
  alto o texto ampliado. A 320 px no hay desplazamiento horizontal. El texto usa
  unidades `rem`.
- **Preferencias del sistema:** con `prefers-reduced-transparency` o sin
  `backdrop-filter`, el vidrio pasa a fondo sólido. Con `prefers-reduced-motion` se
  quitan las transiciones.
- **Idioma:** el documento declara `lang="es-MX"`.
- **Lint:** revisa las reglas de accesibilidad de angular-eslint en las plantillas.
- **Revisión con axe-core** (reglas WCAG 2.2 AA y buenas prácticas) de las tres vistas y
  sus estados a 1280, 360 y 320 px: solo quedó señalado que los marcadores de sitios muy
  juntos se enciman; la lista ofrece la misma acción. El contraste sobre la foto, que la
  herramienta no puede medir, está calculado en [DISENO.md](DISENO.md).

## Uso de IA

Coordiné y supervisé el proyecto: definí el alcance y las reglas de trabajo, orienté el
diseño con referencias que busqué y ajustes que propuse, revisé cada cambio y tomé las
decisiones. Claude me ayudó a planear, a dar forma a la maqueta y a generar código;
Claude Code en VS Code, a revisar los cambios antes de aceptarlos. Los commits, los
merges y el despliegue los hice a mano. El detalle está en [NOTAS_IA.md](NOTAS_IA.md).

- **En qué apoyó y por qué:** recomendó un reto, que contrasté con mi propia evaluación
  de los proyectos antes de decidir, y apoyó con el plan, la maqueta, las pruebas, el
  código, la documentación y los mensajes de commit, para dedicar el tiempo disponible a
  decidir y verificar.
- **Heurística de recomendación:** es una función pura, sin modelo de lenguaje:
  `100 × (0.6 × cercanía + 0.4 × densidad)` sobre los sitios a menos de 1 km, con una
  razón armada con umbrales fijos. Así cada explicación se puede comprobar con los datos
  ([cómo se puntúa](#reto-y-alcance)).
- **Qué se aceptó:** el JSON estático validado, los adaptadores para el mapa y Firestore,
  Firestore Lite con sesión anónima y los cambios optimistas que se revierten si fallan.
- **Qué se corrigió o reescribió:** el README sin pendientes, los comentarios según la
  guía de Google, pruebas que no distinguían el caso que decían probar, mensajes de
  commit que no describían el cambio y fallas de interfaz vistas en el navegador: textos
  que alargaban la página en móvil, avisos fuera de la vista y el foco perdido al
  reintentar.
- **Riesgos y mitigación:** APIs inventadas o de versiones viejas (se comprobaron contra
  `node_modules`); código aceptado sin entenderlo (pasos pequeños con TDD y revisión del
  cambio); rendimiento (agrupación nativa y carga diferida); seguridad (reglas probadas y
  sin credenciales de servidor); sesgo (más puntos de acceso suben la puntuación aunque
  no garantizan mejor servicio, así que los textos solo hablan de cercanía y densidad).
- **Prompts y enfoque:** reglas fijas en [CLAUDE.md](CLAUDE.md) y la interfaz en
  [DISENO.md](DISENO.md). Cada petición seguía el mismo ciclo: plan, prueba en rojo,
  implementación, comprobaciones y propuesta de commit. Buena parte del código llegó en
  paquetes de pasos que se revisaron y aplicaron a mano, un commit a la vez.
- **Lecciones:** dar reglas y diseño como contexto redujo retrabajo; las pruebas no
  sustituyen revisar la app en pantalla, y la documentación se desfasa si no se revisa
  contra el código. Las mejoras siguientes están abajo.

## Limitaciones y siguientes pasos

**Limitaciones**

- Los datos son una foto del 8 de septiembre de 2025: no dicen si un punto funciona hoy
  ni qué velocidad tiene.
- Las distancias son en línea recta. Con una alcaldía elegida se miden desde su centro, y
  fuera del radio de 1 km no hay recomendaciones.
- Los pesos y umbrales de la puntuación son una decisión propia, sin validar con
  personas usuarias.
- Los favoritos dependen de la sesión anónima: no pasan a otro dispositivo y se pierden
  al borrar los datos del navegador.
- Sin App Check, cualquiera puede crear sesiones anónimas: las reglas limitan quién y qué
  escribe, no cuánto.
- La app necesita conexión, y el mapa base depende de OpenFreeMap.
- Los adaptadores de MapLibre y Firebase no tienen pruebas unitarias, y no hay pruebas
  de extremo a extremo automatizadas.

**Siguientes pasos**, en orden:

1. Activar App Check.
2. Automatizar en la CI el recorrido principal y la revisión de accesibilidad.
3. Probar con personas y con lector de pantalla, y ajustar la puntuación.
4. Calcular la densidad en el ETL para aligerar los teléfonos modestos.
5. Vincular una cuenta para conservar favoritos entre dispositivos.
6. Buscar por dirección y filtrar por programa.
