---
title: "Puntos de historia o horas"
description: "Estima el backlog en puntos de historia, da en horas las fechas fijas y el trabajo facturable, y nunca conviertas unos en otras con una tasa fija. Por qué, y qué hacer."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "¿Se pueden convertir los puntos de historia en horas?"
    answer: "No con una tasa fija, porque entonces la estimación depende de quién hace el trabajo. Para tener una fecha, divide los puntos que quedan entre los puntos que el equipo termina por sprint."
  - question: "¿Scrum exige puntos de historia?"
    answer: "No. La Guía de Scrum de 2020 no los menciona. Dice que los desarrolladores que harán el trabajo son responsables del dimensionamiento, y deja la unidad al equipo."
  - question: "¿Pueden dos equipos comparar su velocidad?"
    answer: "No. Cada equipo calibra su propia escala, así que un 5 en un equipo no es un 5 en otro. La velocidad de un equipo solo dice algo sobre ese equipo."
  - question: "¿Se puede estimar en horas en la sala?"
    answer: "Sí. Crea una baraja propia con los valores en horas que usa tu equipo. Cada carta es un número, o un nombre corto con su número, como 1d=8."
---

¿[Puntos de historia](/glossary/story-points) u horas? Dimensiona el backlog en puntos de historia. Usa horas para una tarea que una persona terminará esta semana, y siempre que haya dinero o una fecha fija en juego. Nunca conviertas unos en otras con una tasa fija.

## La diferencia

| | Puntos de historia | Horas |
|-|-|-|
| La pregunta | ¿Qué tan grande es esto al lado de aquello? | ¿Cuánto tardará esto? |
| Depende de | La escala compartida del equipo | La persona que hace el trabajo |
| Interrupciones | Con el tiempo quedan absorbidas en la [velocidad](/glossary/velocity) | A menudo se olvidan |
| Sirven para | La [planificación del sprint](/glossary/sprint-planning) y el orden del backlog | Fechas límite, presupuestos, trabajo facturable |

La tabla sigue la [comparación de Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Los puntos son un tamaño que el equipo comparte

Un punto de historia representa el esfuerzo de terminar un elemento del backlog: la cantidad de trabajo, su complejidad y el riesgo que tiene ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)). El esfuerzo sigue llevando tiempo. Lo que un punto no es, es un número fijo de horas. Solo importan las proporciones: un 2 es el doble de esfuerzo que un 1, lo tome quien lo tome.

Piensa en dos desarrolladores inventados que dimensionan tres historias. El más nuevo necesita más horas para cada una.

| Historia | Ana, horas | Ben, horas | Equipo, puntos |
|-|-|-|-|
| Formulario de inicio de sesión | 4 | 10 | 1 |
| Restablecer contraseña | 8 | 20 | 2 |
| Inicio de sesión único | 20 | 50 | 5 |

Sus horas nunca coinciden. Su orden sí: restablecer es el doble que el formulario de inicio de sesión, y el inicio de sesión único, cinco veces. Ese orden es lo que un equipo puede votar.

Los puntos no son más precisos. En un experimento de 2022, 102 desarrolladores profesionales fueron asignados al azar a estimar las mismas tareas en puntos o en horas de trabajo. Los puntos fueron menos precisos y tardaron más en obtenerse ([Jørgensen y Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)). Su utilidad está en que el equipo puede declarar un tamaño en común.

## Las horas van dentro de una historia

Una vez dimensionada la historia, quien la toma puede dividirla en tareas y planificarlas en horas para la semana. Ese plan comprueba que la historia cabe en el sprint. Nadie lo suma en un total de la historia ni lo divide en puntos. Si las tareas suman dos semanas, la historia es demasiado grande.

## Por qué una tasa de conversión lo rompe

«Un punto son ocho horas» suena inofensivo. Para un desarrollador rápido un punto pueden ser 2 horas, para un júnior, 8 ([Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Una tasa fija vuelve a hacer depender la estimación de quién hace el trabajo, y un jefe la multiplicará hasta sacar una fecha.

## Las fechas salen de vuestro historial

Los puntos se convierten en fecha a través de la velocidad, los puntos que un equipo termina en un sprint. Divide lo que queda entre tu sprint reciente más rápido y el más lento y di las dos cifras. En un ejemplo inventado quedan 120 puntos y los sprints hicieron entre 17 y 23, así que la respuesta es de seis a ocho sprints. Las reuniones y las interrupciones ya están dentro de ese número.

El pronóstico se apoya en vuestro historial, no en la unidad. Un estudio de 55 proyectos halló que contar historias pronosticaba casi tan bien como sumar puntos, con mucha incertidumbre en ambos casos ([Little y Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)). Si cambia la gente o las historias de referencia, mide de nuevo.

## Cuándo usar horas

- **Alguien paga por hora.** Un cliente que paga por tiempo quiere tiempo.
- **La fecha es fija.** Los presupuestos, los contratos con clientes y los lanzamientos con fecha suelen pedir estimaciones en tiempo, a otro nivel que el dimensionamiento del sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Una sola persona hace el trabajo.** Los puntos existen para salvar distintas velocidades, y aquí no hay nada que salvar.

Si casi todas las historias llevan menos de un día, salta la estimación y cuenta lo que termináis por semana. Scrum tampoco pide puntos: la [Guía de Scrum](https://scrumguides.org/scrum-guide.html) deja la unidad a los desarrolladores que hacen el trabajo.

## Pasar de horas a puntos

1. Elegid dos o tres historias terminadas que todos recuerden. A la pequeña llamadla 2 y a la grande, 8.
2. Estimad las historias nuevas contra esas, no contra un reloj.
3. No publiquéis una tabla de conversión. La gente la usará.
4. Medid la velocidad durante algunos sprints antes de prometer nada con ella.

Ron Jeffries, que quizá inventó los puntos de historia, aconseja abandonar las estimaciones que no aportan valor al equipo ([Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)). Usa eso como prueba: nombra una decisión que haya cambiado por el valor de unos puntos. Si no puedes, la unidad no es tu problema.

## En la sala

Fibonacci es la baraja predeterminada. Un equipo que estima en horas puede crear una propia, como `1 2 4 8 16 24 40`, de hasta 20 cartas. La sala no calcula velocidad ni convierte unidades. Su resumen lista cada tema con su valor final, para copiarlo como Markdown o exportarlo como CSV.

## Fuentes

Leídas el 2026-12-22.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
