/**
 * The landing page's demo rooms as scripts for `playScript` (`@fpp/room-core/sim`): plain data with a fixed seed, so
 * the room's own reducer plays them and every build and every visitor sees the same frames. Seat 0 is the viewer.
 * The names are people in a demo; the room's name and its topics are words of the page (strings.landing.*.ts).
 */
import type { Script, ScriptAction, ScriptStep } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'

const PEOPLE = [
  'Mara',
  'Jonas',
  'Aiko',
  'Luis',
  'Ngozi',
  'Émile',
  'Priyanka',
  'Tomasz',
  'Leilani',
] as const

const join = (count: number): ScriptAction[] =>
  PEOPLE.slice(0, count).map((person) => ({ do: 'join', name: person }))

const votes = (cards: readonly (readonly [number, string])[], gap: number): ScriptStep[] =>
  cards.map(([seat, card]) => ({ after: gap, actions: [{ do: 'vote', seat, card }] }))

type Demo = LandingWords['demo']

const setup = (demo: Demo, seats: number, title: string): ScriptStep => ({
  after: 0,
  actions: [
    ...join(seats),
    { do: 'title', seat: 0, title },
    { do: 'topics', seat: 0, titles: demo.queue },
  ],
})

/**
 * One round as the table and the round sections show it: seven people vote one by one, the cards turn on a
 * spread of 3 to 13, the table votes again and agrees on 5, which decides the topic. Frame 0 is the seated table,
 * frames 1 to 7 the votes, 8 the split reveal, 9 the second round, 10 to 16 its votes and 17 the consensus.
 */
export const roundScript = (demo: Demo): Script => ({
  seed: 9001,
  room: demo.room,
  steps: [
    setup(demo, 7, demo.topic),
    ...votes(
      [
        [1, '5'],
        [3, '8'],
        [0, '5'],
        [2, '13'],
        [4, '5'],
        [5, '3'],
        [6, '8'],
      ],
      700,
    ),
    { after: 1000, actions: [{ do: 'reveal', seat: 0 }] },
    { after: 5200, actions: [{ do: 'revote', seat: 0 }] },
    ...votes(
      [
        [2, '5'],
        [5, '5'],
        [1, '5'],
        [0, '5'],
        [6, '5'],
        [3, '5'],
        [4, '5'],
      ],
      520,
    ),
    { after: 900, actions: [{ do: 'reveal', seat: 0 }] },
  ],
})

/** Where the frames of `roundScript` stand: the seated table, five votes down, the split reveal, the consensus. */
export const ROUND_AT = { seated: 0, voting: 5, split: 8, again: 9, agreed: 17 } as const

/** The result section: nine people split from 3 to 13, most of them on 8, in a room of its own (another topic). */
export const resultScript = (demo: Demo): Script => ({
  seed: 9002,
  room: demo.room,
  steps: [
    setup(demo, 9, demo.topics.result),
    ...votes(
      [
        [1, '8'],
        [0, '5'],
        [3, '8'],
        [2, '13'],
        [4, '5'],
        [5, '3'],
        [6, '8'],
        [7, '8'],
        [8, '13'],
      ],
      450,
    ),
    { after: 900, actions: [{ do: 'reveal', seat: 0 }] },
  ],
})

/** The game's bots, seated after the visitor (seat 0): seats 1, 2 and 3. */
export const BOTS = ['Mara', 'Jonas', 'Aiko'] as const

/** Seconds between the last vote and the automatic reveal: long enough to see it coming, short enough to wait for. */
export const COUNTDOWN_S = 2

/**
 * A bot's card on a topic, its card when the table votes again (`again`), and its wait in ms after the visitor's
 * first vote of the round.
 */
export type Play = {
  readonly seat: number
  readonly card: string
  readonly again: string
  readonly after: number
}

/**
 * Per topic, each bot's play (seats 1 to 3), in the order they vote. The first topic is small and the bots agree on
 * it, so a visitor who agrees sees the cards gather; the second leans to one card; the third splits, and on the vote
 * after the split the bots meet on 8. The bots vote blind: what the visitor picks changes the outcome, never their
 * cards. On the first topic their cards are down before the page loads (`gameScript`), so the table in the HTML waits
 * for the visitor's card alone; on the others, and on a vote again, they vote as the round opens.
 */
export const PLAYS: readonly (readonly Play[])[] = [
  [
    { seat: 2, card: '1', again: '1', after: 450 },
    { seat: 1, card: '1', again: '1', after: 800 },
    { seat: 3, card: '1', again: '1', after: 1100 },
  ],
  [
    { seat: 3, card: '5', again: '5', after: 400 },
    { seat: 1, card: '3', again: '5', after: 850 },
    { seat: 2, card: '5', again: '5', after: 1150 },
  ],
  [
    { seat: 1, card: '8', again: '8', after: 500 },
    { seat: 3, card: '5', again: '8', after: 800 },
    { seat: 2, card: '13', again: '8', after: 1200 },
  ],
]

/** Whether the bots' cards are down when the topic opens: on the first topic, the table in the page's HTML. */
export const votedFirst = (nth: number): boolean => nth === 0

/**
 * The game's table on one topic as it opens: the visitor and the bots seated, auto reveal on; on the first topic the
 * bots have voted, on the others nobody has.
 */
export const gameScript = (demo: Demo, nth: number): Script => {
  const seated: ScriptAction[] = [demo.you, ...BOTS].map((name) => ({ do: 'join', name }))
  const voted: ScriptAction[] = (PLAYS[nth] ?? []).map((play) => ({
    do: 'vote',
    seat: play.seat,
    card: play.card,
  }))
  return {
    seed: 9101 + nth,
    room: demo.room,
    steps: [
      {
        after: 0,
        actions: [
          ...seated,
          { do: 'settings', seat: 0, autoReveal: true, revealCountdown: COUNTDOWN_S },
          { do: 'title', seat: 0, title: demo.game[nth] ?? '' },
        ],
      },
      ...(votedFirst(nth) ? [{ after: 600, actions: voted }] : []),
    ],
  }
}

/** The phone section: five people vote, the viewer fourth; the still is the moment the viewer's card has landed. */
export const phoneScript = (demo: Demo): Script => ({
  seed: 9004,
  room: demo.room,
  steps: [
    setup(demo, 5, demo.topics.phone),
    ...votes(
      [
        [2, '3'],
        [1, '5'],
        [4, '5'],
        [0, '5'],
      ],
      800,
    ),
  ],
})
