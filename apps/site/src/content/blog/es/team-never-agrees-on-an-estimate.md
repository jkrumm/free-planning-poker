---
title: "El equipo nunca se pone de acuerdo al estimar: qué hacer"
description: "Una historia atascada es normal; un equipo atascado en casi todas tiene otro problema. Cómo cerrar la primera y encontrar la causa del segundo."
published: 2026-12-09
figure: split
updated: 2026-12-16
questions:
  - question: "¿Tenemos que ponernos de acuerdo en una cifra?"
    answer: "No. La Agile Alliance advierte que convertir el consenso en obligación puede borrar la información que lleva una dispersión amplia. El equipo necesita un valor con el que pueda convivir para la decisión en curso, o una pregunta abierta que responder antes."
  - question: "¿Deberíamos hacer la media de los votos?"
    answer: "Mejor no. Mountain Goat Software aconseja otra ronda y después preguntar quién puede respaldar una cifra propuesta. Si un equipo insiste en calcular, recomienda la mediana antes que la media."
  - question: "¿Qué hacemos con un elemento en el que nadie coincide?"
    answer: "Déjalo pendiente con la pregunta abierta por escrito, divídelo o pide al product owner que decida qué entra. El artículo de James Grenning permite también quedarse con la estimación baja."
  - question: "¿Por qué discrepamos en casi todos los elementos?"
    answer: "Normalmente porque el equipo compara con cosas distintas: no hay historias de referencia compartidas, ni definición de terminado compartida, o los elementos llegan sin preparar."
---

¿Qué debe hacer un equipo que nunca se pone de acuerdo en una estimación? Primero, comprueba si es un elemento o casi todos. Un elemento atascado tiene una salida corta: otra ronda, un valor que todos puedan respaldar, o dejarlo pendiente. El desacuerdo en la mayoría rara vez es un problema de votación. Normalmente el equipo mide contra cosas distintas, y más rondas no lo arreglan.

## ¿De verdad es desacuerdo?

No cuento un 5 junto a un 8 como conflicto. Son cartas vecinas en la escala: elige una y sigue. Un 3 junto a un 13 merece conversación, porque dos personas imaginan trabajos distintos.

Si tu retrospectiva dice «nunca nos ponemos de acuerdo», cuenta primero. En las dos últimas sesiones, ¿cuántos elementos acabaron a más de una carta de distancia tras la segunda votación? Como regla aproximada, dos de veinte apuntan a dos tickets confusos, y doce de veinte a un patrón.

## Un elemento atascado

**Que expliquen los extremos.** Hablan primero quienes votaron más bajo y más alto. La carta alta suele esconder un riesgo y la baja un atajo. No convenzas a nadie de una cifra: pregunta qué vieron.

**Nombra la suposición.** Dos preguntas funcionan: ¿qué tendría que ser verdad para que fuera un 3? ¿Y para un 13? Mountain Goat Software sugiere justo esto ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)). Las respuestas suelen ser hechos comprobables.

**Vota una vez más.** Que sea la segunda o tercera votación del elemento, y la última. Si aún difieren, propón un valor y pregunta si todos pueden respaldarlo. Respaldar es menos que coincidir: significa que se escucharon las dudas y que la cifra basta para la decisión. Mountain Goat Software lo prefiere a la media y dice que, si un equipo insiste en una fórmula, la mediana gana a la media ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)).

**O déjalo pendiente.** El artículo original de Grenning es relajado en esto: si no hay consenso, no le des más vueltas, es una historia entre muchas. Aplázala, divídela o quédate con la estimación baja ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)). Yo descartaría la tercera opción en cualquier cosa con fecha límite. Un elemento pendiente con la pregunta escrita es honesto. Una cifra que nadie cree acaba en un plan.

Pregunta además si la respuesta importa. Si el product owner ordenaría el backlog igual con un 5 que con un 8, deja de discutir.

## Desacuerdo en casi todos

Busca la fila que se parece a tu última sesión.

| Qué ves | Causa probable | Remedio |
|-|-|-|
| Las cifras van altas o bajas según la persona | Sin historias de referencia compartidas | Elige dos elementos terminados y fija sus valores |
| «Terminado» significa cosas distintas | Sin definición de terminado compartida | Escríbela y estima contra ella |
| Las preguntas llenan la reunión | Elementos sin preparar | Refina antes de estimar |
| Los especialistas votan por separado | Cada uno estima su parte | Estima el elemento entero, con todo el trabajo |
| Debates sobre horas | Unos piensan en tiempo y otros en puntos | Elige una sola unidad |

**Historias de referencia.** Toma un elemento pequeño terminado que todos recuerden y llámalo 2, no 1, para dejar sitio debajo. Toma uno claramente mayor y llámalo 5 u 8. Déjalos visibles mientras votas. Mountain Goat Software recomienda dos o tres referencias, elegidas entre trabajo terminado y revisadas cuando las estimaciones se desvíen ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)). La pregunta pasa de «¿qué tamaño tiene?» a «¿se parece más al 2 o al 8?», que es más fácil.

**Una definición de terminado.** Una persona incluye pruebas, revisión y despliegue. Otra incluye el código. Ambas aciertan sobre su cifra. La Guía de Scrum llama Definición de Terminado al entendimiento compartido de lo que incluye el trabajo completado y exige que todo equipo tenga una ([Guía de Scrum](https://scrumguides.org/scrum-guide.html)). Escríbela en una pantalla y señálala.

**Refinamiento.** Estimar es mal momento para descubrir que nadie sabe qué pide el elemento. La misma guía describe el refinamiento como dividir los elementos y añadir detalle, y dice que los developers que hacen el trabajo son responsables de dimensionarlos.

**El elemento entero.** El 8 de una persona de pruebas y el 2 de un developer pueden describir el mismo ticket. La estimación es del elemento, no de la parte de un rol, así que las pruebas cuentan también para quien no las hará.

**La unidad.** Si medio equipo convierte cada carta en horas, discute sobre velocidad, y las personas difieren en velocidad. Decide una vez si una carta significa tamaño relativo o tiempo.

## Cuando el desacuerdo es lo bueno

Un equipo que coincide en todo a la primera puede estar anclado. Las cartas están ocultas para que las opiniones se formen antes de hablar, y una dispersión amplia es información sobre el trabajo. La Agile Alliance cita como error convertir la convergencia en obligación en vez de resultado natural de la conversación ([Agile Alliance](https://agilealliance.org/glossary/planning-poker/)).

La investigación respalda la conversación, con un límite. En un proyecto de software, las estimaciones acordadas en grupo con planning poker fueron menos optimistas y más precisas que la media de las individuales de las mismas tareas ([Moløkken-Østvold, Haugen y Benestad, 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)). Un estudio con equipos de estudiantes halló lo contrario en ellos: el planning poker empeoraba su exceso de optimismo. A los expertos del mismo estudio les fue mejor con él que con una simple media, y los autores concluyen que el sesgo se reduce al crecer la experiencia ([Mahnič y Hovelja, 2012](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)).

Son dos estudios sueltos en contextos concretos. Mi lectura: hablar ayuda más cuando quienes hablan conocen el trabajo. Si tu equipo es nuevo en el código, ninguna regla de votación creará ese conocimiento. Dedica una hora a una investigación previa (un spike) y luego estima.

## Comprueba si funcionó

Tras la sesión, anota los elementos pendientes y por qué. Esa lista es tu agenda de refinamiento.

Free Planning Poker te da el resto:

- El resultado de una ronda marca la carta más baja y la más alta y enumera quién jugó qué.
- **Votar de nuevo** mantiene el tema y retira las cartas.
- El panel Estadísticas muestra la proporción de rondas con consenso y la dispersión típica.

Observa esas dos últimas cifras durante varias sesiones. Si no se mueven tras poner las historias de referencia, mira después los tickets.

Para el método de principio a fin, consulta la [guía de planning poker](/guide).

## Fuentes

Consultadas el 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Don't average during planning poker](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Mountain Goat Software: Story point baselines](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)
- [Agile Alliance: Planning poker](https://agilealliance.org/glossary/planning-poker/)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Moløkken-Østvold, Haugen, Benestad: Using planning poker for combining expert estimates in software projects (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Mahnič, Hovelja: On using planning poker for estimating user stories (2012)](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)
