// Every visible string of the landing page (src/pages/index.astro), in one module, so a translation is one file
// (invariant 18). The game's table speaks the room's own messages (components/landing/catalogue.ts); what is here is the
// page's text and the few words the game shows that the room's catalogue does not hold.
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free planning poker for agile teams. Play a round right on this page, then open a room for your team: no account, no cap on rounds, open source.',
  hero: {
    title: 'Play a round of planning poker',
    description:
      'Three teammates are already seated. Pick your card: nobody sees it until all four cards turn together.',
  },
  // The game in the hero: the words the room's catalogue does not hold. {no} and {count} are filled in by the island
  // (components/landing/game.tsx).
  game: {
    topicOf: 'Topic {no} of {count}',
    agreed: 'That is the whole game.',
    agreedNext: 'In a real room, this agreement decides the topic.',
    near: 'Nearly agreed.',
    nearNext: 'In a real room, one click decides it.',
    split: 'No agreement yet.',
    splitNext:
      'In a real room, the lowest and the highest card explain first, then everyone votes again.',
    talkNext: 'In a real room, you talk it through and vote again.',
    noEstimate: 'No estimate this round.',
    start: { text: 'Start a real table', href: strings.start.href },
    skip: 'Skip the round: start a real table',
    note: 'Free, open source, no signup.',
    free: 'Still no signup.',
    next: 'Next topic',
    again: 'Play again',
    sound: 'Sound',
  },
  // The label of the list of published languages.
  languages: 'Language',
  // The header's call to action, so the page and the header name and link it alike.
  start: strings.start,
  join: {
    heading: 'Have a link? Join a room',
    label: 'Room',
    hint: "Paste an invite link, or type the room's six-digit number or its name.",
    submit: 'Join room',
    invalid: 'That is not a room link, number or name. Check it and try again.',
  },
  back: {
    heading: 'Back to …',
    all: 'The rooms you opened on this device',
    href: '/room',
  },
  round: {
    heading: 'The same table, with your team',
    description: 'Three steps from this page to a decided estimate.',
    steps: [
      {
        title: 'Start a table',
        text: 'One click seats you and copies the invite link.',
      },
      {
        title: 'Share the link',
        text: 'Your team opens it and types a name. Any browser works, a phone too.',
      },
      {
        title: 'Vote, then reveal',
        text: 'Reveal when everyone is ready, or let the last vote start a short countdown.',
      },
    ],
  },
  open: {
    heading: 'Nothing to take on trust',
    description: 'No logos to show you. Every claim here is one you can check yourself.',
    items: [
      {
        claim: 'Open source under the AGPLv3',
        fact: 'The room, the API and the database setup are public, line by line.',
        link: {
          text: 'Source code on GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: 'Yours to run',
        fact: 'One compose file starts the room, the API and PostgreSQL on your own server.',
        link: { text: 'Self-hosting', href: '/self-hosting' },
      },
      {
        claim: 'No cookie and no banner',
        fact: 'Visits are counted by cookieless Umami. History knows seats by number, never by name.',
        link: { text: 'Privacy, in plain words', href: '/privacy' },
      },
      {
        claim: 'No vote shows before the reveal',
        fact: "The server holds every card back, so not even the browser's network tab shows one early.",
        link: {
          text: 'The code that hides them',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: 'The free tier is the whole product',
    description: 'All of it, and where it stops.',
    rows: [
      { what: 'Price', detail: 'Free, with no trial and no ads.' },
      { what: 'Rounds and rooms', detail: 'No cap on either.' },
      { what: 'People per room', detail: '30 players, and 20 spectators besides.' },
      { what: 'Accounts', detail: 'None. Each person types a name.' },
      {
        what: 'Decks',
        detail:
          'Fibonacci, modified Fibonacci, T-shirt sizes and powers of two, with abstain and break cards.',
      },
      {
        what: 'Topics',
        detail:
          'Type them, paste a list or drop a CSV export from your tracker: up to 200 per room.',
      },
      {
        what: 'Not there yet',
        detail: 'A Jira app and webhooks to Slack or Teams. The roadmap says what comes next.',
      },
      { what: 'Who pays for it', detail: 'Its maintainer, with help from donations.' },
    ],
    roadmap: { text: 'The roadmap', href: '/roadmap' },
  },
  questionsTitle: 'Questions teams ask before they start',
  questions: [
    {
      question: 'Is the round on this page a real room?',
      answer:
        'It is the real table, with three bots, played in your browser. Nothing you pick leaves this page.',
    },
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
      question: 'Can I keep a room private?',
      answer:
        'Yes. Lock it with a password. The invite link carries the password; anyone with only the number or the name has to type it.',
    },
    {
      question: 'What does it record about me?',
      answer:
        'Visits are counted by Umami without a cookie. No vote, name, room or password ever reaches analytics, and history knows seats by number.',
    },
  ],
  // The game's table: the room's name, the visitor's seat and the topics, one per round of the game
  // (components/landing/scripts.ts holds what the bots play on each).
  demo: {
    room: 'Team Alpha',
    you: 'You',
    topics: [
      'Fix the typo in the welcome email',
      'Export the sprint report as CSV',
      'Sign in with a Google account',
    ],
  },
  band: {
    title: 'Bring your team to the table.',
  },
} as const

export type LandingWords = Words<typeof landing>
