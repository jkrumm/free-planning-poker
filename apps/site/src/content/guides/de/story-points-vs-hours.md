---
title: "Story Points in Stunden umrechnen?"
heading: "Story Points oder Stunden?"
description: "Warum ein fester Faktor nicht trägt und wie ihr trotzdem zu einem Termin kommt."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "Lassen sich Story Points in Stunden umrechnen?"
    answer: "Nicht mit festem Faktor, denn dann hängt die Schätzung wieder an der Person, die die Arbeit macht. Für einen Termin teilst du die offenen Punkte durch die Punkte, die das Team pro Sprint schafft."
  - question: "Verlangt Scrum Story Points?"
    answer: "Nein. Der Scrum Guide von 2020 erwähnt sie nicht. Er sagt, dass die Entwickler, die die Arbeit machen werden, für die Größenschätzung verantwortlich sind, und überlässt die Einheit dem Team."
  - question: "Können zwei Teams ihre Velocity vergleichen?"
    answer: "Nein. Jedes Team eicht seine Skala selbst, eine 5 in einem Team ist also keine 5 in einem anderen. Die Velocity eines Teams sagt nur etwas über dieses Team."
  - question: "Kann man im Raum in Stunden schätzen?"
    answer: "Ja. Lege ein eigenes Kartenset mit den Stundenwerten deines Teams an. Jede Karte ist eine Zahl oder ein Kurzname mit Zahl, etwa 1d=8."
---

[Story Points](/glossary/story-points) oder Stunden? Schätze das Backlog in Story Points. Nimm Stunden für eine Aufgabe, die eine Person diese Woche erledigt, und überall dort, wo Geld oder ein fester Termin dranhängt. Rechne nie mit festem Faktor um.

## Der Unterschied

| | Story Points | Stunden |
|-|-|-|
| Die Frage | Wie groß ist das im Vergleich zu dem? | Wie lange dauert das? |
| Hängt ab von | Der gemeinsamen Skala des Teams | Der Person, die die Arbeit macht |
| Unterbrechungen | Gehen mit der Zeit in die [Velocity](/glossary/velocity) ein | Fehlen oft |
| Passt zu | [Sprint Planning](/glossary/sprint-planning) und Backlog-Reihenfolge | Terminen, Budgets, abrechenbarer Arbeit |

Die Tabelle folgt dem [Vergleich von Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Punkte sind eine gemeinsame Größe

Ein Story Point steht für den Aufwand, einen Backlog-Eintrag fertigzustellen: die Menge an Arbeit, ihre Komplexität und das Risiko darin ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)). Aufwand braucht trotzdem Zeit. Nur ist ein Punkt keine feste Stundenzahl. Allein die Verhältnisse zählen: Eine 2 ist doppelt so viel Aufwand wie eine 1, egal wer sie übernimmt.

Nimm zwei erfundene Entwickler, die drei Storys schätzen. Der neuere braucht für jede mehr Stunden.

| Story | Ana, Stunden | Ben, Stunden | Team, Punkte |
|-|-|-|-|
| Login-Formular | 4 | 10 | 1 |
| Passwort zurücksetzen | 8 | 20 | 2 |
| Single Sign-on | 20 | 50 | 5 |

Ihre Stunden stimmen nie überein. Ihre Rangfolge schon: Das Zurücksetzen ist doppelt so groß wie das Login-Formular, Single Sign-on fünfmal so groß. Über diese Rangfolge kann ein Team abstimmen.

Genauer sind Punkte nicht. In einem Experiment von 2022 wurden 102 professionelle Entwickler zufällig eingeteilt, dieselben Aufgaben in Punkten oder in Arbeitsstunden zu schätzen. Die Schätzungen in Punkten waren ungenauer und dauerten länger ([Jørgensen und Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)). Ihr Nutzen: Das Team kann sich gemeinsam auf eine Größe festlegen.

## Stunden gehören in die Story

Ist eine Story bemessen, kann die Person, die sie übernimmt, sie in Aufgaben teilen und diese für die Woche in Stunden planen. Der Plan prüft, ob die Story in den Sprint passt. Niemand addiert diese Stunden zu einer Summe für die Story oder rechnet sie in Punkte um. Ergeben die Aufgaben zwei Wochen, ist die Story zu groß.

## Warum ein Umrechnungsfaktor nicht trägt

„Ein Punkt sind acht Stunden“ klingt harmlos. Für schnelle Entwickler kann ein Punkt 2 Stunden sein, für Junioren 8 ([Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Ein fester Faktor macht die Schätzung wieder von der Person abhängig, und eine Führungskraft rechnet daraus ein Datum.

## Termine kommen aus eurer Historie

Aus Punkten wird ein Datum durch die Velocity, die Punkte, die ein Team pro Sprint schafft. Teile den Rest durch deinen schnellsten und deinen langsamsten Sprint der letzten Zeit und nenne beide Werte. In einem erfundenen Beispiel sind 120 Punkte offen und in den Sprints wurden 17 bis 23 geschafft, die Antwort ist also sechs bis acht Sprints. Meetings und Unterbrechungen stecken schon in dieser Zahl.

Die Prognose ruht auf eurer Historie, nicht auf der Einheit. Eine Studie über 55 Projekte ergab, dass gezählte Storys etwa so gut vorhersagen wie summierte Punkte, beides mit großer Unsicherheit ([Little und Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)). Ändern sich die Leute oder die Referenz-Storys, miss neu.

## Wann du Stunden nimmst

- **Jemand bezahlt pro Stunde.** Wer nach Zeit bezahlt, will Zeitangaben.
- **Der Termin steht fest.** Budgets, Kundenverträge und feste Launches verlangen meist Zeitschätzungen, auf einer anderen Ebene als die Sprint-Schätzung ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Eine Person macht die Arbeit.** Punkte überbrücken unterschiedliches Tempo, und hier gibt es nichts zu überbrücken.

Dauert fast jede Story unter einem Tag, lass die Schätzung weg und zähle, was ihr pro Woche fertigstellt. Scrum verlangt auch keine Punkte: Der [Scrum Guide](https://scrumguides.org/scrum-guide.html) überlässt die Einheit den Entwicklern, die die Arbeit machen.

## Von Stunden auf Punkte umsteigen

1. Wählt zwei oder drei fertige Storys, an die sich alle erinnern. Die kleine ist eine 2, die große eine 8.
2. Schätzt neue Storys gegen diese, nicht gegen die Uhr.
3. Veröffentlicht keine Umrechnungstabelle. Sonst wird sie auch benutzt.
4. Messt die Velocity über ein paar Sprints, bevor ihr damit etwas versprecht.

Ron Jeffries, der die Story Points vielleicht erfunden hat, rät, Schätzungen wegzulassen, die einem Team nichts bringen ([Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)). Nimm das als Test: Nenne eine Entscheidung, die sich wegen eines Punktwerts geändert hat. Gelingt dir das nicht, ist die Einheit nicht dein Problem.

## Im Raum

Fibonacci ist das Standard-Kartenset. Ein Team, das in Stunden schätzt, kann ein eigenes anlegen, etwa `1 2 4 8 16 24 40`, mit bis zu 20 Karten. Der Raum berechnet keine Velocity und rechnet keine Einheiten um. Seine Zusammenfassung listet jedes Thema mit Endwert, zum Kopieren als Markdown oder Exportieren als CSV.

## Quellen

Gelesen am 2026-12-22.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
