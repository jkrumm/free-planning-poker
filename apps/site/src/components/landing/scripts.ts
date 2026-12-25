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
      130,
    ),
    { after: 400, actions: [{ do: 'reveal', seat: 0 }] },
  ],
})

/** The game's bots, seated after the visitor (seat 0): seats 1, 2 and 3. */
export const BOTS = ['Mara', 'Jonas', 'Aiko'] as const

/** Seconds between the last vote and the automatic reveal: long enough to see it coming, short enough to wait for. */
export const COUNTDOWN_S = 2

/**
 * A bot's card on a topic, its card when the table votes again (`again`), and its wait in ms after the round
 * opens.
 */
export type Play = {
  readonly seat: number
  readonly card: string
  readonly again: string
  readonly after: number
  /** A bot that waits for the visitor's card and answers this many deck places from it (dealer.ts, `answer`). */
  readonly lean?: number
}

/** Whether the bots' cards are down when the topic opens: on the first topic, the table in the page's HTML. */
export const votedFirst = (nth: number): boolean => nth === 0

/**
 * The game's table on one topic as it opens: the visitor and the bots seated, auto reveal on; on the first topic the
 * bots have voted, on the others nobody has.
 */
export const gameScript = (
  demo: Demo,
  nth: number,
  plays: readonly (readonly Play[])[],
  bots: readonly string[] = BOTS,
): Script => {
  const seated: ScriptAction[] = [demo.you, ...bots].map((name) => ({ do: 'join', name }))
  const voted: ScriptAction[] = (plays[nth] ?? []).map((play) => ({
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
