---
title: "Planning Poker remote: so geht’s"
heading: "Remote schätzen mit Planning Poker"
description: "Vorbereitung, Ablauf pro Thema, Zeitzonen und was verteilt schiefgeht."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: Brauchen wir noch einen Videocall?
    answer: "Ja. Der Raum zeigt die Karten und das Ergebnis, nicht das Gespräch. Eine Schätzung lebt von der Diskussion über die Streuung, und dafür muss man miteinander reden."
  - question: Kann man schon vor dem Meeting abstimmen?
    answer: "Nicht zuverlässig. Der Raum ist für eine Live-Sitzung gebaut: Ohne Verbindung hält er einen Platz samt Karte zwei Minuten lang und gibt ihn dann frei."
  - question: Sollte das automatische Aufdecken an sein?
    answer: "Lass es anfangs aus. Ein Tab, der seit 30 Sekunden verborgen ist, gilt als abwesend und hält den Countdown nicht auf. Wer gerade anderswo ein Ticket liest, kann die Abstimmung verpassen."
  - question: Wie lang sollte eine Sitzung sein?
    answer: "Kurz und mit fester Timebox. Atlassian schlägt zwei Stunden für die erste Refinement-Sitzung und eine Stunde für jede weitere vor. Hört zur gebuchten Zeit auf und parkt den Rest."
---

Wie läuft eine [Planning-Poker-Sitzung](/glossary/planning-poker) remote ab? Teile die Storys vor dem Call. Stimmt verdeckt ab und deckt gleichzeitig auf. Hört zuerst, wer am niedrigsten und am höchsten lag, und parkt, was nach der zweiten Abstimmung noch unklar ist.

## Vor dem Call

**Wähle die Storys aus.** Nimm, woran das Team bald arbeitet, stelle sicher, dass der Product Owner Fragen zu jeder beantworten kann, und schick die Liste einen Tag vorher.

**Buche einen festen Termin.** Nach der ersten [Refinement-Sitzung](/glossary/backlog-refinement), die auch zwei Stunden brauchen kann, reicht eine Stunde ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Hört zur gebuchten Zeit auf und parkt den Rest.

**Richte den Raum ein.** Ein neuer Raum braucht kein Konto. Ein Team, das wiederkommt, kann einen Namen buchen, der ihm nach dem letzten Besuch noch sechs Monate erhalten bleibt. Alle, die den Link oder die Nummer haben, können beitreten. Sperre den Raum also mit einem Passwort, falls Außenstehende ihn finden könnten, und schick diesen Einladungslink nur ans Team.

**Lade die Themen.** Tippe eines pro Zeile, füge Zeilen ein, die mit einem Ticket-Schlüssel beginnen, oder zieh den CSV-Export aus Jira, Linear, GitHub oder Azure DevOps hinein. Der Raum fasst bis zu 200 offene Themen.

**Benenne zwei Personen.** Eine leitet die Sitzung und deckt auf, eine schreibt die Annahmen mit.

## Vor dem ersten Thema klären

| Frage | Eine brauchbare Antwort |
|-|-|
| Was bedeutet eine `?`-Karte? | „Ich verstehe die Story noch nicht.“ Der Product Owner erklärt, dann stimmt das Team noch einmal ab. |
| Was bedeutet die Pausenkarte? | Das Team macht fünf Minuten Pause. |
| Was ist hier eine kleine Story? | Ein oder zwei fertige Storys, an die sich alle erinnern. |
| Welches Kartenset? | Fibonacci, außer das Team hat einen Grund zu wechseln. |

## Pro Thema

1. Der Product Owner stellt eine Story vor.
2. Das Team stellt Fragen und klärt, was „fertig“ heißt.
3. Alle, die die Arbeit machen, wählen verdeckt eine Karte.
4. Aufdecken. Bis dahin schickt der Server deine Karte an keinen anderen Browser.
5. Wer am niedrigsten und am höchsten lag, erklärt zuerst, warum.
6. Legt einen Wert fest oder stimmt noch einmal ab.
7. Immer noch uneinig? Parkt die Story und schreibt die offene Frage auf.

Ziel ist genug Einigkeit für die Entscheidung, der die Schätzung dient, nicht lauter gleiche Karten. Der Raum zeigt das Thema in der Rundenleiste, und das Ticket kann in einem zweiten Fenster liegen.

## Was remote schiefgeht

Alle machen nebenbei etwas anderes, oder eine Person bringt das Team auf eine Zahl, bevor die anderen nachgedacht haben. Verdeckte Karten lösen das zur Hälfte. Die andere Hälfte ist, leisem Widerspruch Raum zu geben ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): Fragt die stille Person mit Namen.

**Jemand hat nicht abgestimmt.** Die Karte „Stimmen“ neben dem Tisch nennt, wer fehlt. Nach 20 Sekunden, sobald eine Karte liegt, können alle diese Person anstupsen.

**Jemand ist in einem anderen Tab.** Ein Tab, der seit 30 Sekunden verborgen ist, gilt als abwesend, und das automatische Aufdecken kann ohne diese Stimme starten. Lass es aus, wenn dein Team Tickets in einem anderen Tab liest.

**Eine Verbindung bricht ab.** Beim Neuladen oder bei einem kurzen Netzausfall bleiben Platz und Karte zwei Minuten erhalten.

**Das halbe Team sitzt in einem Büro.** Es ist sehr schwer, Remote-Mitarbeitende wirksam einzubinden, wenn die meisten am selben Ort sitzen ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Alle sollten vom eigenen Laptop mit eigener Kamera teilnehmen, auch die fünf, die sich einen Besprechungsraum teilen.

**Das Team spricht mehrere Sprachen.** Jede Person liest den Raum in ihrer eigenen: Englisch, Deutsch, Spanisch, Französisch, vereinfachtes Chinesisch oder brasilianisches Portugiesisch. Die letzten vier sind als Beta markiert, bis jemand, der die Sprache spricht, sie gelesen hat.

**Jemand nutzt das Handy.** Auch dort funktioniert der Raum.

## Zeitzonen

Eine Live-Sitzung braucht eine Stunde, die alle schaffen. Gibt es keine, teilt das Schätzen nach Regionen auf, sodass jedes Team seine eigenen Storys schätzt, oder lasst die Entwickler schriftlich im Ticket kommentieren und entscheidet darüber im nächsten gemeinsamen Zeitfenster.

## Nach dem Call

Die Zusammenfassung listet jedes Thema mit Wert, [Streuung](/glossary/spread), Runden und Dauer auf. Kopiere sie als Markdown oder exportiere sie als CSV in deinen Tracker: Der Raum schreibt nichts zurück. Die Themen bleiben im Raum gespeichert, eine geparkte Story ist also nächste Woche noch da.

Ziehen sich die Sitzungen, prüft in der Auswertung des Raums die typische Streuung und den Median der Zeit bis zum Aufdecken. Eine große Streuung bei vielen Storys liegt eher daran, wie die Tickets geschrieben sind, als am Call.

## Quellen

Gelesen am 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
