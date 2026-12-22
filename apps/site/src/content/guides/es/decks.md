---
title: "¿Qué baraja de planning poker usar en tu equipo?"
description: "Fibonacci, Fibonacci modificada, tallas de camiseta, potencias de dos o valores propios: para qué sirve cada baraja y cómo se relacionan entre sí."
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: "¿Con qué baraja debe empezar un equipo nuevo?"
    answer: "Con Fibonacci, la predeterminada en la sala. Cambia de baraja cuando el trabajo lo pida, por ejemplo a tallas de camiseta para una primera pasada rápida por un backlog."
  - question: "¿Por qué no usar todos los números del 1 al 13?"
    answer: "Porque entonces el equipo discute diferencias pequeñas que no importan para planificar. Atlassian presenta los huecos de los números de Fibonacci como remedio: la elección es entre 5 y 8, y así el equipo se centra en el conjunto."
  - question: "¿Puede un equipo pasar de las tallas de camiseta a los números?"
    answer: "Sí. En la sala cada carta lleva un número detrás de su etiqueta, y las tallas se corresponden con los números de Fibonacci, así que el historial y las estadísticas se pueden comparar entre barajas. Toma ese número como un rango aproximado y vota de nuevo con números las historias que vayas a comprometer."
  - question: "¿Qué significa la carta ?"
    answer: "En la sala sirve para abstenerse. Acuerda un único significado antes de la primera ronda: mira la sección sobre la carta ? y la de descanso."
  - question: "¿Puede un equipo usar sus propios valores?"
    answer: "Sí, la sala admite valores personalizados. Mantén la lista corta y asegúrate de que todos sepan qué significan el valor más pequeño y el más grande."
---

¿Con qué baraja debería estimar tu equipo? Usa [Fibonacci](/glossary/fibonacci-sequence) hasta que tengas un motivo para cambiar. Usa las [tallas de camiseta](/glossary/t-shirt-sizing) cuando necesites una pasada rápida y aproximada por trabajo que nadie ha dimensionado, y pasa a los números en las historias que vayas a comprometer.

## Las barajas de la sala

Free Planning Poker tiene cinco tipos de baraja:

| Baraja | Qué es |
|-|-|
| Fibonacci | La predeterminada |
| Fibonacci modificada | Una variante de Fibonacci |
| Tallas de camiseta | Tallas en lugar de números |
| Potencias de dos | Cada valor, el doble del anterior |
| Personalizada | Los valores que defina el equipo |

Tres cosas valen para todas:

- Cada baraja tiene una carta `?` y una carta de descanso.
- Cada carta lleva un número detrás de su etiqueta, y las tallas de camiseta se corresponden con los números de Fibonacci. Así se comparan el historial y las estadísticas entre barajas.
- Al revelar, la distancia entre dos cartas se mide en posiciones de la baraja, no en números. Las mismas reglas de consenso y casi consenso sirven para tallas y para números.

## Qué baraja para qué trabajo

**Fibonacci.** Los huecos entre los números crecen, igual que la incertidumbre del trabajo: la diferencia entre 1 y 2 es pequeña y el salto de 13 a 21 es grande. Un equipo que no puede jugar un 6 o un 7 no discute la diferencia y elige 5 u 8 ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Duplicar fingiría demasiada precisión: una tarea de más o menos el doble de esfuerzo que un 5 es algo menos del doble (8) o algo más (13), y «exactamente el doble» sería engañosamente preciso ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modificada.** Mountain Goat Software describe una baraja típica como 0, 1, 2, 3, 5, 8, 13, 20, 40 y 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). A partir del 13 los valores se redondean: un equipo que juega 21 presume de más precisión de la que tiene una estimación de un elemento tan grande ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Úsala cuando la sesión incluya elementos grandes.

**Tallas de camiseta.** TeamRetro lo dice sin rodeos: las tallas de camiseta son para dar forma e ir rápido, no para comprometer un sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Recurre a ellas cuando el trabajo sea temprano y vago: un backlog que nadie ha dimensionado, un roadmap, una primera pasada para localizar lo que es claramente demasiado grande. Acuerda antes una referencia pequeña y una grande, o las tallas se desviarán. TeamRetro señala además que las tallas no se suman (una S más una M no es una L), así que no dan [velocidad](/glossary/velocity), y los puntos de historia sí. Vuelve a estimar con números las historias cercanas.

**Potencias de dos.** Wikipedia menciona, junto a Fibonacci, barajas con una razón fija entre valores, como 1, 2, 4, 8 ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Tienen huecos igual de amplios y una subida más empinada. La misma página defiende Fibonacci frente a duplicar sin más, así que elige potencias de dos por una razón que tu equipo pueda explicar.

**Valores propios.** La sala acepta los valores que le des. Sea cual sea tu elección, el equipo necesita la misma idea de lo que significa cada valor. Atlassian propone una comprobación: recupera las cinco últimas historias entregadas con el mismo valor y comenta si su esfuerzo fue parecido ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## La carta ? y la de descanso

Mountain Goat Software lee las cartas así ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)):

- Un signo de interrogación: «No entiendo esto lo suficiente para estimarlo».
- Un valor muy grande o una carta de infinito: «esto es demasiado grande para estimarlo con utilidad ahora mismo».
- Una carta de café: el equipo necesita un descanso.

En la sala la carta `?` sirve para abstenerse y cada baraja tiene una carta de descanso. Decide con tu equipo qué desencadena un `?`: una pregunta aclaratoria al product owner es una respuesta habitual.

## Fuentes

Consultadas el 2026-11-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
