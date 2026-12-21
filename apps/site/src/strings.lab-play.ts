// Every word of lab slot play at /lab/play (components/lab-play), English only. Tour 2 (2026-12-21) made it the whole
// page, tour 3 (the same day) finished it; each claim's source: docs/design/lab-play.md.
import { landing } from './strings.landing.en.ts'
import { strings } from './strings.en.ts'

export const labPlay = {
  title: 'Free Planning Poker',
  description:
    'Free-Planning-Poker.com: the simplest way to estimate story points with your team. Share a link and play. No sign-up, unlimited rounds, open source.',
  hero: {
    // The owner's words of 2026-12-21: the wordmark, then the promise ("estimate your story points", v23), then how.
    mark: 'Free-Planning-Poker.com',
    line: 'The simplest way to estimate story points with your team.',
    text: 'Share a link and play. No sign-up, unlimited rounds.',
  },
  // The totals /analytics prints, from the same build snapshot (lib/stats-snapshot.ts), counted up in the hero (v32).
  proof: {
    votes: 'votes',
    rounds: 'rounds',
    rooms: 'rooms created',
    asOf: 'All time, as of',
  },
  start: strings.start,
  demo: {
    tag: 'Live demo',
    // The line under the table while the game plays by itself (components/landing/game.tsx, `auto`).
    auto: {
      label: 'Demo',
      line: 'It plays by itself until you reach for it.',
      take: 'Take a seat',
    },
  },
  // The game's own words and the demo room: the landing page's, so the island says what it says there.
  game: landing.game,
  room: landing.demo,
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
      text: 'No account. Open a room, send the link, everyone is in.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Decks for every team',
      text: 'Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own values. Every deck has ? and a break card.',
      names: ['Fibonacci', 'Modified', 'T-shirt', 'Powers of two'],
    },
    topics: {
      title: 'Topics, if you want them',
      text: 'A round needs no topic. Type one, or paste a list.',
      items: ['Checkout retries', 'Invoice PDF', 'Untitled topic'],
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
    spectators: {
      title: 'Spectators',
      text: 'Watch the table without a card. Play again in one step.',
    },
    timer: {
      title: 'Timer and auto reveal',
      text: 'Rounds end on time, cards turn by themselves.',
      time: '0:42',
    },
    languages: {
      title: 'Six languages',
      text: "The room follows each player's browser language.",
    },
  },
  // A custom deck as the room's settings take it (docs/settings.md): the two examples are typed, not offered decks.
  deck: {
    title: 'Make your own deck',
    text: 'Type up to 20 cards. Each card is a number, or a name of up to 8 characters with its number. The number is what the statistics compare.',
    field: 'Your own deck',
    examples: [
      { name: 'Fruit', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Buildings', typed: 'Shed=1 House=2 Office=3 Tower=5 Highrise=8' },
    ],
    note: 'Every deck also has ? and the break card.',
  },
  devices: {
    title: 'Works on every device',
    text: 'Phone, tablet or laptop: the table fits the screen, for up to 30 players in one room.',
    figure: '30',
    figureText: 'players at one table',
  },
  tickets: {
    title: 'Use it with your planning tool',
    text: 'Bring the tickets in from Jira, Linear, Azure DevOps or GitHub, and take the estimates back.',
    // The tools the tickets come from: paste and CSV import, not a connection (the "Planned" line says so).
    from: 'Tickets from',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: 'Paste or import',
      text: 'Paste ticket keys or links, one per line, or drop the CSV export of your tool. Each key and link stays with its topic.',
      items: landing.features.tracker.items,
    },
    out: {
      title: 'Copy or export',
      text: 'Every topic with its final value: copy it as Markdown or export it as CSV.',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: 'Planned',
      text: 'Connections to Jira and Linear come after the launch.',
    },
  },
  open: {
    title: 'Open source and privacy',
    text: 'Every line is public on GitHub, and you play without an account.',
    clone: 'git clone https://github.com/jkrumm/free-planning-poker',
    items: [
      { title: 'Open source', text: 'The code is on GitHub under the AGPL-3.0 license.' },
      { title: 'Run it yourself', text: 'Host your own copy on your own server.' },
      { title: 'No account', text: 'Open a room and share the link.' },
      { title: 'We do not set a cookie', text: 'Nothing to accept, so no banner.' },
      { title: 'Hidden votes', text: 'No card leaves the server before the reveal.' },
      { title: 'No ads', text: 'Nothing on the page sells your attention.' },
    ],
    links: [
      { text: 'Source on GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Self-hosting', href: '/self-hosting' },
      { text: 'Privacy policy', href: '/privacy' },
    ],
  },
  // The owner's own words (v23, v30), not a slogan.
  close: {
    title: 'Estimate your story points',
    text: 'Open a room, send the link, and the team is in.',
  },
}
