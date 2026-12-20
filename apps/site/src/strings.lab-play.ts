// Every word of lab slot play at /lab/play (components/lab-play), English only. The slot's builder edits this file and
// its directory, nothing else (lib/lab.ts). Each claim's source is in docs/design/lab-play.md.
export const labPlay = {
  title: 'Free planning poker',
  description:
    'Free planning poker: open a room, share the link and play. No sign-up, no cap on rounds, and free for good.',
  hero: {
    // The h1 reads "Free planning poker. Share a link and play." The last word sits on a dealt card.
    name: 'Free planning poker',
    rest: 'Share a link and',
    word: 'play',
    // A non-breaking hyphen in sign‑up: the line breaks between words, never inside one.
    text: 'The simplest way to run planning poker. No sign\u2011up, no cap on rounds, and free, for good.',
    start: { text: 'Start planning', href: '/room/new' },
    try: { text: 'Try a round', href: '#play' },
    pill: 'No ads, no banner, open source',
    pause: 'Pause motion',
  },
  // The two speech bubbles at the table: in the HTML its three bots have voted and wait for the visitor's card.
  table: {
    voted: 'Three teammates have voted',
    turn: 'Your turn: pick a card',
  },
  features: {
    title: 'What the room does',
    tiles: {
      link: {
        title: 'One link seats the team',
        text: 'Open a room and share its link. Nobody signs up or makes an account.',
        sample: 'free-planning-poker.com/room/team-alpha',
      },
      seats: {
        title: '30 players a room',
        text: 'Big refinements fit at one table.',
        figure: '30',
      },
      rounds: {
        title: 'No cap on rounds',
        text: 'Play as many rounds and rooms as you need.',
        figure: '∞',
      },
      decks: {
        title: 'Your deck',
        text: 'Fibonacci, T-shirt sizes, powers of two or your own cards.',
      },
      topics: {
        title: 'Topics by paste or CSV',
        text: 'Paste ticket keys, or drop the CSV export of Jira, Linear, GitHub or Azure DevOps.',
        items: ['FPP-214 Checkout retries', 'FPP-215 Invoice PDF', 'FPP-216 SSO login'],
      },
      reactions: { title: 'Reactions', text: 'Throw an emoji at a teammate.' },
      lock: {
        title: 'Lock with a password',
        text: 'The invite link carries it.',
        sample: 'orbit-4821',
      },
      spectators: {
        title: 'Spectators',
        text: 'Run the meeting without a card, and remove a seat that left.',
      },
      summary: { title: 'Summary to copy', text: 'Take every result with you as Markdown or CSV.' },
      languages: {
        title: 'Six languages',
        text: "The room follows each player's browser language.",
      },
      free: {
        title: 'Free, and it stays free',
        text: 'No ads, and we do not set a cookie. The code is open source.',
        link: { text: 'Source on GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      },
    },
  },
}
