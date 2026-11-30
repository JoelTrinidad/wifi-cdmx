# Notas de uso de IA

Registro de cómo se usó la IA (Claude Code) en el proyecto: qué propuesta se
aceptó tal cual y qué se reescribió o corrigió a mano.

Las reglas con las que trabaja la IA están en [CLAUDE.md](CLAUDE.md) y la fuente de
verdad de la interfaz en [DISENO.md](DISENO.md).

## Planeación

- **En qué apoyó la IA:** con Claude se evaluaron los proyectos y el stack, y se
  prepararon el plan de trabajo, la guía de commits y los prompts.
- **Qué se ajustó:** se pidió partir de la estructura que genera Angular CLI y
  trabajar con TDD, ramas y CI en cada pull request.

## Diseño

- **Qué se aceptó:** la maqueta se creó en conjunto con la herramienta de diseño de
  Claude, a partir de indicaciones propias y con aprobación final; con base en ella,
  Claude Code redactó `DISENO.md`.
- **Qué se corrigió tras revisarlo:**
  - Los nombres de programa en la interfaz.
  - Cómo distinguir sitios con el mismo «Programa · Alcaldía»: por su número.
- **Qué se agregó tras revisarlo:**
  - Los estados de ubicación (`sin-ubicacion`, `sin-cercanos`, buscando ubicación).
  - La carga diferida del mapa con `@defer`.
  - La atribución completa: mapa, datos y foto.
  - El rótulo de los puntos sueltos.

## Base de la aplicación

- **Qué se aceptó:** Claude Code propuso el shell accesible, los tokens globales, las
  rutas con carga diferida y foco al encabezado, la configuración de Hosting y la forma
  de implementar la CI.
- **Cómo se verificó:** TDD (rojo confirmado antes de implementar), revisión en Chrome
  sin interfaz de 320 a 1440 px y el emulador de Hosting.
- **Qué se reescribió tras revisarlo:**
  - El README quedó solo con secciones que ya tienen contenido, sin pendientes ni
    referencias a etapas.
  - Los comentarios del código siguen la guía de TypeScript de Google.
  - ESLint pasó a un commit propio.
- **Qué corrigió la IA al verificar:**
  - En móvil el recuadro quedaba angosto porque el host conservaba
    `place-items: center`.
  - La regla de caché no cubría los hashes con minúsculas de los fragmentos diferidos.

## Limpieza de datos

- **En qué apoyó la IA:** Claude escribió el script de limpieza en el chat y se agregó
  en seis commits: perfilado, modelos, y validación y agrupación, cada una primero en
  rojo y luego en verde. Claude Code revisó cada paso, corrió las comprobaciones y propuso los
  mensajes.
- **Cómo se verificó:**
  - TDD, con el rojo confirmado antes de cada implementación.
  - Cada caso de prueba se contrastó con el XLSX real: coordenadas como texto, longitud
    sin decimales y la coordenada que comparten 365 registros de transporte.
  - Dos corridas del ETL dan archivos idénticos.
- **Qué se aceptó:** las reglas de limpieza sin cambios. Los 4 descartes se revisaron
  fila por fila y ninguno pedía cambiar una regla.
- **Qué se agregó tras revisarlo:**
  - `*-firebase-adminsdk-*.json` en el `.gitignore`.
  - JSDoc en los exports que no lo tenían.
  - Los comandos del ETL y la sección «Modelo de datos» en el README.
- **Qué se corrigió:**
  - El mensaje del paso 4: «Lee el XLSX» no describía el diff.
  - La IA no actualizó el README en los pasos 1 a 4; se completó en el último commit.

## Datos en la app y mapa

- **En qué apoyó la IA:** Claude generó en el chat las pruebas, el código y los cambios
  del README para la carga de datos, los estados, el mapa y el filtro por alcaldía, y
  propuso los mensajes. Se entregaron como paquetes de pasos aplicados a mano, un commit
  a la vez y con las pruebas primero en rojo.
- **Cómo se verificó:** pruebas, lint y build en cada paso; Claude Code comprobó las
  APIs de Angular y MapLibre contra `node_modules`, y la app se revisó en el navegador
  con el mapa real, en escritorio y a 360 px.
- **Qué propuso la IA:**
  - JSON estático validado en tiempo de ejecución.
  - MapLibre detrás de una interfaz propia, cargado con `@defer` y probado con un motor
    falso.
  - El filtro por alcaldía guardado en la URL.
- **Pruebas que se reemplazaron:** la del área vacía del mapa y la de la lista de conteos
  por alcaldía, porque el mapa y el selector sustituyen lo que comprobaban.
- **Qué se reescribió tras revisarlo:** dos pruebas (el orden alfabético con acentos y
  la señal de cancelación en las dos peticiones) y los mensajes de commit que no
  describían el diff.
- **Desviaciones de DISENO aceptadas:** elegir alcaldía se queda en Mapa y el texto de
  error del mapa menciona una lista que aún no existe; se ajustan con Recomendación.
- **Riesgo y mitigación:** la revisión con el mapa real salió bien (grupos, calles,
  globo, teclado, filtro y móvil); el fallo de OpenFreeMap solo está probado con el
  motor falso.
