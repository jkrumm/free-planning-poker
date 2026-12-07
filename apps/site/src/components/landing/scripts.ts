/**
 * The landing page's demo rooms as scripts for `playScript` (`@fpp/room-core/sim`): plain data with a fixed seed, so
 * the room's own reducer plays them and every build and every visitor sees the same frames. Seat 0 is the viewer.
 * The names are people in a demo; the room's name and its topics are words of the page (strings.landing.en.ts).
 */
import type { Script, ScriptAction, ScriptStep } from '@fpp/room-core/sim'
import { landing } from '../../strings.landing.en.ts'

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
  'Kwame',
  'Sofía',
  'Nils',
  'Amara',
  'Dmitri',
  'Hannah',
  'Chidi',
  'Ingrid',
  'Yusuf',
  'Camille',
  'Pål',
  'Zoë',
  'Mateusz',
  'Siobhán',
  'Oluwaseun',
  'Ana',
  'Kristóf',
  'Rüdiger',
  'Bartholomew',
  'Aiden',
  'Mei',
] as const

// Typed as words, not as their English literals: the demo speaks whatever language the page is built in.
const ROOM: string = landing.demo.room
const TOPIC: string = landing.demo.topic
const QUEUE: readonly string[] = landing.demo.queue

const join = (count: number, from = 0): ScriptAction[] =>
  PEOPLE.slice(from, from + count).map((person) => ({ do: 'join', name: person }))

const votes = (cards: readonly (readonly [number, string])[], gap: number): ScriptStep[] =>
  cards.map(([seat, card]) => ({ after: gap, actions: [{ do: 'vote', seat, card }] }))

const TOPICS: Readonly<Record<keyof typeof landing.demo.topics, string>> = landing.demo.topics

const setup = (seats: number, title: string = TOPIC): ScriptStep => ({
  after: 0,
  actions: [
    ...join(seats),
    { do: 'title', seat: 0, title },
    { do: 'topics', seat: 0, titles: QUEUE },
  ],
})

/**
 * The hero: six people vote, the cards turn on a spread of 3 to 13, the room votes again and agrees on 5, which
 * decides the topic. The last frame, the decided topic, is the settled state the page shows first and keeps under
 * reduced motion.
 */
export const HERO_SCRIPT: Script = {
  seed: 9001,
  room: ROOM,
  steps: [
    setup(6),
    ...votes(
      [
        [1, '5'],
        [3, '8'],
        [0, '5'],
        [2, '13'],
        [4, '5'],
        [5, '3'],
      ],
      750,
    ),
    { after: 1100, actions: [{ do: 'reveal', seat: 0 }] },
    { after: 4200, actions: [{ do: 'revote', seat: 0 }] },
    ...votes(
      [
        [2, '5'],
        [5, '5'],
        [1, '5'],
        [0, '5'],
        [3, '5'],
        [4, '5'],
      ],
      600,
    ),
    { after: 1000, actions: [{ do: 'reveal', seat: 0 }] },
  ],
}

/** The reveal tile: five votes from 3 to 13, then the cards turn. */
export const REVEAL_SCRIPT: Script = {
  seed: 9002,
  room: ROOM,
  steps: [
    setup(5, TOPICS.reveal),
    ...votes(
      [
        [1, '8'],
        [0, '5'],
        [3, '13'],
        [2, '5'],
        [4, '3'],
      ],
      600,
    ),
    { after: 900, actions: [{ do: 'reveal', seat: 0 }] },
  ],
}

/** The growing tile: a table of 3, then people arrive until 30 sit at it. */
export const GROW_SCRIPT: Script = {
  seed: 9003,
  room: ROOM,
  steps: [3, 2, 3, 4, 5, 6, 7].map((count, nth, all) => {
    const before = all.slice(0, nth).reduce((sum, earlier) => sum + earlier, 0)
    const actions: ScriptAction[] = join(count, before)
    if (nth === 0) actions.push({ do: 'title', seat: 0, title: TOPICS.grow })
    return { after: nth === 0 ? 0 : 1100, actions }
  }),
}

/** The decks tile: two people, one has voted; the tile swaps the deck of the view the hand is drawn from. */
export const DECKS_SCRIPT: Script = {
  seed: 9004,
  room: ROOM,
  steps: [setup(3, TOPICS.decks), ...votes([[1, '5']], 400)],
}

/** The invite tile: one person alone at a locked room's table, the invitation at its centre. */
export const INVITE_SCRIPT: Script = {
  seed: 9005,
  room: ROOM,
  steps: [{ after: 0, actions: [...join(1), { do: 'title', seat: 0, title: TOPICS.invite }] }],
}

/** The insights tile's room: twelve topics estimated by six people, seeded. insights.ts plays and reads it. */
export const INSIGHTS_SEED = 9006
export const INSIGHTS_TOPICS = 12
export const INSIGHTS_PEOPLE = 6
export const insightsPeople = () => join(INSIGHTS_PEOPLE)
