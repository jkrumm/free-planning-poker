---
title: "Planning Poker online: la guía completa"
heading: "Planning Poker online: cómo jugarlo"
description: "Cómo funciona el planning poker en ocho capítulos cortos: prueba una ronda, descubre por qué las cartas van boca abajo y empieza."
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: "¿Qué es el planning poker?"
    answer: "Una forma de estimar trabajo en equipo. Cada persona elige una carta en privado, todas se descubren a la vez y quienes tienen la más baja y la más alta lo explican antes de volver a votar."
  - question: "¿Por qué las cartas siguen la sucesión de Fibonacci?"
    answer: "Los saltos crecen con el tamaño del trabajo, igual que la incertidumbre. Nadie tiene que elegir entre un 6 y un 7."
  - question: "¿Qué hacemos cuando los votos están muy separados?"
    answer: "Pide a la carta más baja y a la más alta que lo expliquen y volved a votar. Tras tres rondas, aclarad la historia o divididla."
  - question: "¿Cuándo es una historia demasiado grande para estimarla?"
    answer: "Cuando nadie sabe decir qué significa terminarla o no cabe en un sprint. Divididla y estimad las partes."
  - question: "¿Todo el mundo necesita una cuenta para estimar?"
    answer: "En Free Planning Poker no. Abre una sala y comparte el enlace. Tampoco hay aviso de cookies."
---

## Prueba una ronda

El planning poker, también llamado scrum poker, es una forma de que un equipo estime el trabajo junto. La historia de esta mesa es «Checkout: pagar con una tarjeta guardada». Mara, Pål y Friederike-Charlotte, a quien llaman Friederike, ya han puesto una carta. Elige la tuya.

<!-- stage:try -->

En nuestras salas, la mitad de las rondas llega a la revelación en menos de {{median}} segundos.

## Cómo va una ronda

Esta es la misma historia con todo el equipo de siete.

### Una historia sobre la mesa

El product owner lee la historia en voz alta y explica por qué la quieren los clientes. El equipo pregunta hasta que todos saben qué significa terminada.

### Cada uno elige en privado

Estiman siete personas, porque son [quienes harán el trabajo](https://scrumguides.org/scrum-guide.html). Cada una pone una carta boca abajo y se guarda el número.

### Todas las cartas se descubren a la vez

3, 5, 5, 5, 8, 8 y 13. Seis personas ven un trabajo normal. Pål ve algo mucho más grande.

### La más baja y la más alta lo explican

Pål cree que el equipo tiene que guardar los números de tarjeta. Friederike sabe que de eso se encarga el proveedor de pagos. El product owner lo confirma.

### El equipo vota de nuevo

Ahora los siete eligen un 5. Alguien lo apunta y lee la siguiente historia.

<!-- stage:round -->

Para una historia suelen bastar [de una a tres votaciones](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

## Por qué las cartas van boca abajo

Imagina que Mara hubiera dicho «esto es un cinco» antes de que nadie eligiera. Cambia a esa ronda y mira las cartas.

Friederike sube al 5 y Pål baja al 8. El equipo parece casi de acuerdo y nadie pregunta quién guarda los números de tarjeta.

<!-- stage:hidden -->

Este efecto se llama anclaje. En un experimento de 1974 se hizo girar una rueda de la fortuna delante de las personas, que después estimaron qué porcentaje de los países de las Naciones Unidas son africanos. [El número de la rueda arrastró sus respuestas](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf), aunque no tenía nada que ver con la pregunta.

<!-- stage:wheel -->

En Free Planning Poker tu carta se queda en el servidor hasta la revelación, así que ningún otro navegador puede enseñarla antes.

## Qué te dice la dispersión

La dispersión es la distancia entre la carta más baja y la más alta. Hay tres formas que se repiten una y otra vez.

### Muy juntas

**Apunta una.** Todos ven más o menos el mismo trabajo. Quedaos con una de las dos cartas y pasad a la siguiente historia.

### Un caso aparte

**Deja que esa persona lo explique.** Sabe algo que las demás pasaron por alto, o al revés. Después, votad otra vez.

### Dos bandos

**Preguntad qué incluyó cada lado.** El equipo está estimando dos historias distintas. Aclarad cuál es, o divididla.

<!-- stage:shapes -->

La media esconde todo esto. Entre un 5 y un 13, un 8 parece justo y [nadie averigua por qué estaban tan separados](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

El acuerdo total es raro, y más raro en un equipo grande. Lo hemos contado en {{rounds}} rondas en nuestras salas.

<!-- stage:agreement -->

Con entre siete y nueve votantes, como en el equipo de arriba, todos eligieron la misma carta en el {{agree-7}} de las rondas.

## Qué cartas usar

Empezad con Fibonacci ({{deck-fibonacci}}), la baraja por defecto en nuestras salas, salvo que vuestro equipo ya tenga una escala que le gusta. Los números se separan más cuanto mayor es el trabajo, porque [un 2 y un 3 se distinguen fácilmente y un 20 y un 21 no](https://www.atlassian.com/agile/project-management/estimation).

<!-- stage:cards -->

### Fibonacci modificada

Números más redondos arriba, para sesiones con ideas grandes y tempranas.

{{deck-modified-fibonacci}}

### Potencias de dos

Cada carta es el doble de la anterior.

{{deck-powers-of-two}}

### Tallas de camiseta

Sin números. Sirve para un primer repaso de un backlog largo.

{{deck-t-shirt}}

<!-- stage:decks -->

Todas las barajas tienen además un ? para «todavía no lo sé» y una taza de café para un descanso.

## Puntos, horas, fechas

Un punto de historia dice cuánto de grande es una historia al lado de otra. Abarca [la cantidad de trabajo, su complejidad y cuánto se desconoce](https://www.mountaingoatsoftware.com/blog/what-are-story-points). Una compañera nueva tarda más en la tarjeta guardada que Mara, y las dos pueden decir que es mayor que un formulario de inicio de sesión.

Esta tabla es un punto de partida. Cambiad cada línea por una historia que el equipo ya haya terminado.

| Puntos de historia | Lo que suele significar |
|-|-|
| 1 | Lo has hecho muchas veces, en un solo sitio |
| 2 | Rutina, con algún sitio más que tocar |
| 3 | Pasos claros que piden algo de cuidado |
| 5 | Aún hay que averiguar cómo hacer una parte |
| 8 | Un trozo grande con un riesgo de verdad |
| 13 | Tan grande o confusa que conviene intentar dividirla |
| 21 | No cabe en un sprint: divídela primero |

<!-- stage:points -->

La gente pedirá una fecha. Sumad los puntos que quedan y divididlos entre lo que el equipo terminó en sus últimos sprints. El más lento y el más rápido dan un intervalo.

Los contratos y las fechas fijas de lanzamiento [siguen pidiendo horas](https://www.atlassian.com/agile/project-management/estimation). Fijar un número de horas por punto no ayuda: [los puntos dejan de ser una comparación](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

<!-- stage:dates -->

Da el intervalo como respuesta y actualízalo después de cada sprint.

## Cuando sale mal

Ocho frases de reuniones de estimación y qué hacer cuando oigas una.

| Lo que oyes | Qué hacer |
|-|-|
| «Esto es un cinco, ¿no?» | Primero las cartas. Los números se dicen tras la revelación. |
| «Hagamos la media y ya.» | Escuchad la carta más baja y la más alta y votad otra vez. |
| «Vale, yo también pongo el 8.» | Parad de votar. Apuntad la pregunta abierta y aparcad la historia. |
| «No tengo ni idea de qué es esto.» | Dejadla fuera hoy. El product owner la aclara antes. |
| «¿No puede ser un tres?» | El product owner decide qué se construye. Quienes lo construyen deciden cuánto de grande es. |
| «¿Y cuántas horas es un 5?» | Nombra una historia terminada que fue un 5. |
| «El otro equipo hace 40 puntos.» | Cada equipo tiene su escala. Compara la tuya con vuestros últimos sprints. |
| «Necesitamos un número en cada ticket.» | Estimad lo que alguien vaya a usar para planificar y saltaos el resto. |

<!-- stage:phrases -->

Si oyes la misma frase cada semana, llévala a la retrospectiva.

## Tu primera sesión

Cinco historias y media hora bastan para empezar. Copia esta hoja en la convocatoria.

**Antes**

- Elegid cinco historias que puedan empezar pronto
- Enviadlas al equipo un día antes
- Acordad una historia terminada que fue un 3
- Abrid una sala y compartid el enlace

**Para cada historia**

- Leedla en voz alta y responded preguntas
- Cada persona elige una carta sin decir el número
- Descubrid todas las cartas a la vez
- La más baja y la más alta lo explican
- Votad otra vez y apuntad el número

**Cuando os atascáis**

- Tres votaciones y seguís separados: aparcad la historia
- Dos bandos: dividid la historia
- Un signo de interrogación: preguntad al product owner
- Se acabó el tiempo: parad, lo demás puede esperar

<!-- stage:sheet -->

### En una llamada

Mantén un canal de voz abierto: las cartas muestran que no estáis de acuerdo y la gente dice por qué. Pregunta por su nombre a quienes hablan poco.

### Más de diez personas

La Guía de Scrum describe un equipo de [normalmente 10 personas o menos](https://scrumguides.org/scrum-guide.html), así que preguntaos si dos equipos podrían estimar por separado. Si no, votan quienes hacen el trabajo y los demás miran. En una sala caben 30 jugadores.

<!-- stage:notes -->

## Contexto

### De dónde viene

- **2002:** James Grenning está en una reunión de planificación en American Fork, Utah. Dos veteranos debaten, los demás dormitan y [reparte fichas](https://wingman-sw.com/articles/planning-poker). [Su artículo](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) describe el juego.
- **2005:** Mike Cohn publica [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), con un capítulo sobre puntos de historia.
- **2008:** Investigadores prueban el planning poker en un proyecto de software real.
- **Desde entonces:** Ron Jeffries escribe que [quizá inventó los puntos de historia, y ahora lo lamenta](https://ronjeffries.com/articles/019-01ff/story-points/Index.html).

### ¿Funciona?

En [el estudio de 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), la mitad de las tareas de un proyecto se estimaron con planning poker. Los números acordados por el equipo fueron más precisos que la media de los números que daba cada uno por su cuenta. Los expertos que estimaron otras tareas solos lo hicieron más o menos igual de bien.

### Fuentes

Leídas el 2026-12-22.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky and Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
