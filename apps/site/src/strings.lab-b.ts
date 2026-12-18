// Every visible word of landing challenger B at /lab/b (components/landing-b), English only: the jury picks a winner
// before anything is translated (plan row land-fpp-jury). The thesis: a fair estimate in one click and one link.
// Words the champion page already states as facts (the game's line, the free plans' cells) are taken from it, so a
// fact lives in one place.
import { landing } from './strings.landing.en.ts'
import { strings } from './strings.en.ts'

export const labB = {
  title: 'One click, one link',
  description:
    'Free planning poker in one click and one link: open a room, send the link, vote. No account, no round limits, open source.',
  start: strings.start,
  hero: {
    // The h1 is the lead and the three steps, read as one sentence: "Free planning poker. Open a room. Send the link. Vote."
    lead: 'Free planning poker for agile teams.',
    open: {
      say: 'Open a room.',
      note: 'One click. No account, no sign-up form.',
    },
    send: {
      say: 'Send the link.',
      note: 'Whoever opens it sits down. No install.',
      label: 'An invite link',
    },
    vote: {
      say: 'Vote.',
      note: 'No round limit. Your team waits below.',
    },
  },
  // The game under the hero: the champion's words, the same table.
  game: landing.game,
  demo: landing.demo,
  story: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'One link seats the whole team.',
    description:
      'What your refinement meeting looks like after the click, drawn by the real table.',
    open: {
      // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
      title: 'You open a room.',
      text: 'Start planning opens a table with you in the first seat and the invite link in the middle of the felt. There is nothing to fill in.',
    },
    join: {
      // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
      title: 'They open the link.',
      text: 'Each person types a name and sits down, on a laptop or a phone. Nobody signs up, and nobody installs anything.',
    },
    vote: {
      // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
      title: 'Everyone votes, then the cards turn.',
      text: 'No card shows before the reveal. Then the spread comes first: how the votes fall, how far apart they are, and who voted what.',
    },
    // The room's own words at the centre of the felt while one person sits there (apps/room, invite-center.tsx).
    invite: {
      heading: 'Invite your team',
      text: 'Whoever opens this link takes a seat at your table.',
    },
    arrive: { first: 'Watch them arrive', again: 'Watch again' },
    play: landing.play,
  },
  free: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Free means no account and no round limit.',
    text: 'There is no paid plan to upgrade to. The code is public under the AGPLv3, and one compose file runs it on your own server.',
    facts: {
      accounts: { value: '0', label: 'accounts, for anyone at the table' },
      rounds: { value: 'None', label: 'limit on rounds, rooms or topics' },
      cookies: { value: '0', label: 'cookies we set, so no banner' },
      licence: { value: 'AGPLv3', label: 'the whole source on GitHub' },
      estimates: { label: 'estimates on version 1, as stated on {day}' },
    },
    source: 'Source',
    selfHosting: { text: 'Run it yourself', href: '/self-hosting' },
  },
  compare: {
    heading: landing.compare.heading,
    description:
      'Before your team casts its first vote: what each free plan asks for and where it stops. The last row is where each tool is ahead of us.',
    caption: landing.compare.caption,
    rowHeader: 'On the free plan',
    ourName: strings.vs.ourName,
    columns: landing.compare.columns,
    ours: landing.compare.ours,
    tools: landing.compare.tools,
    footnote:
      'Read from each tool’s own pages on {day}. Every source is on the tool’s comparison page:',
  },
  questionsTitle: 'Before you send the link.',
  questions: [
    {
      question: 'Is it really free?',
      answer:
        'Yes. Every feature is free, with no cap on rounds or rooms and no ads. There is no paid plan, and the code is open source.',
    },
    {
      question: 'Does anyone need an account?',
      answer:
        'No. You open a room and send the link; each person types a name. Nothing else is asked, of you or of them.',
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
  close: {
    // oxlint-disable-next-line basalt/site-copy -- a /lab landing challenger the owner rejected on 2026-12-14, beta-only and removed with its plan rock row; no basalt-ui gap
    title: 'Your next estimate is one link away.',
    text: 'Open a room, send the link, vote. No account, no round limit.',
  },
} as const
