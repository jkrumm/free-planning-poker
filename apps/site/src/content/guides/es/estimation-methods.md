---
title: "¿Qué método de estimación usar?"
heading: "¿Qué método de estimación usar: planning poker u otro?"
description: "Planning poker, estimación por afinidad, Magic Estimation, tallas de camiseta y Wideband Delphi: backlog, grupo, tiempo, resultado y pasos."
published: 2026-12-23
updated: 2026-12-23
draft: false
questions:
  - question: "¿Qué método es el más rápido con un backlog grande?"
    answer: "Magic Estimation y la estimación por afinidad recorren muchos elementos en una reunión, porque se colocan en silencio y después solo se discuten unos pocos."
  - question: "¿Se puede combinar el planning poker con otro método?"
    answer: "Sí. Da un tamaño aproximado a todo el backlog con afinidad o Magic Estimation y usa planning poker para lo que llega pronto, se discute, sorprende por grande o es importante."
  - question: "¿Las tallas de camiseta son un método distinto del planning poker?"
    answer: "No necesariamente. Se pueden ordenar elementos por tallas sin cartas, y las tallas también son una baraja para jugar al planning poker."
---

¿Qué método de estimación debería usar un equipo? Usa [planning poker](/glossary/planning-poker) para pocos elementos que necesitan conversación. Cambia cuando el backlog, el grupo, el tiempo o el resultado que buscas pidan uno de otros cuatro: estimación por afinidad si hay demasiados elementos para verlos uno a uno, Magic Estimation para un primer número en 100 o más en una reunión corta, tallas de camiseta para un equipo nuevo en la estimación relativa y Wideband Delphi para un desglose de tareas y un rango antes de aprobar un proyecto.

|Método|Backlog; grupo|Tiempo; resultado|
|-|-|-|
|Planning poker|Pocos elementos que piden discusión; quienes hacen el trabajo|Objetivo de unos 20 elementos por hora; puntos de historia|
|Estimación por afinidad|Demasiados para ir uno a uno; quienes hacen el trabajo|Unos 60 elementos por hora, a veces más de 100; puntos aproximados y una lista para discutir|
|Magic Estimation|De 100 a 200 elementos; el equipo, con el Product Owner mirando|De 10 a 15 minutos anunciados; un lugar en la escala para cada historia|
|Tallas de camiseta|Una primera pasada; sin cifra|Sin cifra; tallas como S, M y L|
|Wideband Delphi|Hasta varias decenas de tareas; moderación, jefatura de proyecto, de 2 a 4 estimadores|Varias reuniones más preparación; lista de tareas y un rango en horas|

Cada cifra tiene su fuente en la sección del método.

## Estimación por afinidad

En la estimación por afinidad, quienes hacen el trabajo ordenan elementos bajo valores de puntos de historia, casi siempre en silencio ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation), fuente de esta sección).

1. Coloca los valores de puntos de historia como columnas, de menor a mayor.
2. Alguien lee brevemente un elemento.
3. Un estimador lo coloca bajo un valor sin hablar.
4. Los demás pueden moverlo una vez, en silencio.
5. Si alguien quiere moverlo por segunda vez, va a la pila de discusión.
6. Estima esa pila con planning poker.

Es preferible al planning poker cuando hay demasiados elementos para estimarlos uno a uno. Un equipo suele llegar a unos 60 elementos por hora, a veces más de 100, frente a un objetivo orientativo de unos 20 con planning poker. Obtienes puntos aproximados y una lista de elementos que requieren atención. El coste es la poca conversación, y las estimaciones suelen ser menos precisas.

## Magic Estimation

En Magic Estimation todos colocan historias en una escala en paralelo. Boris Gloger lo desarrolló a partir de la idea de estimación por afinidad de Lowell Lindstrom. Estos pasos vienen del libro de Gloger, citado en [borisgloger.com](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0) (en alemán).

1. El Product Owner prepara las historias y las reparte por igual.
2. Coloca la escala.
3. En silencio y sin gestos, todos ponen a la vez sus historias en la escala.
4. Después cada uno mueve las historias ajenas con las que no está de acuerdo, las veces que haga falta.
5. El Product Owner marca las historias que no paran de saltar, porque hay que aclararlas.
6. Termina cuando nadie mueve nada.

Es preferible al planning poker cuando un backlog entero de 100 o más elementos necesita un primer número en una reunión corta. Según el [relato de David Campey](https://campey.blogspot.com/2010/09/magic-estimation.html) de una sesión del propio Gloger, Gloger anunció de 10 a 15 minutos para 100 a 200 elementos. El coste es que nadie explica nada mientras dura.

## Tallas de camiseta

Con las [tallas de camiseta](/glossary/t-shirt-sizing) el equipo etiqueta los elementos como S, M, L, etc., comparándolos ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)). Los pasos siguen a [TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/).

1. Acordad un elemento pequeño y uno grande de referencia.
2. Dad una talla a cada elemento.
3. Discutid los elementos en los que no coincidís.

Son preferibles al planning poker cuando un equipo es nuevo en la estimación relativa. El coste es que las tallas no se suman y la XL de una persona no es la de otra. Los equipos lo resuelven poniendo números detrás, por ejemplo M = 5 y L = 10, y más adelante pasan a los números. Las tallas también sirven como baraja dentro del planning poker.

## Wideband Delphi

Wideband Delphi estima tareas en horas a lo largo de varias rondas anónimas con un moderador. Barry Boehm y sus colegas lo desarrollaron a partir del método Delphi a principios de los años 70. Esta sección sigue a Karl Wiegers en tres partes: [quién participa](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/), [las rondas](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/) y [los resultados](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/).

1. El moderador, el jefe de proyecto y otros dos a cuatro estimadores se reúnen para el arranque.
2. Cada estimador lista por su cuenta las tareas y las estima en horas.
3. En la reunión de estimación el moderador muestra las cifras en un gráfico anónimo y cada uno revisa la suya en silencio durante varias rondas.
4. Se para tras cuatro rondas, tras unas dos horas, cuando las cifras están lo bastante cerca o cuando nadie cambia.
5. Unid las tareas y revisadlas en otra reunión.

Es preferible al planning poker cuando un proyecto necesita un desglose y un rango antes de aprobarse y las personas influyentes no deben dirigir la cifra. Obtienes una lista de tareas, supuestos y un rango en horas: la media es el caso previsto, el valor más bajo el mejor y el más alto el peor. Sirve para hasta varias decenas de tareas. El coste son varias reuniones más la preparación.

## Otras técnicas

Siguen la [lista de Parabol](https://www.parabol.co/blog/agile-estimation-techniques/).

- **Estimación de tres puntos.** Pide un valor optimista (O), uno más probable (M) y uno pesimista (P). La media triangular es (O + M + P) / 3; la media beta, (O + 4M + P) / 6.
- **Votación por puntos.** Cada persona pone puntos en las historias, más puntos para más esfuerzo. Oculta los votos hasta que todos terminen, o los primeros puntos anclarán al resto.
- **Sistema de cubos.** Un backlog grande se ordena en cubos de tamaño parecido.
- **#NoEstimates.** Prescinde de las tallas y prevé a partir del trabajo terminado: [¿por qué seguir estimando?](/blog/why-still-estimate)

## Cuándo conviene el planning poker

En el planning poker cada persona elige una carta en secreto, todas se muestran a la vez y el equipo solo discute los desacuerdos. [James Grenning lo describió en 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf): la mayoría de las historias llevaban un minuto más o menos, y sin discusión, advirtió Grenning, las estimaciones pueden perder su sentido.

Es la mejor opción cuando los elementos merecen una discusión cuidadosa ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)). Puedes combinar métodos: primero afinidad o Magic Estimation y después planning poker para lo que llega pronto, se discute, sorprende por grande o es importante.

## Fuentes

Leídas el 2026-12-23.

- [James Grenning: Planning Poker (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Affinity Estimation](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)
- [Mountain Goat Software: Estimating with Tee Shirt Sizes](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [borisgloger: Dynamic Magic Estimation (en alemán)](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)
- [Parabol: 12 agile estimation techniques](https://www.parabol.co/blog/agile-estimation-techniques/) (consultado el 24-12-2026)
- [David Campey: Magic Estimation](https://campey.blogspot.com/2010/09/magic-estimation.html)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 1](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 2](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 3](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)
