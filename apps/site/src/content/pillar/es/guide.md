---
title: "Planning Poker online: la guía completa"
heading: "Planning Poker online: cómo jugarlo"
description: "Cómo funciona el planning poker: la ronda paso a paso, las barajas, la dispersión, los equipos remotos y los errores."
published: 2026-11-22
updated: 2026-12-16
verdict: "Se vota en privado, se revela a la vez y se habla de la diferencia."
questions:
  - question: "¿Qué es el planning poker?"
    answer: "Una forma de estimar en equipo: cartas en privado, reveladas a la vez, y conversación sobre la diferencia."
  - question: "¿Por qué Fibonacci?"
    answer: "Los huecos crecen con el tamaño del trabajo, como la incertidumbre."
  - question: "¿Y si los votos están muy separados?"
    answer: "Se explican los extremos y se vota de nuevo. Si persiste, toca aclarar la historia o dividirla."
  - question: "¿Cuándo es una historia demasiado grande?"
    answer: "Cuando nadie sabe qué significa terminarla o no cabe en un sprint."
  - question: "¿Hace falta una cuenta?"
    answer: "En Free Planning Poker no: ni registro ni aviso de cookies."
---

Con el planning poker, o póker de planificación, un equipo hace estimación ágil: cartas en privado, reveladas a la vez, y se habla de la diferencia. La conversación es lo importante; la cifra es un subproducto.

<!-- figure:split -->

También se llama scrum poker. La [Guía de Scrum](https://scrumguides.org/scrum-guide.html) no nombra ningún método: el tamaño lo estiman quienes harán el trabajo.

## De dónde viene

James Grenning cuenta [cómo empezó](https://wingman-sw.com/articles/planning-poker): en 2002, dos personas sénior acaparaban una reunión de XP y los demás dormitaban, así que repartió tarjetas. Su [artículo](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) lo describe: cada programador escribe su estimación sin comentarla y se giran juntas, de 1 a 10 días o infinito. Las historias pasaron de 10 o 30 minutos a uno.

Mike Cohn lo popularizó en [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning) (2005). [Wikipedia](https://en.wikipedia.org/wiki/Planning_poker) lo ve como variante del Wideband Delphi; Grenning lo sacó del brainstorming silencioso.

## Una ronda, paso a paso

1. **Presenta un elemento** el product owner.
2. **Pregunta** hasta saber qué hace falta para terminarlo.
3. **Elige en privado** una carta.
4. **Revela a la vez.**
5. **Habla de los extremos:** primero la carta más baja y la más alta.
6. **Vota de nuevo.**
7. **Anota un valor.**

No hace falta acuerdo perfecto, solo [suficiente para la decisión](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker). Bastan una a tres rondas; si no, aclara, divide o que decida el product owner.

Las cartas ocultas evitan el anclaje: quien oye «es un tres» se acerca a tres. En Free Planning Poker el voto se queda en el servidor hasta revelar.

## Barajas y escalas

Los huecos crecen con el trabajo: [un 2 y un 3 se distinguen; un 20 y un 21, no](https://www.atlassian.com/agile/project-management/estimation).

- **Fibonacci:** 1, 2, 3, 5, 8, 13, 21. La predeterminada.
- **Fibonacci modificada:** 0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100.
- **Tallas de camiseta:** XS a XXL, para una primera pasada.
- **Potencias de dos:** de 1 a 64.
- **Personalizada:** tus valores.

Todas tienen una carta `?` y una de descanso. Fibonacci ofrece [5 u 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points) en vez de discutir 6 o 7; el doble de un 5 es [un 8 o un 13](https://en.wikipedia.org/wiki/Planning_poker). Cambiar de escala pierde el historial.

## Puntos de historia, y por qué no horas

Un punto mide el [esfuerzo de un elemento frente a otro](https://www.mountaingoatsoftware.com/blog/what-are-story-points): trabajo, complejidad y riesgo. Cada persona tarda distinto, pero coinciden en que algo es el doble de grande. Con «un punto son ocho horas», [se pierde la estimación relativa](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

| Puntos de historia | Suele significar |
|-|-|
| 1 | Cambio ya hecho muchas veces |
| 2 | Rutina con algunos sitios más |
| 3 | Pasos claros, con cuidado |
| 5 | Dudas sobre cómo hacerlo |
| 8 | Grande, con riesgo real |
| 13 | Quizá convenga dividirlo |
| 21 | Divídelo antes del sprint |

La fecha sale de la velocidad, mejor como rango. Las horas sirven donde [hay dinero o una fecha fija](https://www.atlassian.com/agile/project-management/estimation). Ron Jeffries, que [quizá inventó los puntos y lo lamenta](https://ronjeffries.com/articles/019-01ff/story-points/Index.html), aconseja abandonar las estimaciones que no aportan.

## Qué significa una dispersión

La dispersión va de la carta más baja a la más alta. Amplia, el equipo no ve el mismo trabajo, y eso vale más que la media.

- **Carta alta:** trabajo oculto, como una migración.
- **Carta baja:** quizá un atajo.
- **`?`:** no está listo.

No promedies: poner 8 entre 5 y 13 [tira el desacuerdo](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker). La sala muestra la media junto a las cartas; lee antes la tarjeta de resultado, que marca la más baja y la más alta.

<!-- figure:spread -->

## Planning poker en remoto

La ronda es igual, pero no ves quién se pierde.

- **Envía los elementos antes.**
- **Mantén una llamada de voz.**
- **Acota el tiempo.**
- **Pregunta por su nombre a quien calla.**

Abre una sala y envía el enlace; vale un portátil o un móvil. Importa el CSV de Jira, Linear, GitHub o Azure DevOps y copia los resultados como Markdown o CSV.

## Planning poker con un equipo grande

Con más de diez personas, divide el equipo: la [Guía de Scrum](https://scrumguides.org/scrum-guide.html) recomienda varios equipos con un backlog común. Si deben estimar juntos:

- **Votan quienes hacen el trabajo;** el resto [opina](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating).
- **Pesa más quien conoce el código** [que la mayoría](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating).
- **Nombra quién revela.**
- **Escucha solo los extremos.**

Una sala admite 30 jugadores, y los espectadores no bloquean.

## Antipatrones del planning poker

- **Decir una cifra antes de revelar:** ancla a todos.
- **Hacer la media de un desacuerdo:** no se aprende nada.
- **Votar hasta agotarse:** deja el elemento pendiente.
- **Estimar lo que no está listo:** parece planificado y no lo está.
- **El product owner empujando a la baja:** decide qué se hace, no su tamaño.
- **Convertir puntos en horas.**
- **Comparar equipos por velocidad:** cada escala es distinta.
- **Estimarlo todo:** si nadie decide nada con la cifra, sáltatelo.

## ¿Funciona?

La evidencia es modesta. En un [estudio de 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), las estimaciones con planning poker fueron más precisas y menos optimistas que la media de las individuales, aunque expertos en solitario lograron algo parecido. Esas tareas llevaron además más esfuerzo: sus cambios eran más complejos, quizá por lo que destapó la conversación.

## Fuentes

Consultadas el 2026-12-09.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Why the whole team should participate when estimating](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
