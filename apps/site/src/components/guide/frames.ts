/**
 * The story of the guide, on the room's own table: the team of strings.guide.en.ts estimates one topic, once apart and once
 * together. The room's reducer plays it at build time (landing/frames.ts), so the page ships pictures and the one game.
 */
import { playScript, type ScriptFrame, type ScriptStep } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'
import type { GuideWords } from '../../strings.guide.en.ts'
import type { GameTopic } from '../landing/dealer.ts'
import { gameTopics } from '../landing/frames.ts'
import type { Play } from '../landing/scripts.ts'

/** The first vote by seat, in the order of the team, and the card everybody picks in the second. */
export const FIRST_VOTE = ['3', '5', '5', '8', '13', '8', '5'] as const
const SECOND_VOTE = '5'
/** The order the cards land in: nobody waits for a seat's turn. */
const ORDER = [1, 4, 0, 6, 3, 2, 5]

const vote = (cardOf: (seat: number) => string): ScriptStep[] =>
  ORDER.map((seat) => ({ after: 700, actions: [{ do: 'vote', seat, card: cardOf(seat) }] }))

/** The table at each of the five steps of chapter 2: seated, voted, turned, turned (the ends explain), agreed. */
export function roundFrames(words: GuideWords): ScriptFrame[] {
  const frames = playScript({
    seed: 9101,
    room: 'Team Alpha',
    steps: [
      {
        after: 0,
        actions: [
          ...words.team.map((name) => ({ do: 'join', name }) as const),
          { do: 'title', seat: 0, title: words.topic },
        ],
      },
      ...vote((seat) => FIRST_VOTE[seat]!),
      { after: 1000, actions: [{ do: 'reveal', seat: 0 }] },
      { after: 60_000, actions: [{ do: 'revote', seat: 0 }] },
      ...vote(() => SECOND_VOTE),
      { after: 1000, actions: [{ do: 'reveal', seat: 0 }] },
    ],
  })
  const voted = ORDER.length
  return [0, voted, voted + 1, voted + 1, frames.length - 1].map((at) => frames[at]!)
}

/**
 * Chapter 1's table: the story's three voices against the visitor. They vote as in the story, whatever the visitor picks,
 * because the 13 is what the next chapters explain; on a vote again they meet on the 5.
 */
const STORY: readonly Play[] = [
  { seat: 1, card: '5', again: SECOND_VOTE, after: 500 },
  { seat: 3, card: '13', again: SECOND_VOTE, after: 900 },
  { seat: 2, card: '3', again: SECOND_VOTE, after: 1300 },
]

export const tryTopics = (demo: LandingWords['demo'], words: GuideWords): GameTopic[] =>
  gameTopics({ ...demo, game: [words.topic] }, [STORY], [], ['Mara', 'Friederike-Charlotte', 'Pål'])
