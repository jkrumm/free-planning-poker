// The words of the documentation index at /pt-br/docs in Brazilian Portuguese, in the terms of docs/v9/glossary-i18n.md,
// with the groups and slugs of the English index (strings.docs-index.ts); change them together. A draft until a speaker
// has read it (data/landing-languages.ts).
import { article } from './strings.frame.pt-br.ts'
import type { DocsIndexWords } from './strings.docs-index.ts'

export const words: DocsIndexWords = {
  title: 'Documentação',
  description:
    'Como o Free Planning Poker funciona: criar uma sala, jogar uma rodada, cuidar da sala e o que fazer quando algo dá errado.',
  lead: 'Como o Free Planning Poker funciona, uma página por recurso. Chegou agora? Comece pela primeira página e depois leia o grupo de que precisar.',
  start: { label: 'Comece aqui', more: 'Ler a primeira página' },
  pages: (count) => (count === 1 ? '1 página' : `${count} páginas`),
  contributors: article.docs.contributors,
  contributorsHref: article.docs.contributorsHref,
  built: 'Como a sala é feita, com as regras e um simulador para testar (em inglês).',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Criar uma sala',
      text: 'Crie uma sala, encontre-a de novo e dê um nome a ela.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Jogar uma rodada',
      text: 'A mesa, a rodada e os tópicos, da primeira carta ao valor final.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Cuidar da sala',
      text: 'Quem entra, como a sala se comporta e que cara ela tem.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'Quando algo dá errado',
      text: 'A conexão, os erros e como avisar a gente.',
      pages: ['connection', 'feedback'],
    },
  ],
}
