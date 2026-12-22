---
title: "Remote schätzen: Wie läuft eine Planning-Poker-Sitzung ab?"
description: "Storys vorab schicken, verdeckt abstimmen, gleichzeitig aufdecken, zuerst Höchste und Niedrigste hören, Unklares parken. Remote Planning Poker Schritt für Schritt."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: "Brauchen wir trotzdem einen Videocall?"
    answer: "Ja. Der Raum zeigt die Karten und das Ergebnis, nicht das Gespräch. Der Grund für eine Schätzung ist die Diskussion über die Streuung, und die braucht Stimmen."
  - question: "Können Leute vor dem Meeting abstimmen?"
    answer: "Nicht verlässlich. Der Raum ist für eine Live-Sitzung gebaut: Er hält einen Platz ohne Verbindung samt Karte zwei Minuten lang und gibt ihn dann auf."
  - question: "Sollte das automatische Aufdecken an sein?"
    answer: "Lass es zu Beginn aus. Ein Tab, der seit 30 Sekunden verborgen ist, gilt als abwesend und hält den Countdown nicht auf, wer also anderswo ein Ticket liest, kann die Abstimmung verpassen."
  - question: "Wie lang sollte eine Sitzung sein?"
    answer: "Kurz und mit Timebox. Atlassian schlägt zwei Stunden für eine erste Refinement-Sitzung und eine Stunde für jede weitere vor. Hört zur gebuchten Zeit auf und parkt den Rest."
---

Wie läuft eine [Planning-Poker](/glossary/planning-poker)-Sitzung remote ab? Teile die Storys vor dem Call. Stimmt verdeckt ab und deckt gleichzeitig auf. Hört zuerst die niedrigste und die höchste Stimme und parkt, was nach einer zweiten Abstimmung noch unklar ist.

## Vor dem Call

**Wähle die Storys.** Nimm, woran das Team bald arbeitet, stell sicher, dass der Product Owner zu jeder Fragen beantworten kann, und schick die Liste einen Tag vorher.

**Buche einen festen Termin.** Nach der ersten [Refinement-Sitzung](/glossary/backlog-refinement), die zwei Stunden brauchen kann, reicht eine Stunde ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Hört zur gebuchten Zeit auf und parkt den Rest.

**Richte den Raum ein.** Ein neuer Raum braucht kein Konto. Ein wiederkehrendes Team kann einen Namen buchen, der ihm sechs Monate nach dem letzten Besuch erhalten bleibt. Alle mit Link oder Nummer können beitreten, sperr den Raum also mit einem Passwort, wenn Außenstehende ihn finden könnten, und schick diesen Einladungslink nur an das Team.

**Lade die Themen.** Tippe eins pro Zeile, füge Zeilen ein, die mit einem Ticket-Key beginnen, oder zieh einen CSV-Export aus Jira, Linear, GitHub oder Azure DevOps hinein. Der Raum fasst bis zu 200 offene Themen.

**Benenne zwei Personen.** Eine leitet die Sitzung und deckt auf, eine schreibt die Annahmen mit.

## Vor dem ersten Thema klären

| Frage | Eine brauchbare Antwort |
|-|-|
| Was bedeutet eine `?`-Karte? | „Ich verstehe die Story noch nicht.“ Der Product Owner erklärt, dann stimmt das Team neu ab. |
| Was bedeutet die Pausenkarte? | Das Team macht fünf Minuten Pause. |
| Was ist hier eine kleine Story? | Ein oder zwei fertige Storys, an die sich alle erinnern. |
| Welcher Kartensatz? | Fibonacci, außer das Team hat einen Grund zum Wechseln. |

## Pro Thema

1. Der Product Owner stellt eine Story vor.
2. Das Team fragt nach und klärt, was „fertig“ heißt.
3. Alle, die die Arbeit machen, wählen verdeckt eine Karte.
4. Aufdecken. Bis dahin schickt der Server deine Karte an keinen anderen Browser.
5. Die niedrigste und die höchste Stimme erklären zuerst.
6. Entscheidet einen Wert oder stimmt neu ab.
7. Immer noch auseinander? Parkt die Story und schreibt die offene Frage auf.

Zielt auf genug Einigkeit für die Entscheidung, für die die Schätzung da ist, nicht auf identische Karten. Der Raum zeigt das Thema in der Rundenleiste, und das Ticket kann in einem zweiten Fenster liegen.

## Was remote schiefgeht

Leute machen nebenbei anderes, oder eine Person redet das Team in eine Zahl, bevor die anderen nachgedacht haben. Verdeckte Karten lösen die Hälfte davon. Die andere Hälfte ist, leisem Widerspruch Raum zu geben ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): Frag die stille Person beim Namen.

**Jemand hat nicht abgestimmt.** Die Stimmenkarte neben dem Tisch nennt, wer fehlt. Nach 20 Sekunden, sobald eine Karte liegt, kann jede Person anstupsen.

**Jemand hat den Tab gewechselt.** Ein Tab, der seit 30 Sekunden verborgen ist, gilt als abwesend, und das automatische Aufdecken kann ohne diese Stimme starten. Lass es aus, wenn dein Team Tickets in einem anderen Tab liest.

**Eine Verbindung bricht ab.** Ein Neuladen oder ein kurzer Netzausfall behält Platz und Karte zwei Minuten lang.

**Das halbe Team sitzt in einem Büro.** Es ist sehr schwer, remote Arbeitende wirksam einzubinden, wenn die meisten am selben Ort sind ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Lass alle mit eigenem Laptop und eigener Kamera beitreten, auch die fünf, die einen Besprechungsraum teilen.

**Das Team spricht mehrere Sprachen.** Jede Person liest den Raum in ihrer eigenen: Englisch, Deutsch, Spanisch, Französisch, vereinfachtes Chinesisch oder brasilianisches Portugiesisch. Die letzten vier sind als Beta markiert, bis sie jemand mit der Muttersprache gelesen hat.

**Jemand ist am Handy.** Auch dort funktioniert der Raum.

## Zeitzonen

Eine Live-Sitzung braucht eine Stunde, die alle schaffen. Gibt es keine, teilt die Schätzung nach Region auf, sodass jedes Team seine eigenen Storys bemisst, oder lasst die Entwickler schriftlich am Ticket kommentieren und entscheidet in der nächsten Überschneidung.

## Nach dem Call

Die Zusammenfassung listet jedes Thema mit Wert, [Streuung](/glossary/spread), Runden und Dauer. Kopiere sie als Markdown oder exportiere sie als CSV in deinen Tracker: Der Raum schreibt nicht zurück. Die Themen bleiben beim Raum, eine geparkte Story ist also nächste Woche noch da.

Ziehen sich die Sitzungen, schau in die Auswertung des Raums auf die typische Streuung und die mittlere Zeit bis zum Aufdecken. Eine große Streuung bei vielen Storys zeigt darauf, wie die Tickets geschrieben sind, nicht auf den Call.

## Quellen

Gelesen am 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
