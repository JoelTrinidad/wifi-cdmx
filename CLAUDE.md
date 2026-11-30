# Mapa Wi-Fi CDMX + recomendación

Reto técnico de entrevista. Objetivo: mapa con puntos Wi-Fi gratuitos, filtro por
alcaldía, score simple por proximidad con explicación legible y favoritos en
Firestore. Responde en español.

## Stack

Node 26 LTS, Angular 22 (standalone, zoneless, signals), TypeScript 6 strict,
MapLibre GL JS 6 con OpenFreeMap, SDK `firebase` 13 modular (sin AngularFire),
Auth anónima, Firestore, Firebase Hosting, SCSS y Vitest.

## Arquitectura

- Base de Angular CLI. En `src/app`: `core/` (datos y estado), `features/` (una
  carpeta por ruta, con carga diferida) y `shared/ui/`.
- Una feature no importa a otra. `core/` no importa de `features/` ni de `shared/ui/`.
- `shared/ui/` recibe datos por inputs; no usa repositorios ni stores.
- Datos y estado son servicios con `@Service()` e `inject()`: los repositorios leen
  el JSON y Firestore; los stores guardan el estado con signals.
- Los componentes llegan a los datos solo a través de los stores; Firebase vive en
  `core/`.
- El score y el rumbo son funciones puras, no servicios.
- `tools/etl` convierte el XLSX oficial en JSON estático en `public/data`. De la app
  solo importa archivos `*.model.ts`, que son TypeScript sin Angular ni Firebase.
- El mapa se crea una sola vez en `app.html`, junto al panel con `router-outlet`.
- Sin backend propio. Los puntos Wi-Fi no se guardan en Firestore.
- Sin NgRx, monorepo ni capas adicionales.

## Diseño

`docs/` es material local de referencia y no se versiona.

- Vidrio oscuro sobre una foto, composición móvil por debajo de 800 px y sin
  pantalla de detalle. La lista es una alternativa completa al mapa.
- Antes de tocar la interfaz, lee `DISENO.md`. Si aún no existe, usa `docs/diseno/`.
- `docs/diseno/referencia/` es la maqueta: tiene tamaños fijos, datos de ejemplo y
  rutas `/_blob/`. No los copies. La foto está en `public/img/`.
- Los textos hablan de cercanía y densidad, nunca de velocidad ni disponibilidad.

## Evaluación (100 puntos)

Solución y UX 35 (estados cargando, vacío y error; rendimiento); Código,
arquitectura y datos 35 (type-safety, estado, reglas); IA y documentación 20;
Entrega y despliegue 10. Cuida también la accesibilidad y avísame si algo que pido
cuesta mucho para lo que suma.

## Reglas de trabajo

1. Antes de escribir código, dame un plan corto y los archivos que tocarás.
2. Trabaja solo en la etapa que te pida.
3. Sin `any`; valida en tiempo de ejecución todo dato externo.
4. No inventes columnas, APIs ni versiones. Si no puedes verificar algo, dilo.
5. No agregues dependencias sin justificarlas.
6. Calidad antes que alcance. Cada vista nace responsive (desde 360 px), usable con
   teclado, con contraste AA y con estados cargando, vacío y error. No des por
   terminada una etapa sin revisarlo; no agregues funciones que no pedí.
7. TDD en lógica, repositorios, componentes y reglas: primero una prueba que falle
   por la razón correcta (con la firma mínima para que compile) y detente.
   Cuando confirme el rojo, implementa lo mínimo; refactoriza en verde.
   No cambies una prueba para que pase sin avisarme.
8. No pongas credenciales de servidor en el repo. De `data/raw/` solo se versiona
   `wifi.xlsx` (CC BY 4.0); conserva su atribución.
9. Cada sección del README se agrega en el commit donde exista lo que describe, sin
   pendientes ni referencias a etapas. Orden final: Reto y alcance; Instalación,
   ejecución y despliegue; Arquitectura y dependencias; Modelo de datos; Estado y
   navegación; Decisiones técnicas (3 a 5); Escalabilidad y mantenimiento; Seguridad
   y validaciones; Rendimiento; Accesibilidad; Uso de IA (5 a 8 puntos: apoyo y
   motivo, aceptado y reescrito, riesgos y mitigación, resumen de prompts,
   lecciones); Limitaciones y siguientes pasos.
10. Comentarios (guía de TypeScript de Google, a la que remite la de Angular):
    - JSDoc (`/** */`) en los exports de nivel superior y en miembros cuyo propósito
      no sea evidente; antes del decorador.
    - `//` para detalles de implementación; en varias líneas, un `//` por línea.
    - Explica el porqué, restricciones o casos límite; no repitas nombres ni tipos.
    - `@param` y `@returns` solo si agregan información, sin `{tipos}`.
    - Sin referencias a documentos, secciones, etapas ni trabajo futuro.

## Commits

- Los commits, push, merges y despliegues los hago yo, manualmente.
- Un commit a la vez: cuando estén los cambios de un commit, detente, dime qué
  archivos agregar, propón el mensaje y espera a que confirme antes de seguir.
- Conventional Commits en español: `tipo(alcance): descripción` en presente, sin
  punto final y de hasta 72 caracteres; línea en blanco y un cuerpo que diga qué se
  hizo, con actividades separadas por `; `. Describe solo lo que está en el diff.
- Antes de proponer un commit, corre lint, pruebas y build (los que ya existan).
  En un commit `test`, solo debe fallar la prueba nueva.

## Al terminar cada etapa

Dime cómo probarlo, los riesgos y dos líneas para `NOTAS_IA.md` (qué se aceptó y
qué se reescribió). Al cerrar la rama, redacta la descripción del PR con las
secciones "Qué cambia", "Cómo probarlo" y "Uso de IA".
