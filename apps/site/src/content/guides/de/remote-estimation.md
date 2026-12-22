---
title: "Remote schätzen: Wie läuft eine Planning-Poker-Sitzung ab?"
description: "Themen vorab schicken, verdeckt abstimmen, gleichzeitig aufdecken, zuerst Höchste und Niedrigste hören, Unklares parken. Remote Planning Poker Schritt für Schritt."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: Brauchen wir noch einen Videocall?
    answer: "Ja. Der Raum zeigt die Karten und das Ergebnis, nicht das Gespräch. Begründet wird eine Schätzung in der Diskussion über die Streuung, und die braucht Stimmen."
  - question: Kann man schon vor dem Meeting abstimmen?
    answer: "Nicht zuverlässig. Der Raum ist für eine Live-Sitzung gebaut: Ohne Verbindung hält er einen Platz samt Karte zwei Minuten lang und gibt ihn dann frei."
  - question: Sollte das automatische Aufdecken an sein?
    answer: "Lass es anfangs aus. Ein Tab, der seit 30 Sekunden verborgen ist, gilt als abwesend und hält den Countdown nicht auf. Wer anderswo eine Beschreibung liest, kann die Abstimmung verpassen."
  - question: Wie lang sollte eine Sitzung sein?
    answer: "Kurz. Laut Atlassian brauchen die meisten Teams etwa 30 Minuten für das Backlog Refinement. Hört zur gebuchten Zeit auf und parkt den Rest."
---

Wie läuft eine [Planning-Poker-Sitzung](/glossary/planning-poker) remote ab? Teile die Themen vor dem Call. Stimmt verdeckt ab und deckt gleichzeitig auf. Hört zuerst die niedrigste und die höchste Stimme und parkt, was nach drei Runden noch unklar ist. Die Reihenfolge zählt mehr als das Tool.

## Vor dem Call

**Wähle die Themen aus.** Nimm, woran das Team bald arbeitet, und stelle sicher, dass der Product Owner Fragen zu jedem beantworten kann. Schick die Liste einen Tag vorher, damit niemand etwas zum ersten Mal liest, während die anderen warten.

**Buche einen kurzen Termin.** Laut Atlassian brauchen die meisten Teams etwa 30 Minuten für das [Backlog Refinement](/glossary/backlog-refinement) ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Hört zur gebuchten Zeit auf und parkt den Rest.

**Richte den Raum ein.** Ein neuer Raum braucht einen Klick und kein Konto, und der Einladungslink wird kopiert, wenn der Browser es erlaubt. Ein Team, das wiederkommt, kann einen Namen für den Raum buchen. Er bleibt ihm sechs Monate nach dem letzten Besuch erhalten. Ein neuer Raum steht allen offen, die Link oder Nummer haben. Sperre ihn mit einem Passwort, falls Außenstehende auf die Nummer stoßen könnten. Der Einladungslink trägt dann das Passwort, also schick ihn nur ans Team.

**Lade die Themen.** Tippe ein Thema pro Zeile, füge Zeilen ein, die mit einem Tracker-Schlüssel beginnen, oder zieh den CSV-Export aus Jira, Linear, GitHub oder Azure DevOps hinein. Der Raum fasst bis zu 200 Themen, die warten oder gerade geschätzt werden.

**Benenne zwei Personen.** Eine leitet die Sitzung und deckt auf, eine schreibt die Annahmen mit. Ein Raum hat keinen Besitzer, also kann jeder Spieler aufdecken, festlegen und weitergehen.

## Vor dem ersten Thema klären

| Frage | Eine brauchbare Antwort |
|-|-|
| Was bedeutet eine `?`-Karte? | „Ich verstehe das Thema noch nicht.“ Der Product Owner erklärt, dann stimmt das Team noch einmal ab. |
| Was bedeutet die Pausenkarte? | Das Team macht fünf Minuten Pause. |
| Was ist hier eine kleine Story? | Ein oder zwei fertige Einträge, an die sich alle erinnern, als Vergleich. |
| Welcher Kartensatz? | Fibonacci, der Standard im Raum, außer das Team hat einen Grund zu wechseln. |

## Pro Thema

1. Der Product Owner stellt ein Thema vor.
2. Das Team stellt Fragen und klärt, was „fertig“ heißt.
3. Alle, die die Arbeit machen, wählen verdeckt eine Karte. Die `?`-Karte ist eine Enthaltung.
4. Aufdecken. Bis dahin schickt der Server deine Karte an keinen anderen Browser.
5. Die niedrigste und die höchste Stimme erklären zuerst, wie sie denken.
6. Legt einen Wert fest oder stimmt noch einmal ab.
7. Nach drei Runden ohne Einigkeit: Parkt das Thema und schreibt die offene Frage auf.

Mountain Goat Software beschreibt denselben Ablauf. Ein bis drei Runden reichen meist. Mehr heißt, dass das Thema geklärt oder geteilt werden muss oder der Product Owner entscheiden sollte ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Ein Team braucht keine perfekte Übereinstimmung, nur genug für die Entscheidung, der die Schätzung dient.

Lasst das Thema auf dem Bildschirm, während ihr redet. Der Raum zeigt es in der Rundenleiste, und die Beschreibung im Tracker kann in einem zweiten Fenster liegen.

## Was remote schiefgeht

Remote Schätzen scheitert, wenn alle nebenbei anderes tun oder eine Person das Team auf eine Zahl einschwört, bevor die anderen nachgedacht haben. Mountain Goat Software rät der Moderation, leisem Widerspruch Raum zu geben ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Verdeckte Karten erledigen die halbe Arbeit. Die andere Hälfte ist, die stille Person namentlich zu fragen.

**Jemand hat nicht abgestimmt.** Die Stimmenkarte neben dem Tisch nennt, wer fehlt. Nach 20 Sekunden, sobald eine Karte liegt, können alle diese Person anstupsen.

**Jemand ist in einem anderen Tab.** Ist der Tab des Raums 30 Sekunden verborgen, wird dein Platz abgedunkelt: Du giltst als abwesend. Bei automatischem Aufdecken kann der Countdown ohne deine Stimme starten. Lass es aus, wenn dein Team Beschreibungen in einem anderen Tab liest. Lässt du es an, wähle eine Verzögerung, in der jemand noch abbrechen kann.

**Eine Verbindung bricht ab.** Beim Neuladen oder bei einem kurzen Netzausfall bleiben Platz und Karte zwei Minuten erhalten. Danach nimmt die Person neu Platz.

**Das halbe Team sitzt in einem Büro.** Gemischte Setups sind der schwierige Fall. Martin Fowler nennt es sehr schwer, externe Mitarbeitende wirksam einzubinden, wenn die meisten am selben Ort sitzen. Ein Remote-first-Team hat laut demselben Artikel keine Untergruppen an einem gemeinsamen Ort ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Alle sollten vom eigenen Laptop mit eigener Kamera teilnehmen, auch die fünf, die sich einen Besprechungsraum teilen. Sonst legt das Büro die Schätzung fest, während die Remote-Leute zusehen.

**Das Team spricht mehrere Sprachen.** Der Link trägt keine Sprache, also liest jede Person den Raum in ihrer eigenen. Zur Wahl stehen Englisch, Deutsch, Spanisch, Französisch, vereinfachtes Chinesisch und brasilianisches Portugiesisch. Die letzten vier sind als Beta markiert, bis jemand mit diesen Sprachkenntnissen sie durchgelesen hat.

**Jemand ist am Handy.** Auch dort funktioniert der Raum. Die Karten sind mit einem Daumen erreichbar.

## Zeitzonen

Eine Live-Sitzung braucht eine Stunde, die alle schaffen. Gibt es keine, hilft auch ein gemeinsamer Raum nicht. Teilt das Schätzen nach Regionen auf, jedes Team bemisst seine eigenen Themen, oder lasst die Entwickler schriftlich im Tracker kommentieren und klärt es in der nächsten gemeinsamen Zeit. Beides ist besser als eine Sitzung, in der das halbe Team schläft.
## Nach dem Call

Die Zusammenfassung listet jedes Thema mit Endwert, [Streuung](/glossary/spread), Rundenzahl und Dauer der Runden auf. Kopiere sie als Markdown oder exportiere sie als CSV und trag die Werte in deinen Tracker ein: Der Raum schreibt nichts dorthin zurück. Die Themen bleiben beim Raum, ein geparktes ist nächste Woche noch da.

Ziehen sich die Sitzungen, schau in die Auswertung des Raums. Sie zeigt die typische Streuung und die mittlere Zeit (Median) bis zum Aufdecken. Eine große Streuung bei vielen Themen ist ein Grund zu prüfen, wie die Beschreibungen verfasst sind.

## Quellen

Gelesen am 2026-12-09.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
