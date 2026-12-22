---
title: "Planning-Poker-Anleitung: Ablauf"
heading: "Planning Poker: Ablauf und Regeln"
description: "Schritt für Schritt: Karten, Story Points, Streuung, verteilte und große Teams, typische Fehler."
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: "Was ist Planning Poker?"
    answer: "Eine Methode, mit der ein Team Arbeit gemeinsam schätzt. Alle wählen verdeckt eine Karte, alle Karten werden gleichzeitig aufgedeckt, und die Personen mit der niedrigsten und der höchsten Karte begründen ihre Wahl, bevor neu abgestimmt wird."
  - question: "Warum folgen die Karten der Fibonacci-Folge?"
    answer: "Die Abstände wachsen mit der Größe der Arbeit, genau wie die Unsicherheit. Niemand muss zwischen einer 6 und einer 7 wählen."
  - question: "Was tun wir, wenn die Stimmen weit auseinanderliegen?"
    answer: "Die Personen mit der niedrigsten und der höchsten Karte erklären, warum, dann wird neu abgestimmt. Nach drei Runden die Story klären oder teilen."
  - question: "Wann ist eine Story zu groß zum Schätzen?"
    answer: "Wenn niemand sagen kann, was „fertig“ heißt, oder wenn sie nicht in einen Sprint passt. Teilt sie und schätzt die Teile."
  - question: "Braucht jeder ein Konto zum Schätzen?"
    answer: "Bei Free Planning Poker nicht. Öffne einen Raum und teile den Link. Ein Cookie-Banner gibt es auch nicht."
---

## Eine Runde ausprobieren

Mit Planning Poker, auch Scrum Poker genannt, schätzt ein Team Arbeit gemeinsam. Die Story auf diesem Tisch heißt „Checkout: mit gespeicherter Karte bezahlen“. Mara, Pål und Friederike-Charlotte, genannt Friederike, haben schon eine Karte gelegt. Wähle deine.

<!-- stage:try -->

In unseren Räumen wird jede zweite Runde nach höchstens {{median}} Sekunden aufgedeckt.

## So läuft eine Runde

Hier ist dieselbe Story mit dem ganzen Team aus sieben Leuten.

### Eine Story auf dem Tisch

Der Product Owner liest die Story vor und sagt, warum Kunden sie wollen. Das Team fragt nach, bis alle wissen, was „fertig“ heißt.

### Alle wählen verdeckt

Sieben Leute schätzen, denn sie sind es, [die die Arbeit erledigen](https://scrumguides.org/scrum-guide.html). Jede Person legt eine Karte verdeckt ab und behält die Zahl für sich.

### Alle Karten werden gleichzeitig aufgedeckt

3, 5, 5, 5, 8, 8 und 13. Sechs sehen normale Arbeit. Pål sieht etwas viel Größeres.

### Die niedrigste und die höchste Karte erklären

Pål glaubt, das Team müsse Kartennummern selbst speichern. Friederike weiß, dass das der Zahlungsanbieter übernimmt. Der Product Owner bestätigt es.

### Das Team stimmt neu ab

Jetzt wählen alle sieben eine 5. Jemand schreibt sie auf und liest die nächste Story vor.

<!-- stage:round -->

Für eine Story reichen meist [ein bis drei Abstimmungen](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

## Warum die Karten verdeckt bleiben

Stell dir vor, Mara hätte „das ist eine Fünf“ gesagt, bevor jemand gewählt hat. Schalte auf diese Runde um und sieh dir die Karten an.

Friederike rückt dann auf die 5 hoch und Pål auf die 8 herunter. Das Team wirkt fast einig, und niemand fragt, wer die Kartennummern speichert.

<!-- stage:hidden -->

Das nennt man Ankereffekt. In einem Versuch von 1974 wurde vor den Teilnehmenden ein Glücksrad gedreht, danach schätzten sie, wie viel Prozent der UN-Mitgliedstaaten in Afrika liegen. [Die Zahl auf dem Rad zog die Antworten in ihre Richtung](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf), obwohl sie nichts mit der Frage zu tun hatte.

<!-- stage:wheel -->

Bei Free Planning Poker bleibt deine Karte bis zum Aufdecken auf dem Server, kein anderer Browser kann sie vorher zeigen.

## Was eine Streuung verrät

Die Streuung ist der Abstand zwischen der niedrigsten und der höchsten Karte. Drei Muster tauchen immer wieder auf.

### Eng beieinander

**Eine der Zahlen aufschreiben.** Alle sehen ungefähr dieselbe Arbeit. Einigt euch auf eine der beiden Karten und nehmt die nächste Story.

### Ein Ausreißer

**Diese Person ihre Karte begründen lassen.** Sie weiß etwas, das die anderen übersehen haben, oder umgekehrt. Dann neu abstimmen.

### Zwei Lager

**Fragen, was jede Seite eingerechnet hat.** Das Team schätzt zwei verschiedene Storys. Klärt, welche gemeint ist, oder teilt sie.

<!-- stage:shapes -->

Der Durchschnitt versteckt all das. Zwischen einer 5 und einer 13 wirkt eine 8 fair, und [niemand erfährt, warum die beiden auseinanderlagen](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Völlige Einigkeit ist selten, in größeren Teams noch seltener. Wir haben es in {{rounds}} Runden in unseren Räumen gezählt.

<!-- stage:agreement -->

Bei sieben bis neun Abstimmenden, wie im Team oben, wählten in {{agree-7}} der Runden alle dieselbe Karte.

## Welche Karten ihr nehmt

Fangt mit Fibonacci an ({{deck-fibonacci}}), dem Standard in unseren Räumen, außer euer Team hat schon eine Skala, mit der es gern arbeitet. Die Zahlen rücken weiter auseinander, je größer die Arbeit wird, denn [eine 2 und eine 3 lassen sich leicht unterscheiden, eine 20 und eine 21 nicht](https://www.atlassian.com/agile/project-management/estimation).

<!-- stage:cards -->

### Modifizierte Fibonacci

Nach oben hin rundere Zahlen, für Sitzungen mit großen, noch unausgereiften Ideen.

{{deck-modified-fibonacci}}

### Zweierpotenzen

Jede Karte ist doppelt so groß wie die davor.

{{deck-powers-of-two}}

### T-Shirt-Größen

Ganz ohne Zahlen. Gut für einen ersten Durchgang durch ein langes Backlog.

{{deck-t-shirt}}

<!-- stage:decks -->

Jedes Kartenset hat außerdem ein ? für „Weiß ich noch nicht“ und eine Kaffeetasse für eine Pause.

## Punkte, Stunden, Termine

Ein Story Point sagt, wie groß eine Story im Vergleich zu einer anderen ist. Er deckt [Arbeitsmenge, Komplexität und Unbekanntes](https://www.mountaingoatsoftware.com/blog/what-are-story-points) ab. Eine neue Kollegin braucht für die Story mit der gespeicherten Karte länger als Mara, und beide können sagen, dass die Story größer ist als ein Login-Formular.

Diese Tabelle ist ein Anfang. Ersetzt jede Zeile durch eine Story, die euer Team schon fertig hat.

| Story Points | Was das meist bedeutet |
|-|-|
| 1 | Schon oft gemacht, an einer Stelle |
| 2 | Routine, mit ein paar Stellen mehr |
| 3 | Klare Schritte, die etwas Sorgfalt brauchen |
| 5 | Bei einem Teil ist noch offen, wie man ihn baut |
| 8 | Ein großes Stück mit echtem Risiko |
| 13 | So groß oder unklar, dass ihr es teilen solltet |
| 21 | Zu groß für einen Sprint: erst teilen |

<!-- stage:points -->

Irgendwer fragt nach einem Termin. Zählt die offenen Punkte zusammen und teilt sie durch das, was das Team in den letzten Sprints geschafft hat. Der langsamste und der schnellste Sprint ergeben eine Spanne.

Verträge und feste Starttermine [verlangen weiterhin Stunden](https://www.atlassian.com/agile/project-management/estimation). Eine feste Stundenzahl pro Punkt hilft dabei nicht: [Dann sind die Punkte kein relatives Maß mehr](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

<!-- stage:dates -->

Antwortet mit der Spanne und aktualisiert sie nach jedem Sprint.

## Wenn es schiefgeht

Acht Sätze aus Schätzrunden und was ihr tut, wenn ihr einen davon hört.

| Was ihr hört | Was ihr tut |
|-|-|
| „Das ist eine Fünf, oder?“ | Erst die Karten. Zahlen fallen erst nach dem Aufdecken. |
| „Nehmen wir einfach den Durchschnitt.“ | Die niedrigste und die höchste Karte anhören, dann neu abstimmen. |
| „Na gut, dann nehme ich auch die 8.“ | Die Abstimmung beenden. Offene Frage notieren, Story parken. |
| „Ich habe keine Ahnung, was das ist.“ | Heute weglassen. Der Product Owner klärt es zuerst. |
| „Kann das nicht eine 3 sein?“ | Der Product Owner entscheidet, was gebaut wird. Wer es baut, entscheidet, wie groß es ist. |
| „Wie viele Stunden sind denn eine 5?“ | Nennt eine fertige Story, die eine 5 war. |
| „Das andere Team macht 40 Punkte.“ | Jedes Team hat seine eigene Skala. Vergleicht eure Zahlen mit euren eigenen letzten Sprints. |
| „Wir brauchen eine Zahl an jedem Ticket.“ | Schätzt, womit jemand planen will, und überspringt den Rest. |

<!-- stage:phrases -->

Hörst du jede Woche denselben Satz, bring ihn in die Retrospektive.

## Deine erste Sitzung

Fünf Storys und eine halbe Stunde reichen für den Anfang. Kopiere diesen Zettel in die Einladung.

**Vorher**

- Fünf Storys wählen, die bald starten könnten
- Sie dem Team einen Tag vorher schicken
- Eine fertige Story festlegen, die eine 3 war
- Einen Raum öffnen und den Link teilen

**Bei jeder Story**

- Vorlesen und Fragen beantworten
- Alle wählen eine Karte und nennen keine Zahl
- Alle Karten gleichzeitig aufdecken
- Die niedrigste und die höchste Karte erklären
- Neu abstimmen und die Zahl aufschreiben

**Wenn ihr festhängt**

- Nach drei Abstimmungen noch uneinig: Story parken
- Zwei Lager: Story teilen
- Ein Fragezeichen: den Product Owner fragen
- Zeit um: aufhören, der Rest kann warten

<!-- stage:sheet -->

### Im Videocall

Lass einen Sprachkanal offen: Die Karten zeigen, dass ihr uneins seid, und die Leute sagen warum. Sprich stille Kolleginnen und Kollegen mit Namen an.

### Mehr als zehn Leute

Laut Scrum Guide hat ein Team [meist höchstens 10 Personen](https://scrumguides.org/scrum-guide.html). Fragt euch also, ob zwei Teams getrennt schätzen können. Sonst stimmt ab, wer die Arbeit macht, und die anderen schauen zu. Ein Raum fasst 30 Spieler.

<!-- stage:notes -->

## Hintergrund

### Woher es kommt

- **2002:** James Grenning sitzt in einem Planungsmeeting in American Fork, Utah. Zwei erfahrene Kollegen debattieren, die anderen dösen, und [er verteilt Karteikarten](https://wingman-sw.com/articles/planning-poker). [Sein Paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) beschreibt das Spiel.
- **2005:** Mike Cohn veröffentlicht [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning) mit einem Kapitel über Story Points.
- **2008:** Forschende testen Planning Poker in einem echten Softwareprojekt.
- **Seitdem:** Ron Jeffries schreibt, er habe [Story Points vielleicht erfunden und bereue es jetzt](https://ronjeffries.com/articles/019-01ff/story-points/Index.html).

### Funktioniert es?

In [der Studie von 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058) wurde die Hälfte der Aufgaben eines Projekts mit Planning Poker geschätzt. Die vereinbarten Werte des Teams waren genauer als der Durchschnitt der Einzelschätzungen derselben Leute. Fachleute, die andere Aufgaben allein schätzten, waren ungefähr gleich gut.

### Quellen

Gelesen am 2026-12-22.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky und Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen und Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
