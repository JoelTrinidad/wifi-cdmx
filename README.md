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

## Uso de IA

El registro de cómo se usó la IA está en [NOTAS_IA.md](NOTAS_IA.md).
