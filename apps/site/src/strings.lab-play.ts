// Every word of lab slot play at /lab/play (components/lab-play), English only. Tour 2 (2026-12-21) made it the whole
// page, tours 3 and 4 (the same day) finished it; each claim's source: docs/design/lab-play.md. No copy says "play"
// (v34): the owner reads it as unprofessional.
import { landing } from './strings.landing.en.ts'
import { strings } from './strings.en.ts'

export const labPlay = {
  title: 'Free Planning Poker',
  description:
    'Free-Planning-Poker.com: simply estimate your story points. Share a link and estimate. No sign-up, unlimited rounds, open source.',
  hero: {
    // The owner's words of 2026-12-21: the wordmark, then the promise (v47), then how (v34).
    mark: 'Free-Planning-Poker.com',
    line: 'Simply estimate your story points',
    text: 'Share a link and estimate. No sign-up, unlimited rounds.',
  },
  // The total /analytics prints, from the same build snapshot (lib/stats-snapshot.ts), counted up in the hero (v37).
  proof: {
    estimates: 'estimates',
  },
  start: strings.start,
  // The ways back in, as on the landing page (components/landing/ways.client.ts wires them).
  join: landing.join,
  back: landing.back,
  demo: {
    tag: 'Live demo',
    // The line under the table while the game runs by itself (components/landing/game.tsx, `auto`).
    auto: {
      label: 'Demo',
      line: 'It runs by itself until you reach for it.',
      take: 'Take a seat',
    },
  },
  // The game's own words and the demo room: the landing page's, less the word "play".
  game: {
    ...landing.game,
    pick: 'Pick your card to vote.',
    agreedNext: 'Your team gets this same table, from any browser.',
  },
  room: landing.demo,
  play: { first: 'Run the round', again: 'Run it again' },
  features: {
    title: 'What the room does',
    text: 'One table, everything a refinement needs, nothing to set up.',
    result: {
      title: 'The result card',
      text: 'Who voted which card, the average, and who should explain first.',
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
      text: 'Watch the table without a card. Vote again in one step.',
    },
    timer: {
      title: 'Timer and auto reveal',
      text: 'Rounds end on time, cards turn by themselves.',
      time: '0:42',
    },
    languages: {
      title: 'Six languages',
      text: "The room follows each person's browser language.",
    },
  },
  // A custom deck as the room's settings take it (docs/settings.md): the two examples are typed, not offered decks.
  deck: {
    title: 'Make your own deck',
    text: 'Type up to 20 cards. Each card is a number, or a name of up to 8 characters with its number. The number is what the statistics compare.',
    field: 'Your own deck',
    examples: [
      { name: 'Fruit', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Buildings', typed: '🛖=1 🏠=2 🏢=3 🏬=5 🏙️=8 🏰=13' },
    ],
    note: 'Every deck also has ? and the break card.',
  },
  devices: {
    title: 'Works on every device',
    text: 'Phone, tablet or laptop: the table fits the screen, for up to 30 people in one room.',
    figure: '30',
    figureText: 'people at one table',
  },
  tickets: {
    title: 'Integrate your planning tool',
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
  // In the style of the landing page's privacy panel (v44).
  open: {
    title: 'Open source and privacy',
    text: 'Every line is public on GitHub. No account, no ads, we do not set a cookie, and no card leaves the server before the reveal.',
    items: [
      {
        icon: 'code',
        title: 'Open source',
        text: 'The code is on GitHub under the AGPL-3.0 license.',
      },
      { icon: 'map', title: 'Run it yourself', text: 'Host your own copy on your own server.' },
      { icon: 'user', title: 'No account', text: 'Open a room and share the link.' },
      { icon: 'cookie', title: 'We do not set a cookie', text: 'Nothing to accept, so no banner.' },
      { icon: 'eye', title: 'Hidden votes', text: 'No card leaves the server before the reveal.' },
      { icon: 'ban', title: 'No ads', text: 'Nothing on the page sells your attention.' },
    ],
    links: [
      { text: 'Source on GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Self-hosting', href: '/self-hosting' },
      { text: 'Privacy policy', href: '/privacy' },
    ],
  },
  guide: landing.guide,
  // One developer answers: "me", never "us" (v44).
  contact: {
    title: 'Reach out',
    text: 'Feedback, a question or a feature you miss: I read every message.',
    ways: [
      {
        icon: 'mail',
        text: 'Write me',
        note: 'The contact form, answered by me',
        href: '/contact',
      },
      ...landing.contact.ways.slice(1),
    ],
  },
  // The landing page's table of free plans, without the column of what the others do better and without its dated note.
  compare: landing.compare,
  // The hero again, simpler (v43); the line is his (v34), not the subtitle word for word.
  close: {
    title: 'Share a link and estimate',
    text: 'No sign-up, unlimited rounds, open source.',
  },
}
