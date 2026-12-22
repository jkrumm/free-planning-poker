// The words of the documentation index at /fr/docs in French, in the terms of docs/v9/glossary-i18n.md (vous), with the
// groups and slugs of the English index (strings.docs-index.ts); change them together. A draft until a speaker has read it
// (data/landing-languages.ts).
import { article } from './strings.frame.fr.ts'
import type { DocsIndexWords } from './strings.docs-index.ts'

export const words: DocsIndexWords = {
  title: 'Documentation',
  description:
    'Comment fonctionne Free Planning Poker : ouvrir une salle, jouer un tour, gérer la salle et quoi faire quand quelque chose ne va pas.',
  lead: 'Comment fonctionne Free Planning Poker, une page par fonction. Vous débutez ? Commencez par la première page, puis lisez le groupe dont vous avez besoin.',
  start: { label: 'Commencer ici', more: 'Lire la première page' },
  pages: (count) => (count === 1 ? '1 page' : `${count} pages`),
  contributors: article.docs.contributors,
  contributorsHref: article.docs.contributorsHref,
  built: 'Comment la salle est faite, avec ses règles et un simulateur à essayer (en anglais).',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Ouvrir une salle',
      text: 'Créer une salle, la retrouver et lui donner un nom.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Jouer un tour',
      text: 'La table, le tour et les sujets, de la première carte à la valeur finale.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Gérer la salle',
      text: 'Qui entre, comment la salle se comporte et à quoi elle ressemble.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'Quand quelque chose cloche',
      text: 'La connexion, les erreurs et comment nous le dire.',
      pages: ['connection', 'feedback'],
    },
  ],
}
