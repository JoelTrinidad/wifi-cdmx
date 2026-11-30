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
