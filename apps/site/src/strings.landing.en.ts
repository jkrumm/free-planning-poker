// Every visible string of the landing page (src/pages/index.astro), in one module, so a translation is one file
// (invariant 18). The islands' tables speak the room's own messages (components/landing/catalogue.ts); what is here is
// the page's text and the few words an island shows that the room's catalogue does not hold.
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const landing = {
  description:
    'Free planning poker for agile teams: open a room, share the link, vote in secret and reveal together. No account, no cap on rounds, open source.',
  motion: { pause: 'Pause motion', play: 'Play motion' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Estimate story points with your team in seconds. No sign-up, no ads, open source.',
    hint: 'Pick a card below and play a round with three teammates.',
  },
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
  // The product, one part at a time: each with the real part as its picture and one claim.
  features: {
    title: 'What the room does',
    text: 'Everything a refinement needs, from the first card to the CSV export.',
    result: {
      title: 'The result card',
      text: 'Who played which card, the average, and who should explain first.',
    },
    phone: {
      title: 'Mobile ready',
      text: 'A real table in a phone: pick a card and play a round right here.',
    },
    tracker: {
      title: 'Topics from your tracker',
      text: 'Paste ticket keys or links, or drop the CSV export of Jira, Linear, GitHub or Azure DevOps. The room keeps each key and link.',
      items: [
        'FPP-214 Checkout retries',
        'FPP-215 Invoice PDF',
        'FPP-216 SSO login',
        'FPP-217 Dark mode',
      ],
      note: 'Results go back by copy: Markdown or CSV.',
      link: { text: 'How topics are added', href: '/docs/topics' },
    },
    reactions: {
      title: 'Reactions',
      text: 'Throw an emoji at a teammate or at the table.',
    },
    lock: {
      title: 'Password-protected rooms',
      text: 'Lock a room with a password. The invite link carries it.',
      label: 'Password',
    },
    decks: {
      title: 'Flexible decks',
      text: 'Fibonacci, T-shirt sizes, powers of two or your own cards.',
      names: ['Fibonacci', 'T-shirt sizes', 'Powers of two'],
    },
    more: [
      {
        time: '0:42',
        title: 'Timer and auto reveal',
        text: 'Rounds end on time, cards turn by themselves.',
      },
      { title: 'Spectators', text: 'Watch the table without a card.' },
      { title: 'Decide a value', text: 'Settle the estimate for the topic.' },
      { title: 'Insights', text: 'Rounds, consensus and spread per session.' },
      {
        title: 'Export and copy',
        text: 'Copy the summary as Markdown or export it as CSV.',
      },
    ],
    languages: {
      title: 'Six languages',
      text: "The room follows each player's browser language.",
    },
  },
  privacy: {
    title: 'Protecting your privacy',
    text: 'No account, no ads, we do not set a cookie, and no card leaves the server before the reveal.',
    policy: { text: 'Privacy policy', href: '/privacy' },
    source: { text: 'Source on GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: 'No sign-up', text: 'Open a room and share the link.' },
      { icon: 'cookie', title: 'We do not set a cookie', text: 'Nothing to accept, so no banner.' },
      { icon: 'ban', title: 'No ads', text: 'Nothing on the page sells your attention.' },
      { icon: 'eye', title: 'Hidden votes', text: 'No card leaves the server before the reveal.' },
      { icon: 'code', title: 'Open source', text: 'Every line is public on GitHub.' },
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
  contact: {
    title: 'Reach out',
    text: 'Feedback, a question or a feature you miss: we read every message.',
    ways: [
      {
        icon: 'mail',
        text: 'Write to us',
        note: 'The contact form, answered by a person',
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
  compare: {
    heading: 'Free plans compared',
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
  close: {
    title: 'Your next estimate starts here',
    text: 'One click, one link to share.',
  },
} as const

export type LandingWords = Words<typeof landing>
