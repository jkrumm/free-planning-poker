---
title: "¿Estimar en puntos de historia o en horas?"
description: "Puntos de historia para el backlog y horas para fechas fijas y trabajo facturable, sin convertir unos en otras con una tasa fija. Por qué y qué hacer."
published: 2026-12-09
figure: result
updated: 2026-12-16
questions:
  - question: "¿Se pueden convertir los puntos de historia en horas?"
    answer: "No con una tasa fija. Mountain Goat Software considera mala idea equiparar un punto a un número de horas, porque entonces la estimación depende de quién haga el trabajo. Para obtener una fecha, divide los puntos pendientes entre los puntos que el equipo termina por sprint."
  - question: "¿Scrum exige puntos de historia?"
    answer: "No. La Guía de Scrum de 2020 no los menciona. Dice que los developers que harán el trabajo son responsables de dimensionarlo y deja la unidad al equipo."
  - question: "¿Pueden dos equipos comparar su velocidad?"
    answer: "No. Cada equipo calibra su propia escala, así que el 5 de un equipo no es el 5 de otro. La velocidad de un equipo solo dice algo de ese equipo."
  - question: "¿Puede la sala estimar en horas?"
    answer: "Sí. Define una baraja personalizada con los valores en horas de tu equipo. Cada carta es un número o un nombre corto con su número, como 1d=8."
---

¿Debe tu equipo estimar en puntos de historia o en horas? Dimensiona el backlog y planifica los sprints en puntos de historia. Usa horas cuando de la respuesta dependan dinero o una fecha: un ticket facturable, un presupuesto cerrado, un lanzamiento. No conviertas unos en otras con una tasa fija.

## La diferencia

| | Puntos de historia | Horas |
|-|-|-|
| La pregunta | ¿Qué tamaño tiene frente a aquello? | ¿Cuánto tardará? |
| Depende de | La escala compartida del equipo | La persona que hace el trabajo |
| Reuniones e interrupciones | La velocidad las absorbe con el tiempo | A menudo se olvidan |
| Encaja en | Planificación del sprint y orden del backlog | Plazos fijos, presupuestos, trabajo facturable |

La tabla sigue [la comparación de Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Un punto de historia es esfuerzo, no un reloj

Mountain Goat Software define los puntos de historia como una unidad del esfuerzo total necesario para implementar por completo un elemento del backlog. En ese esfuerzo entran tres cosas: la cantidad de trabajo, su complejidad y el riesgo o la incertidumbre ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)).

Los puntos no están desligados del tiempo. La misma página dice que el esfuerzo es cuestión de tiempo, de cuánto tardará algo en terminarse. Lo que un punto no es, es un número *fijo* de horas. Solo importan las proporciones: una historia de 2 es el doble de esfuerzo que una de 1, la haga quien la haga.

Eso es lo que hace que la conversación funcione. Una persona con experiencia y otra recién llegada pueden discutir eternamente cuántas horas lleva una tarea, porque a cada una le lleva un tiempo distinto. Aun así pueden coincidir en que es más o menos el doble de grande que el formulario de inicio de sesión que ambas conocen.

## Por qué una tasa de conversión lo rompe

«Un punto son ocho horas» suena a comodidad inofensiva. Mountain Goat Software lo llama un error: para un developer rápido un punto pueden ser 2 horas, para alguien junior 8 y para el equipo en conjunto 3,2 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Cuando un punto equivale a un número de horas, la estimación vuelve a depender de quién haga el trabajo, y los puntos no son más que horas con un redondeo extra.

Además invita a hacer cuentas que las cifras no soportan. Alguien suma puntos, multiplica por la tasa y apunta una fecha en un plan. La relación entre puntos y horas es un abanico de valores, no un único factor.

## Scrum no pide ninguna de las dos

La [Guía de Scrum](https://scrumguides.org/scrum-guide.html) no menciona los puntos de historia. Dice que los developers que harán el trabajo son responsables de dimensionarlo. También describe dividir los elementos seleccionados en tareas de un día o menos durante la planificación del sprint. Eso es una forma de planificar el trabajo, no una norma sobre la unidad con la que se estima el backlog.

## Cuándo las horas son mejor unidad

- **Alguien paga por hora.** Un cliente al que se factura el tiempo quiere tiempo.
- **La fecha es fija.** Atlassian cita presupuestos, contratos con clientes y lanzamientos con fecha como casos que suelen pedir estimaciones por tiempo, en un nivel distinto del dimensionado sprint a sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **El trabajo lo hace una sola persona.** Una estimación en puntos existe para salvar ritmos distintos. Con un solo developer no hay nada que salvar.

Si casi todo lleva menos de un día, sáltate la estimación y cuenta los elementos que terminas por semana.

## Sacar una fecha de los puntos

Las horas tientan porque parecen una fecha. Los puntos te dan una a través de la velocidad, los puntos que un equipo termina en un sprint.

Supón que quedan 120 puntos y que los tres últimos sprints terminaron 28, 34 y 31. La media es 31, lo que da unos cuatro sprints. La respuesta honesta es un rango: 3,5 sprints al mejor ritmo y 4,3 al peor, es decir, «de cuatro a cinco». Las reuniones e interrupciones ya están en esa cifra, porque la velocidad es lo que se terminó a pesar de ellas.

Solo funciona en un equipo cuya escala es estable. Si cambian las personas o las historias de referencia, vuelve a medir la velocidad antes de dar una fecha.

## La objeción que merece oírse

Ron Jeffries escribe que quizá inventó los puntos de historia y que, si fue así, ahora lo lamenta. En XP, los equipos primero estimaban las historias en tiempo, luego en «días ideales» que llevaban unos tres días reales cada uno, y después llamaron puntos a esos días. Deplora su mal uso: predecir con ellos «cuándo terminaremos» es en el mejor caso poco fiable, y comparar equipos por velocidad es dañino. Su consejo es abandonar las estimaciones que no aportan valor al equipo ([Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)).

Tómalo como prueba. Si tu equipo puede nombrar una decisión que cambió por un valor en puntos, conserva los puntos. Si no, el problema no es la unidad.

## Pasar un equipo de horas a puntos

1. Elige dos o tres historias terminadas que todos recuerden. Llama 2 a la pequeña y 8 a la grande.
2. Estima las historias nuevas frente a esas, no frente al reloj. La pregunta es «¿más grande que el formulario de inicio de sesión?».
3. No publiques una tabla de conversión. La gente la usará.
4. Mide la velocidad durante varios sprints antes de prometer nada con ella.
5. Deja las horas donde tocan: contratos, facturación, un plan de lanzamiento.

## En Free Planning Poker

La baraja predeterminada de la sala es Fibonacci, junto a Fibonacci modificada, tallas de camiseta y potencias de dos. Si tu equipo estima en horas, define una baraja personalizada como `1 2 4 8 16 24 40`. Una baraja personalizada admite hasta 20 cartas, cada una un número o un nombre corto con su número.

Cada carta tiene un número detrás, y la sala mide la distancia entre dos votos en posiciones de la baraja, no en números. El consenso y el casi consenso funcionan igual si las cartas dicen horas, puntos o tallas.

La sala no calcula la velocidad ni convierte unidades. Al final, el resumen enumera cada tema con su valor final, para copiarlo como Markdown o exportarlo como CSV y llevarlo a tu gestor de tareas.

## Fuentes

Consultadas el 2026-12-09.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
