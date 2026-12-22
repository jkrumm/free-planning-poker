---
title: "Verbindung und Fehler"
description: "Was passiert, wenn das Netz ausfällt oder der Server neu startet, und was jeder Status in der oberen Leiste bedeutet."
published: 2026-12-07
order: 14
feature: errors
questions:
  - question: "Das hat nicht geklappt. Was nun?"
    answer: "Versuche die Aktion noch einmal. Passiert es wieder, lade die Seite neu."
---

Neuladen oder ein kurzer Netzausfall kosten dich nicht deinen Platz. Der Raum verbindet sich von selbst neu und hält einen Platz ohne Verbindung samt Karte zwei Minuten lang frei.

<figure><img src="/docs/img/reconnecting.webp" alt="Ein Raum ohne Verbindung: Ein Banner meldet die verlorene Verbindung und dass Platz und Stimme erhalten bleiben, die obere Leiste zeigt Verbinde neu" width="1280" height="660" loading="lazy" /></figure>

| Status | Was tun |
|-|-|
| **Verbunden** | Nichts |
| **Verbinde** | Kurz warten; bleibt es dabei, hilft der Abschnitt unten |
| **Verbinde neu** | Warten; Platz und Stimme bleiben erhalten, und eine Karte mit **Noch nicht gesendet** wird gesendet, sobald die Verbindung zurück ist |
| **Neustart** | Warten; der Server wird aktualisiert |
| **Veraltet** | **Seite neu laden** wählen |
| **Gesperrt** | Passwort eingeben oder Einladungslink öffnen |
| **Entfernt** | Jemand hat dich entfernt; **Wieder Platz nehmen** |
| **Kein Platz** | Du warst länger weg, als der Raum einen Platz hält; **Wieder Platz nehmen** |

## Wenn es bei Verbinde bleibt

Bleibt die obere Leiste auf **Verbinde** stehen, probiere diese Schritte der Reihe nach.

1. Lade die Seite neu.
2. Versuche ein anderes Netz, zum Beispiel den Hotspot deines Handys.
3. Öffnet sich der Raum dort, blockiert dein erstes Netz WebSockets, die Live-Verbindung, die ein Raum braucht. Bitte eure IT, WebSocket-Verbindungen zu free-planning-poker.com zu erlauben.

## Fehlerberichte

Trifft die Seite auf einen Fehler, meldet sie ihn an den Server. Ein Bericht enthält keinen Namen, keine Stimme, keinen Raum, kein Thema und kein Passwort. Mehr dazu in den [Datenschutzhinweisen](/privacy).
