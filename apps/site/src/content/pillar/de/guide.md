---
title: "Planning Poker online: der Leitfaden"
heading: "Planning Poker online: Ablauf und Praxis"
description: "So funktioniert Planning Poker: Runde, Kartensätze, Story Points, Streuung, verteilte und große Teams, Fehler."
published: 2026-11-22
updated: 2026-12-16
verdict: "Alle wählen verdeckt eine Karte, decken gleichzeitig auf und sprechen über den Abstand."
questions:
  - question: Was ist Planning Poker?
    answer: "So schätzt ein Team Arbeit gemeinsam: Alle wählen verdeckt eine Karte, decken gleichzeitig auf und sprechen über den Abstand zwischen der niedrigsten und der höchsten Karte. Dann folgt der Wert."
  - question: Warum folgen die Karten der Fibonacci-Folge?
    answer: "Abstände und Unsicherheit wachsen mit der Arbeit. Statt 6 oder 7 stehen 5 oder 8 zur Wahl."
  - question: Was tun wir, wenn die Stimmen weit auseinanderliegen?
    answer: "Die Personen mit der niedrigsten und der höchsten Karte erklären ihre Gründe, dann noch einmal abstimmen. Nach ein paar uneinigen Runden die Story klären oder teilen."
  - question: Wann ist eine Story zu groß zum Schätzen?
    answer: "Wenn niemand sagen kann, was „fertig“ heißt, oder sie zu groß für einen Sprint ist. Dann teilen und die Teile schätzen."
  - question: Braucht jeder ein Konto zum Schätzen?
    answer: "Bei Free Planning Poker nicht: Raum öffnen, Link teilen, schätzen. Kein Konto, keine Anmeldung, kein Cookie-Banner."
---

So schätzt ein Team Arbeit gemeinsam: Alle wählen verdeckt eine Karte, decken gleichzeitig auf und sprechen über den Abstand. Das Gespräch zählt, die Zahl ist Nebenprodukt.

<!-- figure:split -->

Teams nennen es auch Scrum Poker. Der [Scrum Guide](https://scrumguides.org/scrum-guide.html) nennt keine Schätzmethode, nur: Die Developer, die die Arbeit erledigen, schätzen die Größe.

## Woher Planning Poker kommt

James Grenning [erzählt](https://wingman-sw.com/articles/planning-poker): 2002 in American Fork, Utah, moderierte er ein XP-Meeting: Zwei Erfahrene debattierten, der Rest döste. Er gab Karteikarten aus. Sein [Paper vom April 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) beschreibt das Spiel: Der Kunde liest eine Story vor, jeder Programmierer notiert ohne Absprache seine Schätzung, alle decken gleichzeitig auf.

Sein Kartensatz: 1, 2, 3, 5, 7 und 10 Tage, Unendlich für zu große Stories. Alle sollten mitmachen, nicht nur Laute oder Erfahrene. Die meisten Stories dauerten laut Grenning dann etwa eine Minute statt 10 bis 30.

Mike Cohn machte sie mit seinem Buch [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning) (2005) bekannt. [Wikipedia](https://en.wikipedia.org/wiki/Planning_poker) nennt Planning Poker eine Variante der Wideband-Delphi-Methode. Grenning hatte Delphi vergessen, falls er es je kannte; seine Idee kam vom stillen Brainstorming in einem früheren Job.

## Eine Runde Planning Poker, Schritt für Schritt

Eine Person leitet, der Product Owner bringt Themen und antwortet. Es schätzt, wer die Arbeit erledigt.

1. **Thema vorstellen.** Der Product Owner sagt, was und warum.
2. **Fragen stellen.** Das Team klärt Annahmen und wann das Thema als fertig gilt.
3. **Verdeckt wählen.** Jede Person wählt eine Karte und zeigt sie niemandem.
4. **Gemeinsam aufdecken.** Alle decken gleichzeitig auf.
5. **Über die Enden sprechen.** Zuerst erklären die Personen mit der niedrigsten und der höchsten Karte.
6. **Noch einmal abstimmen.** Mit dem eben Gelernten.
7. **Wert festhalten.** Sobald das Team genug versteht, um mit der Zahl zu planen.

Perfekte Einigkeit ist nicht das Ziel. Laut Mountain Goat Software reicht [genug Übereinstimmung für die Entscheidung](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker), der die Schätzung dient. Meist reichen ein bis drei Runden, danach klären, teilen oder den Product Owner entscheiden lassen.

Verdeckt wird wegen des Ankereffekts. Nach „das ist wahrscheinlich eine Drei“ haben alle die Drei gehört. Manche rücken darauf zu oder hören auf zu denken. Verdeckt bildet jeder eine Meinung, bevor er andere hört.

Bei Free Planning Poker bleibt die Karte bis zum Aufdecken auf dem Server: Kein anderer Browser bekommt sie.

## Kartensätze und Skalen

Ein Kartensatz ist die Menge erlaubter Werte. Gute Abstände wachsen mit, denn [2 und 3 zu unterscheiden ist leicht, 20 und 21 ist Raten](https://www.atlassian.com/agile/project-management/estimation).

- **Fibonacci:** 1, 2, 3, 5, 8, 13, 21. Standard im Raum.
- **Modifizierte Fibonacci:** 0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100. Oben runder, für große, frühe Themen.
- **T-Shirt-Größen:** XS bis XXL. Grober erster Durchgang durch ungeschätzte Backlogs.
- **Zweierpotenzen:** 1, 2, 4, 8, 16, 32, 64. Jede Karte verdoppelt die vorige.
- **Eigener:** die bewährte Skala des Teams.

Jeder Kartensatz im Raum hat eine `?`-Karte für „Ich weiß nicht genug, um zu schätzen“ und eine Pausenkarte.

Warum Fibonacci und nicht jede Zahl von 1 bis 21? Feine Stufen, feiner Streit: 6 und 7 kann vorab niemand unterscheiden, also gibt es [5 oder 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points). Warum nicht nur verdoppeln? „Exakt doppelt so viel Arbeit“ behauptet mehr Genauigkeit, als jemand hat. Mit Fibonacci ist etwa das Doppelte einer 5 [eine 8 oder eine 13](https://en.wikipedia.org/wiki/Planning_poker).

Wichtiger als der Kartensatz ist, ihn gleich zu nutzen: Wer die Skala wechselt, verliert die Historie für Prognosen.

## Story Points, und warum nicht Stunden

Ein Story Point misst den [Aufwand eines Themas im Vergleich zu einem anderen](https://www.mountaingoatsoftware.com/blog/what-are-story-points): Arbeitsmenge, Komplexität und Risiko. Eine 2 ist etwa doppelt so groß wie eine 1, egal wer sie übernimmt.

Stunden können das nicht: Ein erfahrener Developer und eine neue Kollegin brauchen verschieden lang und streiten darüber. Doch sie sind sich einig, dass etwas doppelt so groß ist wie das Login-Formular, das beide kennen.

Points haben mit Zeit zu tun: Aufwand heißt, wie lange etwas dauert. Ein Point ist aber keine feste Stundenzahl. Mit „ein Point sind acht Stunden“ hängt alles wieder an der Person, und [der Vorteil der relativen Schätzung ist weg](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Beispiele zum Standard-Kartensatz. Schreib eigene mit fertigen Stories; sie zählen mehr als Worte.

| Story Points | Was es meist bedeutet |
|-|-|
| 1 | Oft gemachte Änderung an einer Stelle |
| 2 | Routine an ein paar Stellen mehr |
| 3 | Klare Schritte, aber echte Arbeit oder etwas Sorgfalt |
| 5 | Offene Fragen zur Umsetzung |
| 8 | Großes Stück mit echter Unsicherheit oder Risiko |
| 13 | So groß oder unklar, dass Teilen einen Versuch wert ist |
| 21 | Zu groß zum Planen: vor dem Sprint teilen |

Ein Termin folgt trotzdem über die Velocity, die Points pro Sprint. Offene Points durch die letzte Velocity ergibt die restlichen Sprints, am besten als Spanne. Stunden zählen, wo [Geld oder ein fester Termin daran hängen](https://www.atlassian.com/agile/project-management/estimation), etwa Kundenvertrag oder Launch.

Selbst Ron Jeffries, nah an ihrem Ursprung, schreibt, er habe [Story Points vielleicht erfunden – wenn ja, tue es ihm leid](https://ronjeffries.com/articles/019-01ff/story-points/Index.html). Für ihn taugen sie kaum für Terminprognosen und schaden beim Teamvergleich. Sein Rat: Lass Schätzungen weg, die deinem Team nichts bringen.

## Was eine Streuung bedeutet

Streuung ist der Abstand zwischen niedrigster und höchster Karte. Klein heißt: Alle sehen dieselbe Arbeit. Groß: eben nicht, und das ist mehr wert als jeder Durchschnitt.

- **Die hohe Karte** zeigt oft versteckte Arbeit: Datenmigration, Tests, Security-Review, Sonderfall.
- **Die niedrige Karte** zeigt vielleicht eine Abkürzung: vorhandene Komponente oder einfacheres Design.
- **Ein `?`** heißt: Das Thema ist nicht bereit. Frag den Product Owner.

Bilde keinen Durchschnitt. Aus 5 und 13 eine 8 zu machen, wirkt fair und [verwirft die Uneinigkeit](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker), bevor jemand den Grund kennt.

Bei Free Planning Poker drehen sich die Karten an ihren Plätzen um, die Tischmitte zeigt den Durchschnitt der Zahlenkarten. Lies erst die Ergebniskarte: Stimmen pro Karte, niedrigste, höchste, wer was gespielt hat. Sind alle einig, sammeln sich die Karten zum Stapel.

<!-- figure:spread -->

## Planning Poker remote

Verteilt läuft es gleich, nur siehst du nicht, wer den Faden verloren hat, abgelenkt ist oder wartet.

- **Schick die Themen vorab,** damit niemand sie erst liest, während andere warten.
- **Lass einen Sprachanruf offen.** Karten zeigen Uneinigkeit, nicht den Grund.
- **Setz ein Zeitlimit.** Zur gebuchten Zeit Schluss, den Rest parken.
- **Sprich stille Leute mit Namen an.** Verdeckte Karten schützen ihre Stimme, nicht ihr Rederecht.

Ein Raum ersetzt echte Karten: öffnen, Link verschicken, per Laptop oder Handy beitreten. Themen fügst du als Liste oder CSV-Export aus Jira, Linear, GitHub oder Azure DevOps ein; Ergebnisse gibt es als Markdown oder CSV. Der Link enthält keine Sprache, jede Person liest in ihrer.

## Planning Poker mit großen Teams

Ab etwa zehn Leuten frag, ob das noch ein Team ist. Laut [Scrum Guide](https://scrumguides.org/scrum-guide.html) hat ein Scrum Team meist höchstens 10 Personen. Ein zu großes sollte sich teilen, mit einem Produktziel und Backlog; jedes Team schätzt selbst.

Schätzen doch alle zusammen:

- **Lass abstimmen, wer die Arbeit erledigt.** Die anderen können [ohne Karte mitreden](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating).
- **Gewichte Wissen, nicht Stimmen.** Das Team nimmt nicht die beliebteste Zahl. Wer den Code geschrieben hat, [zählt mehr](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) als jemand, der ihn nie gesehen hat.
- **Bestimme, wer aufdeckt.** So wartet niemand.
- **Lass nur die beiden Enden erklären.** Zwei Stimmen, neu abstimmen. Dreißig Erklärungen sind ein anderes Meeting.

Ein Raum fasst bis zu 30 Spieler plus Zuschauer, die nie das Aufdecken blockieren.

## Anti-Patterns beim Planning Poker

- **Eine Zahl vor dem Aufdecken sagen.** Sie ankert, als lägen die Karten offen.
- **Eine uneinige Runde mitteln.** Eine Zahl, nichts gelernt.
- **Abstimmen, bis alle aufgeben.** Einigkeit aus Erschöpfung ist keine. Thema parken, offene Frage notieren.
- **Schätzen, was nicht bereit ist.** Unklares wirkt dann geplant.
- **Ein Product Owner, der Schätzungen drückt.** Er entscheidet, was gebaut wird, nicht die Größe.
- **Points in Stunden umrechnen.** Du bekommst Stunden mit Extra-Rundung.
- **Teams an der Velocity vergleichen.** Jede Skala ist eigen, eine 5 hier keine 5 dort.
- **Alles schätzen.** Reicht eine grobe Größe, geht es schneller. Entscheidet die Zahl nichts, lass es.

## Funktioniert das?

Die Belege sind bescheiden. Eine [Studie zu einem Softwareprojekt](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058) (2008) ließ die Hälfte der Aufgaben mit Planning Poker schätzen. Die Gruppe schätzte weniger optimistisch und genauer als der Durchschnitt ihrer Einzelwerte. Fachleute, die allein andere Projektaufgaben schätzten, waren ähnlich genau.

Erwarte also keine Prognosemaschine. In die Planning-Poker-Aufgaben floss laut Studie mehr Aufwand, da ihre Änderungen komplexer waren, womöglich wegen der Diskussion.

## Quellen

Gelesen am 2026-12-09.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Why the whole team should participate when estimating](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
