---
title: "Cartas de planning poker: barajas"
description: "Fibonacci, tallas de camiseta o potencias de dos: cuándo usar cada baraja."
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: "¿Con qué baraja debe empezar un equipo nuevo?"
    answer: "Con Fibonacci, la predeterminada de la sala. Cámbiala cuando el trabajo lo pida, por ejemplo por tallas de camiseta para una primera pasada aproximada por un backlog."
  - question: "¿Por qué no usar todos los números del 1 al 13?"
    answer: "Porque entonces el equipo discute diferencias pequeñas que no importan para planificar. Atlassian presenta los huecos de los números de Fibonacci como el remedio: se elige entre 5 y 8, y así el equipo no pierde de vista el conjunto."
  - question: "¿Puede un equipo pasar de las tallas de camiseta a los números?"
    answer: "Sí. En la sala cada carta lleva un número detrás de su etiqueta, y las tallas de camiseta se corresponden con los números de Fibonacci, así que el historial y las estadísticas se comparan entre barajas. Toma el número asignado como un rango aproximado y vuelve a votar con números las historias que estés a punto de comprometer."
  - question: "¿Qué significa la carta «?»?"
    answer: "En la sala es una abstención. Acuerda con tu equipo un significado antes de la primera ronda: mira la sección sobre la carta ? y la de descanso."
  - question: "¿Puede un equipo usar sus propios valores?"
    answer: "Sí, la sala admite valores propios. Que la lista sea corta y que todos sepan decir qué representan el valor más pequeño y el más grande."
---

¿Con qué baraja debería estimar tu equipo? Usa [Fibonacci](/glossary/fibonacci-sequence) hasta que tengas un motivo para cambiar. Usa las [tallas de camiseta](/glossary/t-shirt-sizing) para una pasada aproximada por trabajo que nadie ha dimensionado, y pasa a los números en las historias que estés a punto de comprometer.

## Las barajas de la sala

| Baraja | Qué es |
|-|-|
| Fibonacci | La predeterminada |
| Fibonacci modificada | Una variante de Fibonacci |
| Tallas de camiseta | Tallas en lugar de números |
| Potencias de dos | Cada valor es el doble del anterior |
| Propia | Los valores que fije el equipo |

Todas las barajas tienen una carta `?` y una carta de descanso. Cada carta lleva además un número, y las tallas de camiseta se corresponden con los números de Fibonacci, así que el historial se compara entre barajas. La revelación mide la distancia entre dos cartas en posiciones de la baraja, así que el consenso funciona igual con tallas que con números.

¿Tu equipo juega en una misma mesa? [Imprime las cartas](/guides/printable-cards).

## Qué baraja para qué trabajo

**Fibonacci.** Los huecos crecen como crece la incertidumbre: el 1 y el 2 están cerca; el 13 y el 21, lejos. Sin un 6 ni un 7, nadie discute esa diferencia ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Duplicar sin más aparentaría demasiada precisión ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modificada.** Una versión típica dice 0, 1, 2, 3, 5, 8, 13, 20, 40 y 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). A partir del 13 los valores se redondean, porque una historia grande no se puede estimar con tanta precisión ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Úsala cuando la sesión incluya historias grandes.

**Tallas de camiseta.** Sirven para hacerse una idea rápida, no para comprometer un sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Recurre a ellas para un backlog sin estimar, una hoja de ruta o una primera pasada en busca de historias claramente demasiado grandes. Acuerda primero una referencia pequeña y una grande. Las tallas no se suman, así que vuelve a estimar con números las historias cercanas si quieres medir la [velocidad](/glossary/velocity).

**Potencias de dos.** Wikipedia menciona barajas como 1, 2, 4, 8 junto a Fibonacci ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Suben más rápido. Elígelas por una razón que tu equipo pueda explicar.

**Valores propios.** Todos necesitan la misma idea de lo que representa cada valor. Para comprobarlo, saca las cinco últimas historias entregadas con un mismo valor y comenta con el equipo si el esfuerzo fue parecido ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## La carta ? y la de descanso

La carta `?` significa «no entiendo esto lo suficiente para estimarlo». En la sala es una abstención. Una carta de café significa que el equipo necesita un descanso. Decide antes de la primera ronda qué provoca una `?`: una respuesta habitual es una pregunta aclaratoria al product owner. Un valor muy grande indica que la historia es demasiado grande para estimarla, así que divídela ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Elige una baraja para la próxima sesión y mantenla hasta que una historia real no encaje.

## Fuentes

Leídas el 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
