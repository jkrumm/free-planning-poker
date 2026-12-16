// Every visible word of the design session's landing page at /lab/hand (components/landing-hand), English only: a lab
// route on the beta build, kept out of the sitemap like the other challengers. It starts from what version 1's page did
// well (the chip, one promise, the product large, the privacy band) with the live table as the picture.
import { landing } from './strings.landing.en.ts'
import { strings } from './strings.en.ts'

export const labHand = {
  title: 'Free Planning Poker',
  description:
    'Estimate story points with your team in seconds. Free planning poker with no sign-up, no ads and open source code.',
  start: strings.start,
  join: { text: 'Join a room', href: '/room' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Estimate story points with your team in seconds. No sign-up, no ads, open source.',
    hint: 'Pick a card below and play a round with three teammates.',
  },
  game: landing.game,
  demo: landing.demo,
  play: landing.play,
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
    topics: {
      title: 'Topics from your tracker',
      text: 'Paste a list or import a CSV from Jira, Linear, GitHub or Azure DevOps.',
      items: [
        'FPP-214 Checkout retries',
        'FPP-215 Invoice PDF',
        'FPP-216 SSO login',
        'FPP-217 Dark mode',
      ],
    },
    timer: {
      title: 'Timer and auto reveal',
      text: 'Rounds end on time, cards turn by themselves.',
      time: '0:42',
    },
    more: [
      { icon: 'users', title: 'Spectators', text: 'Watch the table without a card.' },
      { icon: 'refresh', title: 'Vote again', text: 'One click starts the round over.' },
      { icon: 'check', title: 'Decide a value', text: 'Settle the estimate for the topic.' },
      { icon: 'chart', title: 'Insights', text: 'Rounds, consensus and spread per session.' },
      { icon: 'download', title: 'Export as CSV', text: 'Every topic with its final value.' },
      { icon: 'volume', title: 'Sound on reveal', text: 'Hear the cards turn.' },
      { icon: 'globe', title: 'Six languages', text: 'From English to Simplified Chinese.' },
    ],
  },
  privacy: {
    title: 'Protecting your privacy',
    text: 'No account, no ads, no cookies at all, and no card leaves the server before the reveal.',
    policy: { text: 'Privacy policy', href: '/privacy' },
    source: { text: 'Source on GitHub', href: strings.repository.href },
    items: [
      { icon: 'user', title: 'No sign-up', text: 'Open a room and share the link.' },
      {
        icon: 'cookie',
        title: 'No cookies at all',
        text: 'Not one, so there is nothing to accept.',
      },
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
        href: `${strings.repository.href}/issues`,
      },
      {
        icon: 'map',
        text: 'See the roadmap',
        note: 'What ships next and what just did',
        href: '/roadmap',
      },
    ],
  },
  close: {
    title: 'Your next estimate starts here',
    text: 'One click, one link to share.',
  },
} as const
