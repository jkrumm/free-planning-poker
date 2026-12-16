---
title: "Anclaje"
description: "El anclaje es el sesgo por el que la primera cifra que oye un grupo arrastra las estimaciones posteriores; el planning poker oculta las cartas para evitarlo."
published: 2026-11-22
figure: voting
updated: 2026-12-16
guide: large-rooms
related: [planning-poker, re-vote]
---

El anclaje es el sesgo por el que una cifra escuchada antes arrastra las estimaciones posteriores, aunque tenga poco que ver con la pregunta. Amos Tversky y Daniel Kahneman lo describieron en 1974. En uno de sus estudios, los participantes veían una ruleta detenerse en el 10 o en el 65 y luego estimaban el porcentaje de países africanos en las Naciones Unidas. El grupo que vio el 10 estimó de media un 25 %; el que vio el 65, un 45 %.

Las reuniones de estimación están llenas de cifras así. Alguien dice «esta es rápida, quizá un 3», y todos los demás pasan a comparar su respuesta con ese 3. El planning poker lo evita haciendo que cada persona elija una carta en privado y que todas se revelen a la vez, de modo que cada estimación se forma antes de que se vea ninguna otra. Lo mismo vale para la conversación previa a la votación: pregunta por el alcance y los riesgos, y no menciones tamaños.

## Ejemplo

Un equipo mira una historia para añadir pagos con tarjeta. Si la persona desarrolladora con más experiencia empieza con «más o menos un 5», el resto tiende a quedarse cerca del 5. Con las cartas ocultas, las mismas cinco personas muestran 3, 5, 5, 8 y 13. El 13 es de alguien que sabe que el proveedor de pagos necesita un webhook nuevo, y eso sale a la luz antes de que cueste un sprint.

## En la sala

Free Planning Poker guarda cada voto en el servidor hasta que se revela. Hasta entonces, los demás asientos solo ven que has votado, así que ningún valor llega antes a otro navegador, ni siquiera en la pestaña de red. Una sala con revelación automática da la vuelta a las cartas tras una breve cuenta atrás cuando la última persona ha votado.

## Fuentes

Consultadas el 2026-12-09.

- [Wikipedia: Anchoring effect](https://en.wikipedia.org/wiki/Anchoring_effect)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/planning-poker)
