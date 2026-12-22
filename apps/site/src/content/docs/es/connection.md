---
title: "Conexión y errores"
description: "Qué pasa cuando se cae la red o se reinicia el servidor, y qué significa cada estado de la barra superior."
published: 2026-12-07
order: 14
feature: errors
questions:
  - question: "No se ha podido completar. ¿Qué hago?"
    answer: "Repite la acción. Si sigue pasando, recarga la página."
---

Una recarga o un corte breve de red no te cuestan el asiento. La sala se reconecta sola y conserva durante dos minutos un asiento sin conexión, con su carta.

<figure><img src="/docs/img/reconnecting.webp" alt="Una sala que ha perdido la conexión: un aviso dice Conexión perdida, se conservan tu asiento y tu voto, y la barra superior muestra Reconectando" width="1280" height="660" loading="lazy" /></figure>

| Estado | Qué hacer |
|-|-|
| **En línea** | Nada |
| **Conectando** | Espera un momento; si no avanza, mira más abajo |
| **Reconectando** | Espera; se conservan tu asiento y tu voto, y una carta marcada **Aún sin enviar** se envía cuando vuelve la conexión |
| **Reiniciando** | Espera; el servidor se está actualizando |
| **Desactualizada** | Pulsa **Recargar página** |
| **Bloqueada** | Escribe la contraseña o abre el enlace de invitación |
| **Fuera de la sala** | Alguien te ha quitado; **Volver a tomar asiento** |
| **Sin asiento** | Estuviste fuera más de lo que la sala conserva un asiento; **Volver a tomar asiento** |

## Si se queda en Conectando

Si la barra superior se queda en **Conectando**, prueba estos pasos en orden.

1. Recarga la página.
2. Prueba otra red, por ejemplo el punto de acceso de tu móvil.
3. Si allí la sala se abre, tu primera red bloquea los WebSockets, la conexión en vivo que necesita una sala. Pide a tu equipo de informática que permita las conexiones WebSocket a free-planning-poker.com.

## Informes de error

Cuando la página encuentra un error, lo comunica al servidor. Un informe no contiene nombres, votos, sala, tema ni contraseña. Más en las [notas de privacidad](/privacy).
