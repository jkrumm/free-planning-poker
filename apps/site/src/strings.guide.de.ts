import type { GuideWords } from './strings.guide.en.ts'

export const guideDe: GuideWords = {
  topic: 'Checkout: mit gespeicherter Karte bezahlen',
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: 'Der Tisch in jedem Schritt der Runde',
    quotes: [
      {
        name: 'Friederike',
        card: '3',
        text: 'Die Karte behält der Zahlungsanbieter. Wir ergänzen einen Button.',
      },
      {
        name: 'Pål',
        card: '13',
        text: 'Wir speichern die Kartennummern selbst, verschlüsselt und auditiert.',
      },
    ],
  },
  hidden: {
    legend: 'Wie die Runde beginnt',
    hidden: 'Niemand hat eine Zahl genannt',
    said: 'Mara hat „5“ gesagt',
    hiddenResult: 'Von 3 bis 13. Zwei haben etwas zu erklären.',
    saidResult: 'Von 5 bis 8. Es sieht aus, als wären sich alle einig.',
    note: 'Ein Beispiel mit erfundenen Stimmen.',
  },
  wheel: {
    label: 'Mittlere Antwort (Median) je nach Zahl auf dem Glücksrad',
    stopped: 'Rad',
    answer: 'Median',
    note: 'Zwei Gruppen, zwei Zahlen auf dem Rad',
    source: 'Tversky und Kahneman, 1974.',
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: 'Runden, in denen alle dieselbe Karte wählten, nach Zahl der Abstimmenden',
    voters: '{from} bis {to}',
  },
  cards: {
    label: 'Wie oft jede Fibonacci-Karte gewählt wurde',
    note: 'Wie oft jede Karte gewählt wurde, in {votes} Stimmen',
  },
  period: 'Unsere eigenen Räume, {period}.',
  periodSpan: '{from} bis {to}',
  dates: {
    label:
      'Offene Punkte nach jedem Sprint, beim langsamsten und beim schnellsten Tempo der letzten Zeit',
    left: '{points} Punkte offen',
    fast: '{points} pro Sprint',
    slow: '{points} pro Sprint',
    sprint: 'Sprint {number}',
    range: 'Fertig in Sprint {from} oder {to}',
    note: 'Ein Beispiel.',
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: 'Planning Poker, erste Sitzung',
    box: '☐',
    copy: 'Zettel kopieren',
    copied: 'Kopiert',
  },
  start: {
    title: 'Dein Raum',
    text: 'Öffne einen und füge seinen Link in dieselbe Einladung ein.',
  },
  questions: 'Fragen',
}
