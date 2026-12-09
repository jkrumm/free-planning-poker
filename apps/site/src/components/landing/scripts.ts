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
 * One round as the hero, the table section and the film show it: seven people vote one by one, the cards turn on a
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

/**
 * The film: one round of five people, as the scroll plays it. Frame 3 is three cards down, 6 the split reveal and 13
 * the consensus of the second round.
 */
export const filmScript = (demo: Demo): Script => ({
  seed: 9003,
  room: demo.room,
  steps: [
    setup(demo, 3, demo.topic),
    ...votes(
      [
        [1, '5'],
        [0, '8'],
        [2, '13'],
      ],
      600,
    ),
    { after: 900, actions: [{ do: 'reveal', seat: 0 }] },
    { after: 3000, actions: [{ do: 'revote', seat: 0 }] },
    ...votes(
      [
        [2, '5'],
        [1, '5'],
        [0, '5'],
      ],
      400,
    ),
    { after: 900, actions: [{ do: 'reveal', seat: 0 }] },
  ],
})

/** Where the film's three stills stand in `filmScript`. */
export const FILM_AT = [2, 4, 9] as const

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
