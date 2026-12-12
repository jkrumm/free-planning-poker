// Every visible string of the landing page (src/pages/index.astro), in one module, so a translation is one file
// (invariant 18). The islands' tables speak the room's own messages (components/landing/catalogue.ts); what is here is
// the page's text and the few words an island shows that the room's catalogue does not hold.
import { privacyFacts } from './lib/privacy-facts.ts'
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free planning poker for agile teams: open a room, share the link, vote in secret and reveal together. No account, no cap on rounds, open source.',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: 'Free planning poker.',
    claim: 'No account, no round limits.',
    friction:
      'For remote refinement: no sign-up, no ads, no cookie banner, and no card reaches a browser before the reveal.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: 'people planned on version 1',
    estimations: 'estimations on version 1',
    release: 'latest release, {day}',
    licence: 'open source licence',
    read: 'Read on {day}',
  },
  // The game in the hero: the words the room's catalogue does not hold. {no} and {count} are filled in by the island
  // (components/landing/game.tsx).
  game: {
    topicOf: 'Topic {no} of {count}',
    pick: 'Pick your card to play the round.',
    agreed: 'That is a whole round.',
    agreedNext: 'Your team plays this same table, from any browser.',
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
  // The button of every product shot: it plays the round the still frame ends on.
  play: { first: 'Play the round', again: 'Play it again' },
  // The label of the list of published languages.
  languages: 'Language',
  // The header's call to action, so the page and the header name and link it alike.
  start: strings.start,
  join: {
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
  // The product, one part at a time: each with the real part as its picture and one claim.
  features: {
    table: {
      title: 'Nobody sees a vote before the reveal.',
      text: 'Not even your browser. The server holds everyone else’s card back, so no message you receive carries it until the reveal.',
      // The two server messages beside the table (src/data/reveal-capture.json); {count} is filled in by the page.
      proof: {
        before: 'Before the reveal: a vote names the seat, never the card',
        more: 'and {count} more, one per vote',
        after: 'At the reveal: every card at once',
        check:
          'Check it: open a room, join it again as a second person from a private window, open the developer tools of one, pick the socket /api/ws/… under Network and read what arrives while the other votes.',
        window: 'Network: /api/ws',
        captured: 'Captured from a local room by this script',
      },
    },
    result: {
      title: 'The spread is the first thing you read.',
      text: 'The result builds beside the table: how the votes fall, how far apart they are, and who voted what.',
      points: [
        'The spread, drawn as bars',
        'Every card, with who played it',
        'The average and the decided value',
      ],
    },
    phone: {
      title: 'Your cards sit under your thumb.',
      text: 'On a phone the table stands upright and your hand waits at the bottom.',
      points: [
        'Cards large enough for a thumb',
        'Everyone else stays on the rail',
        'Reveal and vote again within reach',
      ],
    },
  },
  open: {
    heading: 'Open source, all of it.',
    text: 'The room, the server and this page are public under the AGPLv3. Read the code, run it on your own server, or change it.',
    links: [
      { term: 'Licence', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: 'Source code',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: 'Self-hosting', text: 'One compose file', href: '/self-hosting' },
    ],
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
    privacy: { text: 'Every detail, on the privacy page', href: '/privacy' },
  },
  compare: {
    heading: 'Where the free plans stop.',
    caption: 'Free plans compared',
    columns: {
      tool: 'Tool',
      account: 'Account',
      rounds: 'Rounds',
      ads: 'Ads',
      cookies: 'Cookies',
      seats: 'People a room',
      ahead: 'Ahead of us on',
    },
    ours: {
      account: 'None',
      rounds: 'No cap',
      ads: 'None',
      cookies: 'We set none',
      seats: '30 players',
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
        ahead: 'Jira, GitHub, Azure DevOps, Linear',
      },
      parabol: {
        account: 'Sign-up to start',
        rounds: '10 meetings a month',
        ads: 'Not stated',
        cookies: 'Yes, third-party tracking',
        seats: 'Not stated per room',
        ahead: 'Jira, GitHub, GitLab',
      },
      planitpoker: {
        account: 'Optional',
        rounds: 'No cap',
        ads: 'Not stated',
        cookies: 'Session cookies',
        seats: '7',
        ahead: 'No player cap, on Premium',
      },
      'planning-poker-online': {
        account: 'None',
        rounds: '9 rounds a game',
        ads: 'Not stated',
        cookies: 'Yes, with a banner',
        seats: 'Unlimited',
        ahead: 'Linear, Jira plugin',
      },
      'planningpoker-live': {
        account: 'None',
        rounds: '1 credit a room',
        ads: 'On starter credits',
        cookies: 'Yes, Google Analytics',
        seats: 'Unlimited',
        ahead: 'Zoom, Teams, Meet, Webex apps',
      },
      scrumpokerplay: {
        account: 'None',
        rounds: 'No cap stated',
        ads: 'Not stated',
        cookies: 'A cookie per room',
        seats: '50',
        ahead: 'Team chat',
      },
      theplanningpoker: {
        account: 'None',
        rounds: 'No cap',
        ads: 'Not stated',
        cookies: 'Google Analytics, if accepted',
        seats: '30, watchers included',
        ahead: 'Titles after a session',
      },
    },
    footnote: 'Each cell links the page it was read from, on {day}.',
  },
  questionsTitle: 'Questions teams ask before they start.',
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
      question: 'Does my team have to install anything?',
      answer: 'No. The link opens in a current browser, on a laptop or a phone.',
    },
    {
      question: 'Can I keep a room private?',
      answer:
        'Yes. Lock it with a password. The invite link carries the password; anyone with only the number or the name has to type it.',
    },
    {
      question: 'Who sees the votes?',
      answer:
        'Nobody, until the reveal: the server holds every card back. The history keeps cards by seat number, never by name.',
    },
  ],
  // What the demo rooms show at their tables: the room's name and the topics it estimates.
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
  band: {
    title: 'Your next estimate starts here.',
    text: 'One click, one link to share, no account.',
  },
} as const

export type LandingWords = Words<typeof landing>
