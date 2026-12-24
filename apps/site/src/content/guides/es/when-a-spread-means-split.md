---
title: "Cuándo dividir una historia de usuario"
description: "Tres señales para dividir una historia en vez de volver a votar."
published: 2026-11-22
figure: split
updated: 2026-12-22
questions:
  - question: "¿Qué significa en la sala que no hay acuerdo?"
    answer: "Que las cartas están más separadas que dos cartas vecinas de la baraja. La línea de resumen dice entonces «Sin acuerdo: de 3 a 13», y la tarjeta de resultado nombra el asiento más bajo y el más alto. Describe los votos. Dividir o no la historia lo decide el equipo."
  - question: "¿Cuántas votaciones son demasiadas?"
    answer: "Normalmente basta una segunda votación después de que hayan hablado los dos extremos. Si tras la tercera el equipo sigue separado, la historia hay que aclararla o dividirla, o la decide el product owner."
  - question: "¿Deberíamos quedarnos con la media?"
    answer: "No. Una media parece eficiente y esconde el desacuerdo, que es información sobre la historia. Con una baraja de números, la sala muestra la media en el centro de la mesa, junto a las cartas."
  - question: "¿Quién explica primero cuando las cartas difieren?"
    answer: "Quienes jugaron la carta más baja y la más alta. La sala nombra a ambos en el resultado. La estimación alta suele señalar trabajo o riesgo ocultos, y la baja, un atajo que los demás no vieron."
  - question: "¿Y si la dispersión son solo dos cartas vecinas?"
    answer: "La sala lo llama casi consenso. Un equipo necesita acuerdo suficiente para la decisión a la que sirve la estimación, no cartas idénticas. Elige un valor final en Decidir o vota de nuevo."
---

¿Cuándo debe un equipo dividir una historia en lugar de votarla de nuevo? Divídela cuando quienes votaron más bajo y más alto describan cantidades de trabajo distintas, cuando una [segunda votación](/glossary/re-vote) los deje separados o cuando la estimación supere el tamaño máximo que tu equipo compromete.

## Qué muestra la sala al revelar

Tras dar la vuelta a las cartas, una línea de resumen dice cuál de tres cosas ha pasado:

- **[Consenso](/glossary/consensus).** Todas las cartas coinciden, y ese valor pasa a ser el valor final del tema.
- **Casi consenso.** Las cartas están en posiciones vecinas de la baraja.
- **Sin acuerdo.** Las cartas están más separadas. La línea dice «Sin acuerdo: de 3 a 13», y la tarjeta de resultado nombra los dos extremos: «Voto más bajo: Anna; más alto: Ben».

La distancia se cuenta en posiciones de la baraja, así que también vale para las [tallas de camiseta](/glossary/t-shirt-sizing). La falta de acuerdo describe los votos, no la historia: dividirla o no es cosa del equipo. **Decidir**, debajo de la mesa, ofrece hasta tres cartas entre la mediana y la media, y con un clic queda fijado el valor. **Votar de nuevo** conserva el tema y retira las cartas.

## Tres señales de que la historia es demasiado grande

**Los dos extremos describen trabajos distintos.** Pide a ambos que lo expliquen. La carta alta suele revelar trabajo o riesgo ocultos; la baja, un atajo ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Si la explicación de quien votó más alto incluye una parte que quien votó más bajo no contaba, es probable que la historia contenga dos.

**Los votos no convergen.** En la sala, volver a votar cuesta poco, pero una tercera votación rara vez aporta algo. Una historia que aún divide al equipo necesita aclararse, dividirse o que decida el product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**La estimación supera tu límite.** Refinar significa dividir los elementos del backlog en otros más pequeños y precisos, y los desarrolladores que hacen el trabajo son responsables de estimar su tamaño ([Guía de Scrum](https://scrumguides.org/scrum-guide.html)). Fija un tamaño máximo y divide lo que lo supere. Una historia tan grande rara vez cabe entera en un sprint.

## Formas de dividirla

Corta por algo que el usuario pueda ver, no por las capas del código. Estos patrones vienen de la [guía de Humanizing Work](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/):

- **Pasos del flujo.** Entrega primero una franja fina de todo el flujo y añade después los pasos intermedios.
- **Operaciones.** Una historia sobre «gestionar» algo suele incluir crear, editar y borrar.
- **Reglas o datos.** Primero una regla o un tipo de datos, el resto como historias propias.
- **Simple y complejo.** Construye la versión más simple y convierte cada variante en su propia historia.
- **Spike.** Si nadie sabe cómo construirlo, investiga antes con un tiempo límite. La guía lo considera el último recurso.

## Después de decidir

Si divides la historia, pega las historias más pequeñas en la sala como temas, una por línea, y estímalas una a una. Si se queda entera, decide un valor en **Decidir**. No recurras a la media: parece eficiente y esconde el desacuerdo, que es información ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Una pregunta aclaratoria o una decisión de producto también desatascan una ronda, así que prueba eso antes. Dividir es para cuando la historia contiene dos trabajos. Si no puedes nombrar ninguna de las dos mitades, el equipo todavía no sabe suficiente: anota lo que falta y pasa a la siguiente historia.

## Fuentes

Leídas el 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (consultado el 24-12-2026)
