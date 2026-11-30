# Notas de uso de IA

Registro de cómo se usó la IA en el proyecto: Claude en el chat, la herramienta de diseño
de Claude y Claude Code. Coordiné el trabajo entre las tres, definí el alcance y las
reglas, orienté el diseño y revisé cada propuesta antes de aceptarla. Aquí queda qué se
aceptó tal cual y qué se reescribió o corrigió a mano.

Las reglas con las que trabaja la IA están en [CLAUDE.md](CLAUDE.md) y la fuente de
verdad de la interfaz en [DISENO.md](DISENO.md).

## Planeación

- **En qué apoyó la IA:** Claude recomendó un proyecto y el stack; evalué los proyectos
  por mi cuenta antes de decidir. Con Claude se prepararon el plan de trabajo, la guía de
  commits y los prompts.
- **Qué se ajustó:** se pidió partir de la estructura que genera Angular CLI y
  trabajar con TDD, ramas y CI en cada pull request.

## Diseño

- **Qué se aceptó:** la maqueta se creó en conjunto con la herramienta de diseño de
  Claude, a partir de referencias que busqué e indicaciones propias, y con aprobación
  final; con base en ella, Claude Code redactó `DISENO.md`.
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

## Recomendación

- **En qué apoyó la IA:** Claude generó pruebas, código y README de la puntuación, la
  lista, los marcadores y la vista móvil, en pasos con TDD. Claude Code revisó cada paso.
- **Heurística:** una función pura, sin modelo de lenguaje. Toma los sitios a menos de
  1 km del origen (el centro de la alcaldía o la ubicación de la persona) y calcula
  `100 × (0.6 × cercanía + 0.4 × densidad)`; la densidad cuenta los puntos a 250 m en
  escala logarítmica respecto al candidato más denso. La razón junta dos frases con
  umbrales fijos: «Muy cerca» hasta 250 m, «Cerca» hasta 600 m o «Más lejos»; muchos
  puntos desde 20, densidad media desde 10 o pocos.
- **Por qué así:** cada frase se puede comprobar con los datos y no habla de velocidad ni
  disponibilidad, que el conjunto no mide.
- **Cómo se verificó:** pruebas, lint y build en cada paso; cada rojo fallaba por falta
  de comportamiento, no por compilación. Revisión a mano con el mapa real en escritorio,
  360 y 320 px, y con teclado.
- **Qué se corrigió:**
  - Una prueba de desempate que no distinguía distancia de identificador.
  - `role="list"` en la lista, para que Safari la anuncie.
  - El rótulo «Centro» del mapa, de 12 a 14 px.
  - En móvil, el paginador se partía y unos textos ocultos alargaban la página; lo
    detectó la revisión en pantalla.

## Favoritos

- **En qué apoyó la IA:** Claude generó las reglas de Firestore con sus pruebas, el
  repositorio, los stores, la interfaz y el README.
- **Qué propuso la IA:**
  - Firestore Lite: sin conexión, la escritura falla y la app puede avisar.
  - Abrir la sesión anónima solo en Recomendación o Favoritos.
  - Cambios optimistas, en orden por sitio, que se revierten si fallan.
  - Permitir actualizar además de crear, para que reintentar no falle.
- **Cómo se verificó:** TDD en repositorio, stores, componentes y reglas. Claude Code
  comprobó las versiones nuevas y los tipos del adaptador de Firebase. Las reglas se
  probaron en el emulador local y la CI las corre en un trabajo aparte. A mano, con el
  proyecto real: guardar, recargar, quitar y el aviso sin conexión.
- **Desviaciones de DISENO aceptadas:** en móvil, la tarjeta elegida queda arriba del
  mapa; el selector no se contrae en «Cambiar»; selector y
  paginador no son fijos; si los favoritos no cargan, la estrella se desactiva y dice por
  qué.
- **Qué corrigió la IA al verificar:**
  - Un favorito que no se podía quitar volvía en otro lugar y sin el foco.
  - A 320 px, el aviso de error tapaba la estrella enfocada.
- **Riesgos:** al borrar los datos del navegador se pierde el acceso a los favoritos, y
  la vista lo avisa.
  La configuración web de Firebase es pública; el acceso lo limitan las reglas. Sin App
  Check, cualquiera puede crear sesiones anónimas: las reglas limitan dueño y forma, no
  cantidad.

## Ubicación

- **En qué apoyó la IA:** Claude generó las pruebas, el código y los cambios del README y
  de DISENO, como paquete de dos pasos con TDD.
- **Qué propuso la IA:** pedirla solo al pulsar el botón y guardarla solo en memoria; con
  alcaldía elegida manda su centro, y «Usar mi ubicación» quita la alcaldía, para no
  combinar ambas y dejar la lista vacía.
- **Cómo se verificó:** TDD en el store, el botón y las vistas con un navegador falso. La
  IA revisó la interfaz a 1280, 360 y 320 px con ubicación simulada. A mano: permiso
  concedido y denegado.
- **Qué corrigió la IA al verificar:**
  - El círculo de «Tu ubicación» salía como rombo por un estilo mal compilado.
  - En móvil, el aviso de ubicación quedaba fuera de la vista.
- **Riesgo:** la precisión depende del dispositivo. Lejos de la ciudad no hay sitios en
  el radio y la app propone elegir una alcaldía.

## Revisión final

- **En qué apoyó la IA:** antes de entregar, Claude revisó una copia limpia del repo y la
  app a 1280, 360 y 320 px, corrió axe-core y completó el README, como paquete de pasos.
- **Qué corrigió:**
  - Al reintentar no se avisaba la carga y el foco se perdía.
  - El inicio mostraba dos veces el total de sitios.
  - En móvil, «Ver mapa» saltaba un nivel de encabezado.
  - `DISENO.md` describía partes que no se construyeron; se alineó con la app.
  - La CI no revisaba el formato.
- **Cómo se verificó:** las pruebas del reintento fallaban antes del cambio y no se
  modificó ninguna que ya existía; pruebas, lint, formato y build en cada paso.
- **Riesgo revisado:** `npm audit` señala `@grpc/grpc-js`, que no llega al navegador; no
  se aplicó la corrección, que baja `firebase` de versión mayor.
