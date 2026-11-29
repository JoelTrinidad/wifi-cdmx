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
