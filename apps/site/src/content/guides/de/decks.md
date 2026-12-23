---
title: "Planning-Poker-Karten und Zahlen"
heading: "Planning-Poker-Karten: welches Kartenset?"
description: "Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Werte: was wann passt."
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: Mit welchem Kartenset sollte ein neues Team anfangen?
    answer: "Mit Fibonacci, dem Standard im Raum. Wechsle das Kartenset, wenn die Arbeit es verlangt, zum Beispiel auf T-Shirt-Größen für einen ersten groben Durchgang durch ein Backlog."
  - question: Warum nicht jede Zahl von 1 bis 13 verwenden?
    answer: "Weil das Team dann über kleine Unterschiede streitet, die für die Planung egal sind. Atlassian beschreibt die Lücken der Fibonacci-Zahlen als Gegenmittel: Man wählt nur zwischen 5 und 8, und so behält das Team das große Ganze im Blick."
  - question: Kann ein Team von T-Shirt-Größen auf Zahlen umsteigen?
    answer: "Ja. Im Raum ist jeder Karte intern eine Zahl zugeordnet, und T-Shirt-Größen werden auf die Fibonacci-Zahlen abgebildet. So lassen sich Verlauf und Statistik über Kartensets hinweg vergleichen. Lies die zugeordnete Zahl als grobe Spanne und stimme bei den Storys, die ihr gleich in den Sprint nehmt, noch einmal mit Zahlen ab."
  - question: Was bedeutet die ?-Karte?
    answer: "Im Raum ist sie eine Enthaltung. Einigt euch vor der ersten Runde im Team auf eine Bedeutung: siehe den Abschnitt zur ?- und zur Pausenkarte."
  - question: Kann ein Team eigene Werte verwenden?
    answer: "Ja, der Raum unterstützt eigene Werte. Haltet die Liste kurz und sorgt dafür, dass alle sagen können, wofür der kleinste und der größte Wert stehen."
---

Mit welchem Kartenset sollte dein Team schätzen? Nimm [Fibonacci](/glossary/fibonacci-sequence), bis du einen Grund zum Wechseln hast. Nimm [T-Shirt-Größen](/glossary/t-shirt-sizing) für einen groben Durchgang durch Arbeit, die noch niemand geschätzt hat, und wechsle für die Storys, die ihr gleich in den Sprint nehmt, auf Zahlen.

## Die Kartensets im Raum

| Kartenset | Was es ist |
|-|-|
| Fibonacci | Der Standard |
| Modifizierte Fibonacci | Eine Variante von Fibonacci |
| T-Shirt-Größen | Größen statt Zahlen |
| Zweierpotenzen | Jeder Wert doppelt so groß wie der davor |
| Eigenes | Werte, die das Team festlegt |

Jedes Kartenset hat eine `?`-Karte und eine Pausenkarte. Jede Karte trägt außerdem eine Zahl, und T-Shirt-Größen werden auf die Fibonacci-Zahlen abgebildet, sodass sich der Verlauf über Kartensets hinweg vergleichen lässt. Beim Aufdecken wird der Abstand zwischen zwei Karten in Positionen des Kartensets gemessen, Einigkeit funktioniert also bei Größen und Zahlen gleich.

Ihr sitzt an einem Tisch? [Druckt die Karten aus](/guides/printable-cards).

## Welches Kartenset für welche Arbeit

**Fibonacci.** Die Lücken wachsen wie die Unsicherheit: 1 und 2 liegen nah beieinander, 13 und 21 weit auseinander. Ohne 6 und 7 streitet niemand über diesen Unterschied ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Reines Verdoppeln würde zu viel Genauigkeit vorgeben ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Modifizierte Fibonacci.** Eine typische Variante lautet 0, 1, 2, 3, 5, 8, 13, 20, 40 und 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Über 13 sind die Werte gerundet, weil sich eine große Story nicht so genau schätzen lässt ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Nimm diese Skala, wenn große Storys zur Sitzung gehören.

**T-Shirt-Größen.** Sie sind für einen groben Überblick und für Tempo da, nicht für die Sprint-Zusage ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Greif zu ihnen bei einem ungeschätzten Backlog, einer Roadmap oder einem ersten Durchgang auf der Suche nach Storys, die klar zu groß sind. Einigt euch zuerst auf eine kleine und eine große Referenz. Größen lassen sich nicht addieren, schätzt die bald anstehenden Storys also noch einmal mit Zahlen, wenn ihr eine [Velocity](/glossary/velocity) wollt.

**Zweierpotenzen.** Wikipedia führt neben Fibonacci Kartensets wie 1, 2, 4, 8 auf ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Sie steigen schneller. Nimm sie nur, wenn dein Team einen Grund dafür nennen kann.

**Eigene Werte.** Alle müssen unter jedem Wert dasselbe verstehen. Zur Kontrolle holt die letzten fünf Storys hervor, die ihr mit demselben Wert geliefert habt, und besprecht, ob der Aufwand ähnlich war ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## Die ?- und die Pausenkarte

Die `?`-Karte heißt „Ich verstehe das nicht gut genug, um zu schätzen“. Im Raum ist sie eine Enthaltung. Die Kaffeekarte heißt, dass das Team eine Pause braucht. Legt vor der ersten Runde fest, was ein `?` auslöst: Eine Rückfrage an den Product Owner ist eine übliche Antwort. Ein sehr großer Wert sagt, dass die Story zum Schätzen zu groß ist, teilt sie also ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Wählt ein Kartenset für die nächste Sitzung und bleibt dabei, bis eine echte Story nicht hineinpasst.

## Quellen

Gelesen am 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
