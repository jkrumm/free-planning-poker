---
title: "Story Points schätzen oder in Stunden? Aufwandsschätzung"
description: "Backlog in Story Points schätzen, Termine und Abrechnung in Stunden, nie mit festem Faktor umrechnen. Warum, und was du stattdessen tust."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: Lassen sich Story Points in Stunden umrechnen?
    answer: "Nicht mit festem Faktor. Mountain Goat Software rät davon ab, weil die Schätzung dann an der Person hängt. Für einen Termin teilst du die offenen Punkte durch die Punkte pro Sprint."
  - question: Verlangt Scrum Story Points?
    answer: "Nein. Der Scrum Guide von 2020 erwähnt sie nicht. Es schätzen die Entwickler, die die Arbeit machen, die Einheit wählt das Team."
  - question: Können zwei Teams ihre Velocity vergleichen?
    answer: "Nein. Jedes Team eicht seine Skala selbst, eine 5 hier ist keine 5 dort. Velocity sagt nur etwas über das eigene Team."
  - question: Kann man im Raum in Stunden schätzen?
    answer: "Ja. Lege einen eigenen Kartensatz mit euren Stundenwerten an. Jede Karte ist eine Zahl oder ein Kurzname mit Zahl, etwa 1d=8."
---

[Story Points](/glossary/story-points) oder Stunden? Schätze Backlog und Sprints in Story Points. Nimm Stunden, wo Geld oder ein Termin dranhängt: eine abrechenbare Aufgabe, ein Festpreisangebot, ein Launch. Rechne nie mit festem Faktor um.

## Der Unterschied

| | Story Points | Stunden |
|-|-|-|
| Die Frage | Wie groß ist das im Vergleich zu dem? | Wie lange dauert das? |
| Hängt ab von | Der gemeinsamen Skala des Teams | Der Person, die die Arbeit macht |
| Meetings und Unterbrechungen | Gehen mit der Zeit in die [Velocity](/glossary/velocity) ein | Fehlen oft |
| Passt zu | [Sprint Planning](/glossary/sprint-planning) und Backlog-Reihenfolge | Festen Terminen, Budgets, abrechenbarer Arbeit |

Nach dem [Vergleich von Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Ein Story Point ist Aufwand, keine Uhr

Mountain Goat Software definiert Story Points als Einheit für den Gesamtaufwand eines Backlog-Eintrags: Menge, Komplexität und Risiko oder Unsicherheit ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)).

Punkte sind nicht von Zeit losgelöst. Laut derselben Seite ist Aufwand eine Frage der Zeit: wie lange etwas dauert. Ein Punkt ist nur keine *feste* Stundenzahl. Nur die Verhältnisse zählen: Eine 2 ist doppelt so viel Aufwand wie eine 1, egal wer sie übernimmt.

Das macht das Gespräch möglich. Eine erfahrene Entwicklerin und ein Neuling streiten ewig über Stunden, weil sie unterschiedlich lange brauchen. Dass eine Aufgabe etwa doppelt so groß ist wie das bekannte Login-Formular, darauf einigen sie sich trotzdem.

## Warum ein Umrechnungsfaktor es kaputtmacht

„Ein Punkt sind acht Stunden“ klingt harmlos und bequem. Mountain Goat Software nennt es einen Fehler: Bei schnellen Entwicklern kann ein Punkt 2 Stunden sein, bei Junioren 8 und im ganzen Team 3,2 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Sobald ein Punkt eine Stundenzahl ist, hängt die Schätzung wieder an der Person, und Punkte sind nur Stunden mit zusätzlichem Runden.

Zudem verleitet es zu Rechnungen, die die Zahlen nicht tragen. Eine Führungskraft addiert Punkte, multipliziert mit dem Faktor und schreibt ein Datum in einen Plan. Zwischen Punkten und Stunden liegt eine Streuung von Werten, kein einzelner Faktor.

## Scrum verlangt keines von beiden

Der [Scrum Guide](https://scrumguides.org/scrum-guide.html) erwähnt Story Points nicht. Die Größen schätzen laut ihm die Entwickler, die die Arbeit erledigen. Im Sprint Planning werden laut ihm auch Einträge in Arbeit von höchstens einem Tag zerlegt. Das plant die Arbeit, legt aber keine Einheit fürs Backlog fest.

## Wann Stunden die bessere Einheit sind

- **Jemand bezahlt pro Stunde.** Wer nach Zeit abgerechnet wird, will Zeit.
- **Der Termin steht fest.** Atlassian nennt Budgets, Kundenverträge und Launches mit festem Datum als Fälle für Zeitschätzungen, auf anderer Ebene als die Sprints ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Eine Person macht die Arbeit.** Punkte überbrücken unterschiedliches Tempo. Bei nur einem Entwickler gibt es nichts zu überbrücken.

Dauert fast jeder Eintrag unter einem Tag, lass die Schätzung weg und zähle die fertigen Einträge pro Woche.

## Von Punkten zu einem Termin

Stunden locken, weil sie wie ein Datum aussehen. Punkte liefern eins über die Velocity: die Punkte, die ein Team pro Sprint schafft.

Beispiel: 120 Punkte sind offen, die letzten drei Sprints schafften 28, 34 und 31. Im Schnitt 31, also etwa vier Sprints. Ehrlich ist eine Spanne: 3,5 Sprints beim besten und 4,3 beim schlechtesten Tempo, also „vier bis fünf“. Meetings und Unterbrechungen stecken schon in der Velocity.

Das geht nur bei stabiler Skala. Ändern sich Leute oder Referenz-Storys, miss neu, ehe du einen Termin nennst.

## Der Einwand, den man hören sollte

Ron Jeffries schreibt, er habe die Story Points vielleicht erfunden, und falls ja, tue es ihm heute leid. In XP schätzten Teams Storys erst in Zeit, dann in „idealen Tagen“, etwa drei echte Tage je Stück, und nannten diese dann Punkte. Er beklagt ihren Missbrauch: Mit ihnen vorherzusagen, „wann wir fertig sind“, ist bestenfalls schwach, und Teams nach Velocity zu vergleichen schädlich. Sein Rat: Lasst Schätzungen weg, die dem Team nichts nützen ([Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)).

Der Test: Hat ein Punktwert je eine Entscheidung geändert, behaltet die Punkte. Wenn nicht, ist die Einheit nicht euer Problem.

## Ein Team von Stunden auf Punkte umstellen

1. Wählt zwei oder drei fertige Storys, die alle kennen. Die kleine ist eine 2, die große eine 8.
2. Schätzt neue Storys gegen diese, nicht gegen die Uhr. Die Frage ist: „Größer als das Login-Formular?“
3. Veröffentlicht keine Umrechnungstabelle. Sie wird benutzt.
4. Messt die Velocity über ein paar Sprints, bevor ihr damit etwas versprecht.
5. Lasst Stunden, wo sie hingehören: Verträge, Abrechnung, Launch-Plan.

## In Free Planning Poker

Standard ist Fibonacci, daneben gibt es modifizierte Fibonacci, T-Shirt-Größen und Zweierpotenzen. Schätzt dein Team in Stunden, lege einen eigenen Kartensatz an, etwa `1 2 4 8 16 24 40`. Er fasst bis zu 20 Karten, jede eine Zahl oder ein Kurzname mit Zahl.

Jede Karte hat eine Zahl, doch den Abstand zweier Stimmen misst der Raum in Positionen des Kartensatzes. Einigkeit und fast Einigkeit funktionieren mit Stunden, Punkten oder Größen gleich.

Der Raum berechnet keine Velocity und rechnet keine Einheiten um. Am Ende listet die Zusammenfassung jedes Thema mit Endwert, zum Kopieren als Markdown oder Exportieren als CSV in deinen Tracker.

## Quellen

Gelesen am 2026-12-09.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
