// Every visible string of the landing page (src/components/landing/page.astro), in one module, so a translation is one
// file (invariant 18). The tables speak the room's own messages (components/landing/catalogue.ts); what is here is the
// page's text and the few words around the tables that the room's catalogue does not hold. A {placeholder} is filled
// at build time from the room's own constants (LIMITS of @fpp/room-core) or from the demo room, never typed here.
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free planning poker for agile teams: start a table, share the link, vote in secret and reveal together. No account, no cap on rounds, open source.',
  hero: {
    eyebrow: 'Planning poker, free and open source',
    title: 'Find the estimate your whole team agrees on',
    description:
      'For remote and hybrid teams, right in the browser. Play a round below to see how it goes.',
    noSignup: 'No signup needed.',
  },
  // The hero's table, which the visitor plays: one line under the felt says what to do next.
  play: {
    label: 'A demo table you can play',
    turn: 'Your turn: pick your card.',
    // {reveal}: the table's own button, in the room's words.
    voted: 'Everyone has voted. Turn the cards with {reveal}.',
    spread: 'Far apart. Talk it through, then vote again.',
    second: 'Round two, after the talk. Pick your card again.',
    agreed: 'Two rounds, one estimate.',
    apart: 'Still apart. At a real table you would talk once more.',
    replay: 'Play again',
  },
  // The label of the list of published languages.
  languages: 'Language',
  // The way in that opens a new room; the header names and links it alike on this page.
  start: { text: 'Start a table', href: strings.start.href },
  join: {
    door: 'Join a table',
    label: 'Link, number or name',
    hint: "Paste an invite link, or type the room's six-digit number or its name.",
    submit: 'Join',
    invalid: 'That is not a room link, number or name. Check it and try again.',
  },
  back: {
    heading: 'Back to',
    all: 'Your rooms on this device',
    href: '/room',
  },
  walk: {
    heading: 'One round, start to finish',
    steps: [
      {
        title: 'Invite',
        text: "Start a table and you are seated, with the invite link already copied. Paste it into your team's chat.",
      },
      {
        title: 'Vote',
        text: 'Everyone picks a card in secret. The table shows who has voted, never what, until the last card is down.',
      },
      {
        title: 'Reveal',
        text: 'The cards turn together, and the table shows their average. When every card agrees, the topic is decided.',
      },
    ],
    more: { text: 'Every step of a round in the docs', href: '/docs/rounds' },
  },
  hidden: {
    heading: 'Why the cards stay face down',
    text: 'The first number said out loud pulls every estimate after it. Hidden cards keep each estimate your own, so the reveal shows what the team really thinks.',
    loud: { label: 'Said out loud', note: 'Everyone follows the first number.' },
    down: { label: 'Played face down', note: 'Two people saw something the others missed.' },
    server:
      "Hidden means hidden: the server holds every card back until the reveal, so not even a browser's network tab shows a vote early.",
  },
  trust: {
    heading: 'Facts you can check',
    items: [
      {
        label: 'Licence',
        fact: 'AGPLv3',
        text: 'Open source, every line: the room, the API and this page.',
        link: { text: 'Source code on GitHub', href: strings.repository.href },
      },
      {
        label: 'Your data',
        fact: 'No cookies',
        text: 'Umami counts visits without one. History knows seats by number, never by name.',
        link: { text: 'What is stored', href: '/privacy' },
      },
      {
        label: 'Languages',
        fact: 'Six languages',
        text: 'The room speaks English, German, Spanish, French, Chinese and Brazilian Portuguese.',
        link: { text: 'Languages in the room', href: '/docs/languages' },
      },
      {
        label: 'Hosting',
        fact: 'One compose file',
        text: 'Run the room, the API and PostgreSQL on a server of your own.',
        link: { text: 'Self-hosting', href: '/self-hosting' },
      },
    ],
  },
  depth: {
    heading: 'Made for real sprint planning',
    description: 'What a team needs after the first round.',
    items: [
      {
        title: 'Every common deck',
        text: 'Fibonacci, modified Fibonacci, T-shirt sizes and powers of two. T-shirt sizes map onto numbers, so every result compares.',
      },
      {
        title: 'Seats for the whole team',
        text: 'Seats shrink as the table fills, spectators watch without voting, and someone away never holds up the reveal.',
      },
      {
        title: 'A queue of topics',
        text: "Line up the sprint's topics, and one click moves the table to the next.",
      },
      {
        title: 'At home on a phone',
        text: 'The table stands upright, with your hand at the bottom, in reach of a thumb.',
      },
      {
        title: 'Insights from your rounds',
        text: 'How often the room agreed, which cards won and how far apart the cards were.',
      },
      {
        title: 'A seat that waits',
        text: 'A reload, a sleeping phone or a new version of the server never costs you your seat or your vote.',
      },
    ],
  },
  free: {
    heading: 'Free, and where it stops',
    description: 'Every team gets the same table. These are its limits, all of them.',
    rows: [
      { what: 'Price', limit: 'Nothing. There is no paid plan.' },
      { what: 'Rounds and rooms', limit: 'No cap' },
      { what: 'Players', limit: '{players} per room, plus {spectators} spectators' },
      { what: 'Topics in the queue', limit: 'Up to {topics} at a time' },
      { what: 'Tracker integration', limit: 'None. Paste a list or a CSV export into the queue.' },
    ],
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
  // The demo room the tables show: its name, the topic it estimates and the next ones, the viewer's own name at the
  // table, and its address as the invite link carries it.
  demo: {
    room: 'Team Alpha',
    topic: 'Search by customer number',
    queue: ['Export the sprint report as CSV', 'Dark mode for the settings page'],
    you: 'You',
    slug: 'team-alpha',
  },
  band: {
    title: 'Your next estimate starts at this table',
    figure: 'The table from the top of the page, after round two.',
  },
} as const

export type LandingWords = Words<typeof landing>
