---
title: "User Story aufteilen: wann?"
heading: "Große Streuung: Wann die Story teilen?"
description: "Drei Zeichen beim Planning Poker, dass eine Story zu groß ist."
published: 2026-11-22
figure: split
updated: 2026-12-22
draft: false
questions:
  - question: Was meint der Raum mit „Uneinig“?
    answer: "Uneinig ist eine Runde, in der die Karten weiter auseinanderliegen als benachbarte Karten des Kartensets. Die Zusammenfassungszeile lautet dann „Uneinig: 3 bis 13“, und die Ergebniskarte nennt den niedrigsten und den höchsten Platz, zum Beispiel „Anna am niedrigsten, Ben am höchsten.“ Sie beschreibt die Stimmen. Ob die Story geteilt werden soll, entscheidet das Team."
  - question: Wie viele Neuabstimmungen sind zu viel?
    answer: "Meist reicht eine zweite Abstimmung, nachdem die beiden Ausreißer gesprochen haben. Ist ein Team nach der dritten immer noch uneinig, muss die Story geklärt, geteilt oder vom Product Owner entschieden werden."
  - question: Sollten wir den Durchschnitt festlegen?
    answer: "Nein. Ein Durchschnitt wirkt effizient und verdeckt die Uneinigkeit, die etwas über die Story sagt. Bei einem Zahlen-Kartenset zeigt der Raum den Durchschnitt in der Tischmitte neben den Karten."
  - question: Wer erklärt zuerst, wenn sich die Karten unterscheiden?
    answer: "Die beiden mit der niedrigsten und der höchsten Karte. Der Raum nennt beide im Ergebnis. Die hohe Schätzung weist oft auf versteckte Arbeit oder ein Risiko hin, die niedrige auf eine Abkürzung, die die anderen nicht gesehen haben."
  - question: Was, wenn die Streuung nur zwei benachbarte Karten umfasst?
    answer: "Das nennt der Raum fast einig. Ein Team braucht genug Einigkeit für die Entscheidung, der die Schätzung dient, keine gleichen Karten. Es wählt unter „Entscheiden“ einen Endwert oder stimmt noch einmal ab."
---

Wann sollte ein Team eine Story aufteilen, statt noch einmal darüber abzustimmen? Teilt sie, wenn die Personen mit der niedrigsten und der höchsten Karte unterschiedlich viel Arbeit beschreiben, wenn selbst eine [zweite Abstimmung](/glossary/re-vote) sie nicht zusammenbringt oder wenn die Schätzung über dem größten Wert liegt, die dein Team noch in einen Sprint nimmt.

## Was der Raum beim Aufdecken zeigt

Nach dem Aufdecken sagt eine Zusammenfassungszeile, was von drei Dingen passiert ist:

- **[Einig](/glossary/consensus).** Alle Karten sind gleich, und dieser Wert wird zum Endwert des Themas.
- **Fast einig.** Die Karten liegen auf benachbarten Positionen des Kartensets.
- **Uneinig.** Die Karten liegen weiter auseinander. Die Zeile lautet „Uneinig: 3 bis 13“, und die Ergebniskarte nennt beide Enden: „Anna am niedrigsten, Ben am höchsten.“

Der Abstand wird in Positionen des Kartensets gemessen, das gilt also auch für [T-Shirt-Größen](/glossary/t-shirt-sizing). „Uneinig“ beschreibt die Stimmen, nicht die Story: Ob sie geschnitten wird, entscheidet das Team. **Entscheiden** unter dem Tisch bietet bis zu drei Karten zwischen Median und Durchschnitt an, und ein Klick legt den Wert fest. **Neu abstimmen** behält das Thema und räumt die Karten ab.

## Drei Zeichen, dass die Story zu groß ist

**Die beiden Ausreißer beschreiben verschiedene Arbeit.** Lasst beide erklären. Die hohe Karte deckt oft versteckte Arbeit oder ein Risiko auf, die niedrige eine Abkürzung ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Nennt die Person mit der höchsten Karte einen Teil, den die mit der niedrigsten nicht mitgerechnet hat, stecken wahrscheinlich zwei Storys darin.

**Die Stimmen nähern sich nicht an.** Noch einmal abzustimmen kostet im Raum wenig, ein drittes Mal bringt selten etwas. Liegt eine Story dann noch auseinander, muss sie geklärt, geteilt oder vom Product Owner entschieden werden ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**Die Schätzung liegt über eurer Obergrenze.** Refinement heißt, Backlog-Einträge in kleinere, genauere zu zerlegen, und die Größe schätzen die Entwickler, die die Arbeit machen ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Legt eine Obergrenze fest und teilt, was darüber liegt. So eine große Story passt selten in einem Stück in einen Sprint.

## So teilt ihr sie

Schneidet entlang von etwas, das Nutzer sehen, nicht entlang der Code-Schichten. Die Muster stammen aus dem [Splitting-Guide von Humanizing Work](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/):

- **Arbeitsschritte.** Zuerst ein dünner Durchstich durch den ganzen Ablauf, danach die Schritte dazwischen.
- **Operationen.** In einer Story über das „Verwalten“ stecken oft Anlegen, Ändern und Löschen.
- **Regeln oder Daten.** Zuerst eine Regel oder eine Datenart, die übrigen als eigene Storys.
- **Einfach und komplex.** Baut die einfachste Version und macht jede Variante zu einer eigenen Story.
- **Spike.** Weiß niemand, wie man es baut, untersucht es zuerst mit festem Zeitlimit. Der Guide nennt das den letzten Ausweg.

## Nach der Entscheidung

Wird die Story geteilt, fügt die kleineren Storys als Themen in den Raum ein, eine pro Zeile, und schätzt sie einzeln. Bleibt sie ganz, legt unter **Entscheiden** einen Wert fest. Greift nicht zum Durchschnitt: Er wirkt effizient und verdeckt die Uneinigkeit, und die ist eine Information ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Auch eine Rückfrage oder eine Produktentscheidung kann eine festgefahrene Runde beenden, probiert das also zuerst. Aufteilen ist für den Fall, dass in der Story zwei Aufgaben stecken. Lässt sich keine Hälfte benennen, weiß das Team noch nicht genug: Schreibt auf, was fehlt, und nehmt die nächste Story.

## Quellen

Gelesen am 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (gelesen am 24.12.2026)
