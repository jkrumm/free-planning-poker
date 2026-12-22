---
title: "Planning-Poker-Karten: Welcher Kartensatz passt zum Team?"
description: "Fibonacci, modifizierte Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Werte: wofür jeder Kartensatz gut ist und wie sie in Free Planning Poker zusammenhängen."
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: Mit welchem Kartensatz sollte ein neues Team anfangen?
    answer: "Mit Fibonacci, dem Standard im Raum. Wechsle den Kartensatz, wenn die Arbeit es verlangt, zum Beispiel auf T-Shirt-Größen für einen ersten groben Durchgang durch ein Backlog."
  - question: Warum nicht jede Zahl von 1 bis 13 verwenden?
    answer: "Weil das Team dann über kleine Unterschiede streitet, die für die Planung egal sind. Atlassian beschreibt die Lücken der Fibonacci-Zahlen als Gegenmittel: Die Wahl fällt zwischen 5 und 8, und so behält das Team das große Ganze im Blick."
  - question: Kann ein Team von T-Shirt-Größen auf Zahlen umsteigen?
    answer: "Ja. Im Raum steht hinter der Beschriftung jeder Karte eine Zahl, und T-Shirt-Größen werden auf die Fibonacci-Zahlen abgebildet. So lassen sich Verlauf und Statistik über Kartensätze hinweg vergleichen. Lies die zugeordnete Zahl als grobe Spanne und stimme bei den Storys, die ihr gleich zusagt, noch einmal mit Zahlen ab."
  - question: Was bedeutet die ?-Karte?
    answer: "Im Raum ist sie eine Enthaltung. Einigt euch vor der ersten Runde im Team auf eine Bedeutung: siehe den Abschnitt zur ?- und zur Pausenkarte."
  - question: Kann ein Team eigene Werte verwenden?
    answer: "Ja, der Raum unterstützt eigene Werte. Haltet die Liste kurz und sorgt dafür, dass alle sagen können, wofür der kleinste und der größte Wert stehen."
---

Mit welchem Kartensatz sollte dein Team schätzen? Nimm [Fibonacci](/glossary/fibonacci-sequence), bis du einen Grund zum Wechseln hast. Nimm [T-Shirt-Größen](/glossary/t-shirt-sizing), wenn du einen schnellen, groben Durchgang durch Arbeit brauchst, die noch niemand bemessen hat, und wechsle für die Storys, die ihr gleich zusagt, auf Zahlen.

## Die Kartensätze im Raum

Free Planning Poker hat fünf Arten von Kartensätzen:

| Kartensatz | Was er ist |
|-|-|
| Fibonacci | Der Standard |
| Modifizierte Fibonacci | Eine Variante von Fibonacci |
| T-Shirt-Größen | Größen statt Zahlen |
| Zweierpotenzen | Jeder Wert doppelt so groß wie der davor |
| Eigener | Werte, die das Team festlegt |

Drei Dinge gelten für alle:

- Jeder Kartensatz hat eine `?`-Karte und eine Pausenkarte.
- Hinter der Beschriftung jeder Karte steht eine Zahl, und T-Shirt-Größen werden auf die Fibonacci-Zahlen abgebildet. So lassen sich Verlauf und Statistik eines Teams über Kartensätze hinweg vergleichen.
- Beim Aufdecken wird der Abstand zwischen zwei Karten in Positionen des Kartensatzes gemessen, nicht in Zahlen. Die Regeln für Einigkeit und fast Einigkeit gelten für T-Shirt-Größen genauso wie für Zahlen.

## Welcher Kartensatz für welche Arbeit

**Fibonacci.** Die Lücken zwischen den Zahlen wachsen, so wie die Unsicherheit der Arbeit: Der Unterschied zwischen 1 und 2 ist klein, der Sprung von 13 auf 21 groß. Ein Team, das weder 6 noch 7 spielen kann, streitet nicht über den Unterschied und nimmt 5 oder 8 ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Verdoppeln würde zu viel Genauigkeit vorgeben: Eine Aufgabe mit etwa dem doppelten Aufwand einer 5 ist entweder etwas weniger als doppelt so groß (8) oder etwas mehr (13), und „genau doppelt“ wäre irreführend präzise ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Modifizierte Fibonacci.** Mountain Goat Software beschreibt einen typischen Kartensatz als 0, 1, 2, 3, 5, 8, 13, 20, 40 und 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Über 13 sind die Werte gerundet: Ein Team, das 21 spielt, gibt mehr Genauigkeit vor, als die Schätzung eines so großen Themas hat ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Nimm ihn, wenn große Themen zur Sitzung gehören.

**T-Shirt-Größen.** TeamRetro sagt es klar: T-Shirt-Größen sind für Form und Tempo da, nicht für die Sprint-Zusage ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Greif dazu, wenn die Arbeit früh und grob ist: ein Backlog, das noch niemand bemessen hat, eine Roadmap, ein erster Durchgang, um die klar zu großen Einträge zu finden. Einigt euch zuerst auf ein kleines und ein großes Referenzbeispiel, sonst driften die Größen. TeamRetro weist auch darauf hin, dass sich Größen nicht addieren lassen (S plus M ist kein L). Sie ergeben also keine [Velocity](/glossary/velocity), Story Points schon. Schätze die nahen Storys noch einmal mit Zahlen.

**Zweierpotenzen.** Wikipedia führt neben Fibonacci auch Kartensätze mit festem Verhältnis zwischen den Werten auf, etwa 1, 2, 4, 8 ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Sie haben dieselben weiten Lücken und steigen steiler. Dieselbe Seite spricht sich für Fibonacci statt einfacher Verdopplung aus. Wähle Zweierpotenzen also aus einem Grund, den dein Team nennen kann.

**Eigene Werte.** Der Raum übernimmt die Werte, die du ihm gibst. Was auch immer ihr wählt: Das Team muss unter jedem Wert dasselbe verstehen. Atlassian schlägt eine Prüfung vor: Holt die letzten fünf Storys hervor, die das Team mit demselben Wert geliefert hat, und besprecht, ob ihr Aufwand ähnlich war ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## Die ?- und die Pausenkarte

Mountain Goat Software liest die Karten so ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)):

- Fragezeichen: „Ich verstehe das nicht gut genug, um zu schätzen.“
- Sehr großer Wert oder Unendlich-Karte: „Das ist im Moment zu groß, um es sinnvoll zu schätzen.“
- Kaffeekarte: Das Team braucht eine Pause.

Im Raum bedeutet die `?`-Karte Enthaltung, und jeder Kartensatz hat eine Pausenkarte. Entscheidet als Team, was ein `?` auslöst: Eine Rückfrage an den Product Owner ist eine übliche Antwort.

## Quellen

Gelesen am 2026-11-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
