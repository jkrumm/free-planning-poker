// Every word of lab slot calm at /lab/calm (components/lab-calm), English only. The slot's builder edits this file and
// its directory, nothing else (lib/lab.ts). Each claim's source: docs/design/lab-calm.md.
import { landing } from './strings.landing.en.ts'
import { strings } from './strings.en.ts'

export const labCalm = {
  title: 'Free planning poker',
  description:
    'Free planning poker in one link: the simplest way to run planning poker. No sign-up, share a link and play. Free, and it stays free.',
  hero: {
    title: 'Free planning poker in one link',
    text: 'The simplest way to run planning poker. No sign-up: share the link and your team plays at one table. Free, and it stays free.',
    facts: ['30 players a room', 'No cap on rounds', 'Open source'],
    table: 'Play a round with three teammates',
  },
  start: strings.start,
  // The game's own words and the demo room's topics: the landing page's, so the island says what it says there.
  game: landing.game,
  demo: landing.demo,
  play: landing.play,
  features: {
    title: 'What the room does',
    text: 'One table, everything a refinement needs, nothing to set up.',
    result: {
      title: 'The result card',
      text: 'Who played which card, the average, and who should explain first.',
    },
    link: {
      title: 'One link seats the team',
      text: 'No account and no sign-up. Open a room, send the link, everyone is in.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    players: {
      figure: '30',
      title: 'Players a room',
      text: 'No cap on rounds or rooms, and no ads.',
    },
    topics: {
      title: 'Topics by paste',
      text: 'Paste ticket keys or links, or drop the CSV export of your tracker.',
      items: landing.features.tracker.items,
    },
    decks: {
      title: 'Flexible decks',
      text: 'Fibonacci, T-shirt sizes, powers of two or your own cards.',
      names: landing.features.decks.names,
    },
    reactions: {
      title: 'Reactions',
      text: 'Throw an emoji at a teammate or at the table.',
    },
    lock: {
      title: 'Password-protected rooms',
      text: 'Lock a room with a password. The invite link carries it.',
      label: 'Password',
      sample: 'orbit-4821',
    },
    summary: {
      title: 'Markdown and CSV',
      text: 'Every topic with its final value: copy it as Markdown or export it as CSV.',
      formats: ['Markdown', 'CSV'],
    },
    seats: {
      title: 'Spectators and seats',
      text: 'Watch the table without a card, and remove a seat that left.',
    },
    languages: {
      title: 'Six languages',
      text: "The room follows each player's browser language.",
    },
    free: {
      title: 'Free and open source',
      text: 'No ads, and we do not set a cookie, so there is no banner. Every line is public.',
      link: { text: 'Source on GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    },
  },
}
