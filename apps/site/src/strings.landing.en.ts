// Every visible string of the landing page (components/landing/page.astro), in one module, so a translation is one file
// (invariant 18). The islands' tables speak the room's own messages (components/landing/catalogue.ts); what is here is
// the page's text and the few words an island shows that the room's catalogue does not hold. Each claim's source:
// docs/design/landing.md. No copy says "play" (verdict v34): the owner reads it as unprofessional.
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free-Planning-Poker.com: simply estimate your story points. Share a link and estimate. No sign-up, unlimited rounds, open source.',
  // The quiet control that stops the page's loops (WCAG 2.2.2).
  motion: { pause: 'Pause motion', play: 'Resume motion' },
  hero: {
    // The owner's words of 2026-12-21: the wordmark, then the promise (v47), then how (v34).
    mark: 'Free-Planning-Poker.com',
    line: 'Simply estimate your story points',
    text: 'Share a link and estimate. No sign-up, unlimited rounds.',
  },
  // The totals /analytics prints, from the same build snapshot (lib/stats-snapshot.ts), counted up in the hero (v53);
  // the caption is v1's.
  proof: {
    users: 'Users',
    estimates: 'Estimates',
    caption: 'Loved by agile teams worldwide',
  },
  // The header's call to action, so the page and the header name and link it alike.
  start: strings.start,
  join: {
    // oxlint-disable-next-line basalt/site-copy -- a heading the six translations and the page tests share; reworded with the landing round, not by a dependency bump; no basalt-ui gap
    heading: 'Have an invite? Join a room',
    label: 'Link, number or name',
    hint: "Paste an invite link, or type the room's six-digit number or its name.",
    submit: 'Join room',
    invalid: 'That is not a room link, number or name. Check it and try again.',
  },
  back: {
    heading: 'Back to …',
    all: 'The rooms you opened on this device',
    href: '/room',
  },
  // The badge on the demo and the line under it while the game runs by itself (components/landing/game.tsx, `auto`).
  live: {
    tag: 'Live demo',
    auto: {
      label: 'Demo',
      line: 'It runs by itself until you reach for it.',
      take: 'Take a seat',
    },
  },
  game: {
    topicOf: 'Topic {no} of {count}',
    pick: 'Pick your card to vote.',
    agreed: 'That is a whole round.',
    agreedNext: 'Your team gets this same table, from any browser.',
    near: 'Nearly agreed.',
    nearNext: 'Decide on a card, or vote again.',
    split: 'No agreement yet.',
    splitNext: 'The lowest and the highest card explain, then everyone votes again.',
    noEstimate: 'No estimate this round.',
    talkNext: 'Talk it through, then vote again.',
    start: { text: 'Start a real table', href: strings.start.href },
    skip: 'Skip the round: start a real table',
    sound: 'Sound',
  },
  // The button of the result card's shot: it runs the round the still frame ends on.
  play: { first: 'Run the round', again: 'Run it again' },
  // The label of the list of published languages.
  languages: 'Language',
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
  // A custom deck as the room's settings take it (docs/settings.md): the two examples are typed, not offered decks, and
  // each is one family of emoji (v54).
  deck: {
    title: 'Make your own deck',
    text: 'Type up to 20 cards. Each card is a number, or a name of up to 8 characters with its number. The number is what the statistics compare.',
    field: 'Your own deck',
    examples: [
      { name: 'Fruit', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Animals', typed: '🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13' },
    ],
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
      items: [
        'FPP-214 Checkout retries',
        'FPP-215 Invoice PDF',
        'FPP-216 SSO login',
        'FPP-217 Dark mode',
      ],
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
  guide: {
    title: 'Planning poker guide',
    text: 'How story points and planning poker help a team agree on an estimate.',
    link: { text: 'Read the guide', href: '/guide' },
    chapters: [
      { text: 'A round, step by step', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: 'Decks and scales', href: '/guide#decks-and-scales' },
      { text: 'Story points, and why not hours', href: '/guide#story-points-and-why-not-hours' },
      { text: 'What a spread means', href: '/guide#what-a-spread-means' },
      { text: 'Remote planning poker', href: '/guide#remote-planning-poker' },
    ],
  },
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
      {
        icon: 'code',
        text: 'Open an issue',
        note: 'A bug or a feature, on GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'See the roadmap',
        note: 'What ships next and what just did',
        href: '/roadmap',
      },
    ],
  },
  // The free plans, without a column of what the others do better and without a dated note (v44).
  compare: {
    heading: 'Free plans compared',
    columns: {
      tool: 'Tool',
      account: 'Account',
      rounds: 'Rounds',
      ads: 'Ads',
      cookies: 'Cookies',
      seats: 'People a room',
    },
    ours: {
      account: 'None',
      rounds: 'No cap',
      ads: 'None',
      cookies: 'We set none',
      seats: '30 people',
    },
    // One row per comparison page (src/content/vs), shown only in a build that shows that page. Each cell is the fact
    // of that page that names its column, with its source; change them together.
    tools: {
      kollabe: {
        account: 'None to join',
        rounds: '4 meetings a month',
        ads: 'No ads',
        cookies: 'Yes, Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: 'Sign-up to start',
        rounds: '10 meetings a month',
        ads: 'Not stated',
        cookies: 'Yes, third-party tracking',
        seats: 'Not stated per room',
      },
      planitpoker: {
        account: 'Optional',
        rounds: 'No cap',
        ads: 'Not stated',
        cookies: 'Session cookies',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'None',
        rounds: '9 rounds a game',
        ads: 'Not stated',
        cookies: 'Yes, with a banner',
        seats: 'Unlimited',
      },
      'planningpoker-live': {
        account: 'None',
        rounds: '1 credit a room',
        ads: 'On starter credits',
        cookies: 'Yes, Google Analytics',
        seats: 'Unlimited',
      },
      scrumpokerplay: {
        account: 'None',
        rounds: 'No cap stated',
        ads: 'Not stated',
        cookies: 'A cookie per room',
        seats: '50',
      },
      theplanningpoker: {
        account: 'None',
        rounds: 'No cap',
        ads: 'Not stated',
        cookies: 'Google Analytics, if accepted',
        seats: '30, watchers included',
      },
    },
  },
  demo: {
    room: 'Team Alpha',
    // The game's seat for the visitor and its topics, one per table (components/landing/scripts.ts holds what the bots
    // play on each).
    you: 'You',
    game: [
      'Fix the typo in the welcome email',
      'Export the sprint report as CSV',
      'Sign in with a Google account',
    ],
    topic: 'Checkout: pay with a saved card',
    queue: ['Export the sprint report as CSV', 'Dark mode for the settings page'],
    // The result and the phone sections show rooms of their own, each on a topic of its own.
    topics: {
      result: 'Search by customer number',
      phone: 'Onboarding emails for new teams',
    },
  },
  // The hero again, simpler (v43); the line is the owner's (v34), not the subtitle word for word.
  close: {
    title: 'Share a link and estimate',
    text: 'No sign-up, unlimited rounds, open source.',
  },
} as const

export type LandingWords = Words<typeof landing>
