---
title: "¿Cuánto debe durar una ronda de planning poker?"
description: "Ninguna norma fija un tiempo por elemento. Qué dicen las fuentes, un presupuesto de tiempo para probar, adónde van los minutos y cómo medir tus rondas."
published: 2026-12-09
figure: agreement
updated: 2026-12-16
questions:
  - question: "¿Hay un límite de tiempo oficial para el planning poker?"
    answer: "No. La Guía de Scrum acota la planificación del sprint en su conjunto y no fija tiempo para estimar un solo elemento. El planning poker viene de fuera de Scrum."
  - question: "¿Cuántas rondas debe tener un elemento?"
    answer: "Mountain Goat Software dice que de una a tres rondas suelen bastar. Más significa que el elemento necesita aclararse, dividirse o que decida el product owner."
  - question: "¿Debemos usar un temporizador?"
    answer: "Úsalo para cerrar una conversación que ya no aporta información nueva, no para meter prisa con la carta. Un temporizador que corta a la única persona que vio un riesgo cuesta más de lo que ahorra."
  - question: "¿Cuánto debe durar toda la sesión?"
    answer: "Multiplica los elementos por tus minutos habituales por elemento y añade margen para los largos. Si sale más de una hora, yo reservaría una segunda sesión."
---

¿Cuánto debe durar una ronda de planning poker? Ninguna norma lo dice. Como punto de partida, calcula de dos a tres minutos por elemento de media, contando todas las votaciones. Deja que la mayoría acabe en una votación, da a un desacuerdo un máximo de tres y aparca el elemento que pase de cinco o seis minutos.

Esas cifras son mi sugerencia, no una medición. Abajo está lo que sí dicen las fuentes y cómo sacar la cifra de tu equipo.

## Qué dicen las fuentes

James Grenning describió el planning poker en 2002, tras una reunión en la que dos personas sénior discutían mientras el resto dormitaba. Su artículo no fija límite de tiempo ([la historia detrás](https://wingman-sw.com/articles/planning-poker)). Cuenta que, en vez de dedicar 10, 20 o 30 minutos a cada historia, la mayoría de las estimaciones llevaban «un minuto o así» ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)).

La descripción del juego en Wikipedia menciona un reloj de arena como material opcional: quien modera o el product owner puede darle la vuelta, y cuando se agota la conversación para y el equipo vota de nuevo ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

Mountain Goat Software tampoco da minutos. Aconseja acotar la conversación para que un elemento no consuma la sesión entera y dice que de una a tres rondas suelen bastar ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

La Guía de Scrum limita la planificación del sprint a un máximo de ocho horas para un sprint de un mes y dice que suele ser más corta en sprints más cortos. No dice cuánto debe llevar una estimación ([Guía de Scrum](https://scrumguides.org/scrum-guide.html)). Para el refinamiento, Atlassian dice que la mayoría de los equipos necesitan unos 30 minutos para repasarlo, en una reunión antes de cada planificación ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)).

## Adónde van los minutos

La votación es la parte barata: elegir carta lleva segundos cuando el elemento se entiende. Los minutos se van en otras cosas, y cada una tiene su remedio.

- **Leer el elemento por primera vez.** Si medio equipo abre el ticket en la reunión, los primeros minutos son de lectura. Envía la lista un día antes.
- **Preguntas que el product owner no puede responder.** Ninguna discusión sustituye una respuesta que falta. Anota la pregunta, salta el elemento y vuelve a traerlo.
- **Diseñar la solución.** «Podríamos usar una cola» es el inicio de una reunión de diseño. Algo hace falta, porque la estimación depende del enfoque. Cuando las opciones estén nombradas y dimensionadas, para. La elección puede esperar a quien lo construya.
- **Un elemento demasiado grande.** Las cartas se dispersan y cada ronda saca otra parte del trabajo. Eso pide dividir, no hablar más.

## Un presupuesto para probar

Para un elemento, como punto de partida:

| Paso | Tiempo |
|-|-|
| El product owner presenta el elemento | 1 minuto |
| Preguntas y elección de carta | 1 minuto |
| Revelar; si las cartas están cerca, fijar y seguir | 30 segundos |
| Si difieren: explican los extremos y votáis de nuevo | 2 minutos |

Un elemento fácil lleva unos dos minutos y medio. Uno disputado, cuatro y medio hasta la segunda votación, y una tercera lo lleva a unos seis. Después parad: anotad la pregunta abierta, aparcad el elemento y coged el siguiente.

Para la sesión, multiplica. Doce elementos a tres minutos son 36 minutos, así que reserva 45 y deja sitio para los largos. Para 40 elementos, reserva dos sesiones mejor que una tarde larga. Cambia todas estas cifras tras dos sesiones propias.

## Para qué sirve un temporizador

Ayuda con una cosa: la conversación que ha dejado de aportar algo. Permite a cualquiera cerrarla sin resultar brusco.

Es mala herramienta para la votación en sí: quien necesita más tiempo para decidir quizá ha visto algo. En la conversación, la estimación baja puede revelar un atajo y la alta un riesgo oculto. Unos minutos en ello pueden evitar una mala estimación o una sorpresa en el sprint ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)).

Una prueba útil mientras corre el reloj: ¿cambiaría la decisión? Si el product owner ordenaría el elemento igual con un 5 que con un 8, el equipo no necesita resolver cuál es. El mismo artículo pregunta exactamente eso.

En Free Planning Poker el temporizador de ronda es opcional: desactivado, 30, 60 o 120 segundos, fijado para toda la sala y aplicado desde la próxima ronda. Cuando se agota no pasa nada, salvo que la revelación automática esté activada. Entonces empieza una breve cuenta atrás que cualquiera puede cancelar.

Un voto lento no necesita temporizador. A los 20 segundos, una vez que alguien ha votado, la sala nombra a quien falta y puedes darle un toque.

## Mide las tuyas

No tienes que adivinar mucho tiempo. El panel Estadísticas de la sala muestra el tiempo mediano desde el inicio de una ronda hasta su revelación, sobre las rondas jugadas. Es el tiempo hasta que se giran las cartas, no el total por elemento, así que la conversación posterior va aparte. El resumen de la sesión enumera cada tema con su número de rondas y lo que llevaron, y se copia como Markdown o se exporta como CSV.

Míralo tras dos o tres sesiones y hazte dos preguntas:

- **¿Qué elementos necesitaron más rondas?** Relee sus descripciones. Si eran confusas, arregla cómo se escriben los tickets antes de acortar nada.
- **¿Está subiendo la mediana?** Gente nueva, una parte del código desconocida o elementos más grandes pueden causarlo. Averigua cuál antes de añadir una regla.

La meta no es una ronda corta, sino una estimación en la que el equipo confíe, sin hacer perder la mañana a nadie. Si el elemento más largo del día además destapó el mayor riesgo, fue tiempo bien empleado.

Para el método de principio a fin, consulta la [guía de planning poker](/guide).

## Fuentes

Consultadas el 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Wingman Software: Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
