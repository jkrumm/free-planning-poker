---
title: "Planning poker en remoto: paso a paso"
description: "Estimación a distancia: antes, durante y después de la llamada."
published: 2026-12-09
figure: voting
updated: 2026-12-22
questions:
  - question: "¿Seguimos necesitando una videollamada?"
    answer: "Sí. La sala muestra las cartas y el resultado, no la conversación. La razón de una estimación está en la discusión sobre la dispersión, y para eso hacen falta voces."
  - question: "¿Se puede votar antes de la reunión?"
    answer: "No de forma fiable. La sala está pensada para una sesión en directo: mantiene un asiento sin conexión, con su carta, durante dos minutos y después lo libera."
  - question: "¿Debe estar activada la revelación automática?"
    answer: "Al principio, déjala desactivada. Una pestaña oculta durante 30 segundos cuenta como ausente y no retrasa la cuenta atrás, así que quien esté leyendo un ticket en otra parte puede quedarse sin votar."
  - question: "¿Cuánto debe durar una sesión?"
    answer: "Poco y con tiempo fijado. Atlassian propone dos horas para la primera sesión de refinamiento y una para cada una de las siguientes. Termina a la hora reservada y aparca lo que quede."
---

¿Cómo se hace una sesión de [planning poker](/glossary/planning-poker) en remoto? Comparte las historias antes de la llamada. Vota en privado y revela a la vez. Escucha primero a quien votó más bajo y a quien votó más alto, y aparca lo que siga sin estar claro tras una segunda votación.

## Antes de la llamada

**Elige las historias.** Toma lo que el equipo hará pronto, asegúrate de que el product owner pueda responder preguntas sobre cada una y envía la lista con un día de antelación.

**Reserva un hueco fijo.** Con una hora basta después de la primera [sesión de refinamiento](/glossary/backlog-refinement), que puede necesitar dos ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Termina a la hora reservada y aparca lo que quede.

**Prepara la sala.** Una sala nueva no necesita cuenta. Un equipo habitual puede reservar un nombre, que se conserva seis meses después de la última visita. Cualquiera con el enlace o el número puede entrar, así que bloquea la sala con una contraseña si alguien de fuera pudiera encontrarla, y envía ese enlace de invitación solo al equipo.

**Carga los temas.** Escribe uno por línea, pega líneas que empiecen por la clave de un ticket o suelta una exportación CSV de Jira, Linear, GitHub o Azure DevOps. La sala admite hasta 200 temas abiertos.

**Nombra a dos personas.** Una dirige la sesión y pulsa revelar; la otra apunta las suposiciones.

## Acuérdalo antes de empezar

| Pregunta | Una respuesta práctica |
|-|-|
| ¿Qué significa una carta `?`? | «Todavía no entiendo la historia». El product owner la explica y el equipo vota de nuevo. |
| ¿Qué significa la carta de descanso? | El equipo para cinco minutos. |
| ¿Qué es aquí una historia pequeña? | Una o dos historias terminadas que todos recuerden. |
| ¿Qué baraja? | Fibonacci, salvo que el equipo tenga un motivo para cambiar. |

## Por cada historia

1. El product owner presenta una historia.
2. El equipo pregunta y acuerda qué significa «terminada».
3. Cada persona que hará el trabajo elige una carta en privado.
4. Revela. Hasta entonces, el servidor no envía tu carta a ningún otro navegador.
5. Explican primero quienes votaron más bajo y más alto.
6. Decide un valor o vota de nuevo.
7. ¿Sigue sin haber acuerdo? Aparca la historia y anota la pregunta abierta.

Busca el acuerdo suficiente para tomar la decisión a la que sirve la estimación, no cartas idénticas. La sala muestra el tema en la barra de la ronda, y el ticket puede quedarse abierto en una segunda ventana.

## Qué falla en remoto

La gente hace varias cosas a la vez, o una persona convence al equipo de un número antes de que los demás hayan pensado. Las cartas ocultas resuelven la mitad. La otra mitad es dejar sitio al desacuerdo silencioso ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): pregunta por su nombre a quien no habla.

**Alguien no ha votado.** La tarjeta de votos, junto a la mesa, nombra a quien falta. Pasados 20 segundos, cuando ya hay una carta, cualquiera puede darle un toque.

**Alguien cambió de pestaña.** Una pestaña oculta durante 30 segundos cuenta como ausente, y la revelación automática puede empezar sin ese voto. Déjala desactivada si tu equipo lee tickets en otra pestaña.

**Se corta una conexión.** Una recarga o un corte breve de red conservan el asiento y la carta durante dos minutos.

**Medio equipo está en la misma oficina.** Es muy difícil que quienes trabajan en remoto rindan bien cuando la mayoría comparte oficina ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Que todos entren desde su propio portátil y cámara, también las cinco personas de la misma sala de reuniones.

**El equipo habla varios idiomas.** Cada persona lee la sala en el suyo: inglés, alemán, español, francés, chino simplificado o portugués de Brasil. Los cuatro últimos están marcados como beta hasta que los lea un hablante.

**Alguien está con el móvil.** La sala también funciona ahí.

## Husos horarios

Una sesión en directo necesita una hora a la que puedan todos. Si no la hay, reparte la estimación por regiones, con cada equipo estimando sus propias historias, o deja que los desarrolladores comenten el ticket por escrito y que se decida en el siguiente solape.

## Después de la llamada

El resumen enumera cada tema con su valor, [dispersión](/glossary/spread), rondas y duración. Cópialo como Markdown o expórtalo como CSV a tu gestor de tareas: la sala no escribe en él. Los temas se quedan en la sala, así que una historia aparcada seguirá ahí la semana que viene.

Si las sesiones se alargan, mira en el panel de estadísticas de la sala la dispersión típica y la mediana del tiempo hasta revelar. Una dispersión amplia en muchas historias apunta a cómo se escriben los tickets, no a la llamada.

## Fuentes

Leídas el 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
