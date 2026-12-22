// The words of the documentation index at /es/docs in Spanish, in the terms of docs/v9/glossary-i18n.md (tú-form), with the
// groups and slugs of the English index (strings.docs-index.ts); change them together. A draft until a speaker has read it
// (data/landing-languages.ts).
import { article } from './strings.frame.es.ts'
import type { DocsIndexWords } from './strings.docs-index.ts'

export const words: DocsIndexWords = {
  title: 'Documentación',
  description:
    'Cómo funciona Free Planning Poker: abrir una sala, jugar una ronda, gestionar la sala y qué hacer cuando algo falla.',
  lead: 'Cómo funciona Free Planning Poker, una página por función. ¿Primera vez? Empieza por la primera página y lee después el grupo que necesites.',
  start: { label: 'Empieza aquí', more: 'Leer la primera página' },
  pages: (count) => (count === 1 ? '1 página' : `${count} páginas`),
  contributors: article.docs.contributors,
  contributorsHref: article.docs.contributorsHref,
  built: 'Cómo está hecha la sala, con sus reglas y un simulador para probar (en inglés).',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Abrir una sala',
      text: 'Crear una sala, volver a encontrarla y ponerle nombre.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Jugar una ronda',
      text: 'La mesa, la ronda y los temas, desde la primera carta hasta el valor final.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Gestionar la sala',
      text: 'Quién entra, cómo se comporta la sala y cómo se ve.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'Cuando algo falla',
      text: 'La conexión, los errores y cómo avisarnos.',
      pages: ['connection', 'feedback'],
    },
  ],
}
