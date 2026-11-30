# Wi-Fi CDMX

Mapa de los puntos de Wi-Fi gratuito de la Ciudad de México, con filtro por alcaldía,
una recomendación por cercanía y densidad que explica por qué se recomienda cada sitio,
y favoritos guardados en Firestore.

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
- La ubicación es opcional. Sin ella, las distancias se miden desde el centro de la
  alcaldía elegida.

La interfaz sigue [DISENO.md](DISENO.md); las reglas de trabajo, [CLAUDE.md](CLAUDE.md).

**Datos:** [Puntos de acceso WiFi en la CDMX](https://datos.cdmx.gob.mx/en/dataset/puntos-de-acceso-wifi-en-la-cdmx),
de la Agencia Digital de Innovación Pública (ADIP), actualizado el 8 de septiembre
de 2025. Datos: ADIP · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ·
modificados.

## Instalación, ejecución y despliegue

Requiere Node 26 y npm. Si usas nvm, `nvm install` toma la versión del proyecto.

```bash
npm ci        # instala dependencias
npm start     # servidor de desarrollo en http://localhost:4200
npm test      # pruebas con Vitest
npm run lint  # ESLint con angular-eslint, incluidas reglas de accesibilidad en plantillas
npm run build # compilación de producción en dist/wifi-cdmx/browser
```

**Integración continua:** [GitHub Actions](.github/workflows/ci.yml) corre `npm ci`,
lint, pruebas y build en cada pull request a `main` y en cada push a `main`, con la
versión de Node de `.nvmrc`.

**Despliegue en Firebase Hosting** (proyecto `wifi-cdmx-a50b8`):

```bash
npx firebase login                     # una sola vez
npm run build
npx firebase deploy --only hosting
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
TypeScript estricto.

```text
src/
├── app/
│   ├── app.ts, app.html     # Shell: salto al panel, barra, panel con router-outlet,
│   │                        # área del mapa y navegación inferior
│   ├── app.routes.ts        # Rutas con carga diferida
│   ├── features/            # Una carpeta por ruta: mapa, recomendacion, favoritos
│   └── shared/ui/           # Componentes de presentación: barra-superior, nav-inferior
├── styles.scss              # Tokens, reset, vidrio, foco, botón y tipografía
└── styles/_medios.scss      # Punto de corte compartido por todos los estilos
```

- **Separación entre features:** una feature no importa a otra.
- **`shared/ui/`:** recibe datos por inputs y no depende de servicios de datos.
- **Estilos:** los comunes son globales. Así cada componente solo lleva lo suyo y queda
  dentro del presupuesto de estilos por componente.

Dependencias de desarrollo principales:

| Dependencia                                | Para qué                                                |
| ------------------------------------------ | ------------------------------------------------------- |
| Vitest y jsdom                             | Pruebas unitarias con el builder de Angular             |
| ESLint, angular-eslint y typescript-eslint | Lint de TypeScript y plantillas, incluida accesibilidad |
| Prettier                                   | Formato                                                 |
| firebase-tools                             | Despliegue en Firebase Hosting                          |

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

## Accesibilidad

Meta: WCAG 2.2 AA.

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

## Uso de IA

El registro de cómo se usó la IA está en [NOTAS_IA.md](NOTAS_IA.md).
