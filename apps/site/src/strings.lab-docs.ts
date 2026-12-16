// Every visible word of the documentation index challenger at /lab/docs (components/lab-docs), English only: a lab
// route on the beta build, kept out of the sitemap like the landing challengers. The pages' own titles and
// descriptions come from the docs collection; this file only groups them.
import { strings } from './strings.en.ts'

export const labDocs = {
  title: 'Documentation',
  description:
    'How Free Planning Poker works: start a room, play a round, run your room, and what to do when something goes wrong.',
  lead: 'How Free Planning Poker works, one page per feature. New here? Start with the first page, then read the group you need.',
  start: { label: 'Start here', more: 'Read the first page' },
  pages: (count: number) => (count === 1 ? '1 page' : `${count} pages`),
  contributors: strings.docs.contributors,
  contributorsHref: strings.docs.contributorsHref,
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Start a room',
      text: 'Make a room, find it again and give it a name.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Play a round',
      text: 'The table, the round and the topics, from the first card to the final value.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Run your room',
      text: 'Who gets in, how the room behaves and how it looks.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'When something is off',
      text: 'The connection, errors and how to tell us.',
      pages: ['connection', 'feedback'],
    },
  ],
} as const
