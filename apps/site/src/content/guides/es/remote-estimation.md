---
title: "Estimación ágil en remoto: cómo hacer la sesión"
description: "Envía los elementos antes, vota en privado, revela a la vez, escucha primero la carta más alta y la más baja y aparca lo confuso. Paso a paso."
published: 2026-12-09
figure: voting
updated: 2026-12-22
questions:
  - question: "¿Seguimos necesitando una videollamada?"
    answer: "Sí. La sala muestra las cartas y el resultado, no la conversación. El motivo de una estimación es la charla sobre la dispersión, y eso necesita voces."
  - question: "¿Se puede votar antes de la reunión?"
    answer: "No de forma fiable. La sala está pensada para una sesión en directo: guarda durante dos minutos un asiento sin conexión, con su carta, y después lo libera."
  - question: "¿Debe estar activada la revelación automática?"
    answer: "Al principio déjala desactivada. Una pestaña oculta durante 30 segundos cuenta como ausente y no frena la cuenta atrás, así que alguien que esté leyendo un ticket en otro sitio puede perderse la votación."
  - question: "¿Cuánto debe durar una sesión?"
    answer: "Poco. Atlassian dice que la mayoría de los equipos necesitan unos 30 minutos para repasar el refinamiento del backlog. Termina a la hora prevista y aparca lo que quede."
---

¿Cómo se hace una sesión de [planning poker](/glossary/planning-poker) en remoto? Comparte los elementos antes de la llamada. Vota en privado y revela a la vez. Escucha primero a quien votó más bajo y a quien votó más alto, y aparca lo que siga sin estar claro tras tres rondas. El orden importa más que la herramienta.

## Antes de la llamada

**Elige los elementos.** Toma lo que el equipo va a trabajar pronto y asegúrate de que el product owner puede responder preguntas sobre cada uno. Envía la lista un día antes, para que nadie lea un ticket por primera vez mientras el resto espera.

**Reserva un hueco corto.** Atlassian dice que la mayoría de los equipos necesitan unos 30 minutos para repasar el [refinamiento](/glossary/backlog-refinement) del backlog ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Termina a la hora prevista y aparca lo que quede.

**Prepara la sala.** Una sala nueva es un clic y no pide cuenta, y el enlace de invitación se copia si el navegador lo permite. Un equipo que vuelve puede reservar un nombre para la sala, que se mantiene seis meses después de la última visita. Una sala nueva está abierta a cualquiera que tenga su enlace o su número. Bloquéala con contraseña si gente externa pudiera dar con el número. El enlace de invitación la lleva entonces, así que envíalo solo al equipo.

**Carga los temas.** Escribe un tema por línea, pega líneas que empiecen por una clave de ticket o arrastra la exportación CSV de Jira, Linear, GitHub o Azure DevOps. La sala guarda hasta 200 temas en espera o en estimación.

**Nombra a dos personas.** Una dirige la sesión y pulsa revelar, otra anota las suposiciones. La sala no tiene dueño, así que cualquier jugador puede revelar, fijar y avanzar.

## Acuérdalo antes del primer elemento

| Pregunta | Una respuesta que funciona |
|-|-|
| ¿Qué significa una carta `?`? | «Todavía no entiendo el elemento». El product owner lo explica y el equipo vota de nuevo. |
| ¿Qué significa la carta de descanso? | El equipo para cinco minutos. |
| ¿Qué es aquí una historia pequeña? | Uno o dos elementos terminados que todos recuerden, para comparar. |
| ¿Qué baraja? | Fibonacci, la predeterminada de la sala, salvo que el equipo tenga motivos para cambiar. |

## Por cada elemento

1. El product owner presenta un elemento.
2. El equipo hace preguntas y acuerda qué significa «terminado».
3. Cada persona que hará el trabajo elige una carta en privado. La carta `?` es una abstención.
4. Revela. Hasta entonces el servidor no envía tu carta a ningún otro navegador.
5. Explican primero quienes votaron más bajo y más alto.
6. Fija un valor o vota de nuevo.
7. Tras tres rondas sin acuerdo, aparca el elemento y anota la pregunta abierta.

Mountain Goat Software describe el mismo ciclo. De una a tres rondas suelen bastar. Más de eso significa que el elemento necesita aclararse, dividirse o que decida el product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Un equipo no necesita un acuerdo perfecto, solo el suficiente para la decisión a la que sirve la estimación.

Deja el elemento a la vista mientras hablas. La sala muestra el tema en la barra de ronda, y el ticket puede estar en otra ventana.

## Qué falla en remoto

La estimación en remoto fracasa cuando la gente hace otras cosas a la vez o cuando una persona convence al equipo de una cifra antes de que el resto haya pensado. Mountain Goat Software pide a quien facilita que deje espacio al desacuerdo silencioso ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Las cartas ocultas hacen la mitad de ese trabajo. La otra mitad es preguntar por su nombre a quien calla.

**Alguien no ha votado.** La tarjeta de votos junto a la mesa nombra a quien falta. A los 20 segundos, en cuanto hay una carta, cualquiera puede darle un toque.

**Alguien se fue a otra pestaña.** Oculta la pestaña de la sala durante 30 segundos y tu asiento se atenúa: cuentas como ausente. Con la revelación automática activada, la cuenta atrás puede empezar sin tu voto. Déjala desactivada si tu equipo lee tickets en otra pestaña. Si la mantienes, elige una espera lo bastante larga para que alguien pueda cancelarla.

**Se cae una conexión.** Una recarga o un corte breve de red mantienen el asiento y la carta durante dos minutos. Pasado ese tiempo, la persona vuelve a tomar asiento.

**Medio equipo está en una oficina.** Los montajes mixtos son el caso difícil. Martin Fowler dice que es muy difícil que las personas satélite sean eficaces cuando la mayoría está en el mismo sitio. Un equipo remoto primero, en el mismo artículo, no tiene subgrupos presenciales ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Que todo el mundo entre desde su propio portátil y con su propia cámara, también las cinco personas que comparten sala. Si no, la oficina puede cerrar la estimación mientras las personas remotas miran.

**El equipo habla varios idiomas.** El enlace no lleva idioma, así que cada persona lee la sala en el suyo: inglés, alemán, español, francés, chino simplificado o portugués de Brasil. Los cuatro últimos figuran como beta hasta que alguien que los hable los haya revisado enteros.

**Alguien está con el móvil.** La sala también funciona ahí. Las cartas quedan al alcance de un pulgar.

## Husos horarios

Una sesión en directo necesita una hora a la que todo el mundo pueda. Si no la hay, una sala compartida no lo arregla. O divides la estimación por regiones, con cada equipo dimensionando sus propios elementos, o dejas que los developers comenten el ticket por escrito y lo cierras en el próximo solape. Ambas opciones son mejores que una sesión con medio equipo dormido.

## Después de la llamada

El resumen enumera cada tema con su valor final, la [dispersión](/glossary/spread), el número de rondas y lo que duraron. Cópialo como Markdown o expórtalo como CSV y lleva los valores a tu gestor de tareas: la sala no escribe en él. Los temas se quedan en la sala, así que lo aparcado sigue ahí la semana que viene.

Si las sesiones se alargan, mira el panel Estadísticas de la sala. Muestra la dispersión típica y el tiempo mediano hasta revelar. Una dispersión amplia en muchos elementos es motivo para revisar cómo se escriben los tickets.

## Fuentes

Consultadas el 2026-12-09.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
