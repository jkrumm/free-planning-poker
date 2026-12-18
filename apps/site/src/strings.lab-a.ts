// Every word of landing challenger A at /lab/a (components/landing-a, plan row land-fpp-a), English only: the challengers
// are not translated. Facts the champion already states (the free plans, the demo rooms) are its words,
// so a fact stays in one place.
import { privacyFacts } from './lib/privacy-facts.ts'
import { strings } from './strings.en.ts'
import { landing } from './strings.landing.en.ts'

const SOURCE = 'https://github.com/jkrumm/free-planning-poker'

export const labA = {
  // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
  title: 'Nobody sees a vote before the reveal',
  description:
    "Free planning poker where nobody sees a vote before the reveal: not even your browser gets the others' cards until they turn. No account, no round limits.",
  start: strings.start,
  hero: {
    // Two sentences, each a line of its own on a wide page.
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Free planning poker.',
    claim: 'Nobody sees a vote before the reveal.',
    description:
      // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
      "Not even your browser gets the others' cards until they turn. For your next refinement, with no account and no round limits.",
    note: 'For remote refinement: no sign-up, no ads, no cookie banner, and no card reaches a browser before the reveal.',
  },
  // The hero's table and the messages beside it (components/landing-a/reveal.tsx).
  stage: {
    received: 'What this browser received',
    cards: 'cards received',
    before:
      "Seven votes are in and no one else's card has reached this page. Press Reveal on the table.",
    after: 'One message, every card at once.',
    again: 'Play the round again',
    captured: 'Captured from a local room by this script',
    script: `${SOURCE}/blob/master/apps/api/scripts/capture-reveal.ts`,
  },
  // The row under the hero. {users}, {estimations} and {day} are src/data/v1-figures.ts, filled in by the page.
  facts: {
    cards: 'cards of the others reach your browser before the reveal',
    captured: 'captured',
    estimations: 'estimates on version 1',
    users: 'people on version 1',
    read: 'read {day}',
    v1: 'https://free-planning-poker.com',
    licence: 'licence, server and room included',
    licenceLink: { label: 'licence', href: '/imprint#license' },
  },
  code: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Two functions decide what leaves the server.',
    text: 'publish strips the card from every vote before it is sent. project gives each seat its own card and nobody else’s, the host included.',
    points: [
      'The host sees what everyone sees.',
      'Your own card comes back as an acknowledgement, by id.',
      'A test fails if a captured message holds a card before the reveal.',
    ],
    action: {
      label: 'Read the code',
      href: `${SOURCE}/blob/master/packages/room-core/src/project.ts`,
    },
    file: 'packages/room-core/src/project.ts',
    gap: '…',
  },
  result: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'At the reveal, the spread comes first.',
    points: [
      // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
      'A bar per card, so a split shows at a glance.',
      'Who voted what, beside each card.',
      'The average under the spread, never instead of it.',
    ],
    text: 'Every card turns at once, and the result builds beside the table: how the votes fall, how far apart they are, who voted what.',
  },
  phone: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'The same table on every phone.',
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    text: 'The table stands upright, your hand waits under your thumb, and nobody installs an app or makes an account.',
  },
  open: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Open source, so you can check every line.',
    text: 'The room, the server and this page are public under the AGPLv3.',
    licence: {
      title: 'Every line is public',
      figure: 'AGPLv3',
      source: { label: 'source code', href: SOURCE },
    },
    kept: {
      heading: 'What a room keeps',
      items: [
        "The rounds it played: each seat's card by seat number, the spread, the decided value.",
        'Its name, settings and topics.',
        `Names and unrevealed votes, for ${privacyFacts.snapshotTtl.words} after the last event.`,
      ],
    },
    never: {
      heading: 'What is never stored',
      items: [
        'An account, an e-mail address or a password.',
        'Your name in the history, which counts seats by number.',
        'A cookie, an ad or a third-party tracker.',
      ],
    },
    host: {
      title: 'Run it on your own server',
      text: "One compose file. Then only your own server holds the team's cards before the reveal.",
      href: '/self-hosting',
    },
  },
  compare: landing.compare,
  questionsTitle: 'What teams ask about the hidden vote.',
  questions: [
    {
      question: 'Can the person who opened the room see the votes early?',
      answer:
        'No. The host is a seat like any other: the server sends the host the same messages as everyone, with no card in them until the reveal.',
    },
    {
      question: 'Who holds the cards before the reveal, then?',
      answer: `Only the server. It keeps names and unrevealed votes for ${privacyFacts.snapshotTtl.words} after the room's last event. Run it on your own server and nobody else holds them.`,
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
      question: 'Can I keep a room private?',
      answer:
        'Yes. Lock it with a password. The invite link carries the password; anyone with only the number or the name has to type it.',
    },
  ],
  close: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Your next estimate starts here.',
    text: 'One click, one link to share, and no card shows before the reveal.',
  },
  play: landing.play,
  demo: landing.demo,
} as const
