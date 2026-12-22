// The words of the documentation index at /de/docs in German, in the terms of docs/v9/glossary-i18n.md (du-form), with the
// groups and slugs of the English index (strings.docs-index.ts); change them together. A draft until a speaker has read it
// (data/landing-languages.ts).
import { article } from './strings.frame.de.ts'
import type { DocsIndexWords } from './strings.docs-index.ts'

export const words: DocsIndexWords = {
  title: 'Dokumentation',
  description:
    'So funktioniert Free Planning Poker: einen Raum öffnen, eine Runde spielen, den Raum verwalten und was du tust, wenn etwas schiefgeht.',
  lead: 'So funktioniert Free Planning Poker, eine Seite pro Funktion. Neu hier? Beginne mit der ersten Seite und lies dann die Gruppe, die du brauchst.',
  start: { label: 'Hier beginnen', more: 'Die erste Seite lesen' },
  pages: (count) => (count === 1 ? '1 Seite' : `${count} Seiten`),
  contributors: article.docs.contributors,
  contributorsHref: article.docs.contributorsHref,
  built: 'Wie der Raum gebaut ist, mit Regeln und Simulator zum Ausprobieren (auf Englisch).',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Einen Raum öffnen',
      text: 'Einen Raum anlegen, wiederfinden und benennen.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Eine Runde spielen',
      text: 'Der Tisch, die Runde und die Themen, von der ersten Karte bis zum Endwert.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Den Raum verwalten',
      text: 'Wer hineinkommt, wie sich der Raum verhält und wie er aussieht.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'Wenn etwas nicht stimmt',
      text: 'Die Verbindung, Fehler und wie du uns Bescheid gibst.',
      pages: ['connection', 'feedback'],
    },
  ],
}
