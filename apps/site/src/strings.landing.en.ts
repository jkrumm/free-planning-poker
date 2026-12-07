// Every visible string of the landing page (src/pages/index.astro), in one module, so v9-site-landing-i18n translates
// one file (invariant 18). The islands' tables speak the room's own messages (components/landing/catalogue.ts); what
// is here is the page's text and the few words an island shows that the room's catalogue does not hold.
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free planning poker for agile teams: open a room, share the link, estimate story points together. No account, no cap on rounds, open source.',
  hero: {
    eyebrow: 'Free and open source planning poker',
    title: 'Estimate together, seated in seconds',
    description:
      'Open a room, share the link, vote. No account and no cap on rounds, and nobody sees a card before the reveal.',
    figure:
      'A room at work: six people vote, the cards turn on a spread from 3 to 13, and the second round agrees on 5.',
  },
  // The label of the list of published languages.
  languages: 'Language',
  // The header's call to action, so the page and the header name and link it alike.
  start: strings.start,
  join: {
    heading: 'Join a room',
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
  claims: {
    heading: 'Five promises you can check',
    description: 'Each one is kept by how the product is built, not by a setting.',
    items: [
      {
        claim: 'From this page to a seat in under 10 seconds',
        fact: 'One click on Start planning, one name field, no account and no dialog in between.',
      },
      {
        claim: 'No cap on rounds or rooms, and no ads',
        fact: 'Unlimited rounds and rooms, and 30 players per room where free tiers elsewhere stop at 7 to 10. Nothing is paid.',
      },
      {
        claim: 'Nobody sees a vote before the reveal',
        fact: "Not even in the browser's network tab: the server holds every card back until the reveal.",
      },
      {
        claim: 'No account, no cookie, no banner, and no name in any record',
        fact: 'Visits are counted by cookieless Umami. History knows seats by number, never by name.',
      },
      {
        claim: 'A reload never costs you your seat or your vote',
        fact: 'Neither does a sleeping phone or a new version of the server: your seat waits for you.',
      },
    ],
  },
  features: {
    heading: 'The real thing, running',
    description:
      "Every tile is the product's own table on a simulated room, with nothing recorded: no video, no screenshot.",
    reveal: {
      title: 'The reveal shows the spread',
      text: 'The cards turn in one wave, and the result lists every card with who played it, so the spread is the first thing you read.',
    },
    decks: {
      title: 'A deck for every team',
      text: 'Fibonacci, modified Fibonacci, T-shirt sizes and powers of two. T-shirt sizes map onto Fibonacci numbers, so every result compares.',
      switch: 'Deck',
      names: {
        fibonacci: 'Fibonacci',
        'modified-fibonacci': 'Modified',
        't-shirt': 'T-shirt',
        'powers-of-two': 'Powers of 2',
      },
    },
    grow: {
      title: 'From 3 to 30 seats',
      text: 'The table steps down to smaller seats as the room fills, and an absent seat never holds up the reveal.',
    },
    insights: {
      title: 'Insights from every round',
      text: 'A seeded room of twelve topics: how often it agreed and which cards it settled on, computed from its rounds.',
      agreed: '{agreed} of {rounds}',
      summary: '{label}: {value}',
      topics: '{count, plural, one {# topic} other {# topics}}',
    },
    invite: {
      title: 'A locked room, one link',
      text: 'Lock a room with a password. The invite link carries it, so whoever has the link walks straight in.',
    },
  },
  round: {
    heading: 'How a round works',
    description: 'Four steps from this page to a decided estimate.',
    step: '{no}. {title}',
    steps: [
      {
        title: 'Start a room',
        text: 'Start planning seats you at once and copies the invite link.',
      },
      { title: 'Share the link', text: 'Your team opens it and types a name. No account, no app.' },
      { title: 'Vote', text: 'Everyone picks a card. Nobody sees another card until the reveal.' },
      {
        title: 'Reveal and decide',
        text: 'Agreement settles the topic by itself. A spread names who voted lowest and highest, and one click settles it or starts a new vote.',
      },
    ],
  },
  open: {
    heading: 'Open source, and yours to run',
    text: 'Free Planning Poker is open source under the AGPLv3. The room, the API and the database run from one compose file on your own server.',
    repository: {
      text: 'Source code on GitHub',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: { text: 'Self-hosting in one compose file', href: '/self-hosting' },
    licence: { text: 'The licence', href: '/imprint#license' },
  },
  questionsTitle: 'Questions teams ask before they start',
  questions: [
    {
      question: 'Is Free Planning Poker really free?',
      answer:
        'Yes. Every feature is free, with no cap on rounds or rooms and no ads. There is no paid plan, and the code is open source.',
    },
    {
      question: 'Do I need an account?',
      answer:
        'No. Open a room and share the link; each person types a name. Nothing else is asked.',
    },
    {
      question: 'How many people fit in a room?',
      answer:
        'Up to 30 players and 20 spectators. The person running the meeting can sit out as a spectator.',
    },
    {
      question: 'Can anyone see my vote before the reveal?',
      answer:
        'No. The server keeps every card hidden until the reveal, so not even the network tab of a browser shows a vote someone else cast.',
    },
    {
      question: 'Can I keep a room private?',
      answer:
        'Yes. Lock it with a password. The invite link carries the password; anyone with only the number or the name has to type it.',
    },
    {
      question: 'Can we run it on our own server?',
      answer:
        'Yes. One compose file starts the room, the API and PostgreSQL. The self-hosting page lists the commands.',
    },
    {
      question: 'What does it record about me?',
      answer:
        'Visits are counted by Umami without a cookie. No vote, name, room or password ever reaches analytics, and history knows seats by number.',
    },
  ],
  // What the demo rooms show at their tables: the room's name and the topics it estimates.
  demo: {
    room: 'Team Alpha',
    topic: 'Checkout: pay with a saved card',
    queue: ['Export the sprint report as CSV', 'Dark mode for the settings page'],
    // Each tile's room estimates a topic of its own, so the tiles read as different rooms.
    topics: {
      reveal: 'Search by customer number',
      grow: 'Quarterly planning: payments team',
      decks: 'Onboarding emails for new teams',
      invite: 'Release notes in the app',
    },
    // The locked room of the invite tile: its address and its generated password, as the invite link carries them.
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: 'Your next estimate starts here',
    text: 'One click, one link to share, no account.',
  },
} as const

export type LandingWords = Words<typeof landing>
