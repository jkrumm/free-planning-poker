/**
 * The figures of the insights tile, computed at build time from a seeded room played by the room's own reducer
 * (`playScript`): twelve topics, six people, votes drawn from a seeded source around each topic's size, a second
 * vote where the first spread over two cards or more, and a settle on the most common card where it still splits.
 * apps/site may not import apps/room, so the tile draws basalt-ui's parts over these figures instead of the room's
 * insights screen.
 */
import { playScript, random, type ScriptAction, type ScriptStep } from '@fpp/room-core/sim'
import { DECKS } from '@fpp/room-core/types'
import { INSIGHTS_PEOPLE, INSIGHTS_SEED, INSIGHTS_TOPICS, insightsPeople } from './scripts.ts'

export type InsightFigures = {
  /** Rounds revealed. */
  readonly rounds: number
  /** Rounds whose cards were all the same. */
  readonly agreed: number
  /** How many topics each card decided, most first. */
  readonly wins: readonly { readonly label: string; readonly value: number }[]
}

const CARDS = DECKS.fibonacci.cards.map((card) => card.label)

export function insightFigures(seed = INSIGHTS_SEED): InsightFigures {
  const chance = random(seed)
  const steps: ScriptStep[] = [
    {
      after: 0,
      actions: [
        ...insightsPeople(),
        {
          do: 'topics',
          seat: 0,
          titles: Array.from({ length: INSIGHTS_TOPICS - 1 }, (_, nth) => `#${nth + 2}`),
        },
      ],
    },
  ]
  const reveals: number[] = []
  const vote = (size: number, wide: boolean): string[] =>
    Array.from({ length: INSIGHTS_PEOPLE }, () => {
      const off = chance.next() < (wide ? 0.45 : 0.15) ? (chance.chance(0.5) ? -1 : 1) : 0
      return CARDS[Math.min(CARDS.length - 1, Math.max(0, size + off))]!
    })
  const play = (cards: readonly string[]) => {
    steps.push({
      after: 2000,
      actions: cards.map((card, seat): ScriptAction => ({ do: 'vote', seat, card })),
    })
    steps.push({ after: 1000, actions: [{ do: 'reveal', seat: 0 }] })
    reveals.push(steps.length - 1)
  }
  const spread = (cards: readonly string[]) => {
    const at = cards.map((card) => CARDS.indexOf(card))
    return Math.max(...at) - Math.min(...at)
  }

  for (let topic = 0; topic < INSIGHTS_TOPICS; topic += 1) {
    const size = chance.int(1, 5)
    let cards = vote(size, true)
    play(cards)
    if (spread(cards) >= 2) {
      steps.push({ after: 3000, actions: [{ do: 'revote', seat: 0 }] })
      cards = vote(size, false)
      play(cards)
    }
    if (spread(cards) > 0) {
      const common = CARDS.toSorted(
        (a, b) =>
          cards.filter((card) => card === b).length - cards.filter((card) => card === a).length,
      )[0]!
      steps.push({ after: 2000, actions: [{ do: 'settle', seat: 0, card: common }] })
    }
    if (topic < INSIGHTS_TOPICS - 1) steps.push({ after: 1500, actions: [{ do: 'next', seat: 0 }] })
  }

  const frames = playScript({ seed, room: 'insights', steps })
  let agreed = 0
  for (const at of reveals) {
    const { view } = frames[at]!
    const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)!
    const labels = new Set(round.votes.map((cast) => cast.card?.label))
    if (labels.size === 1) agreed += 1
  }
  const counts = new Map<string, number>()
  for (const topic of frames.at(-1)!.view.topics)
    if (topic.final !== null)
      counts.set(topic.final.label, (counts.get(topic.final.label) ?? 0) + 1)
  const wins = [...counts]
    .map(([label, value]) => ({ label, value }))
    .toSorted((a, b) => b.value - a.value || CARDS.indexOf(a.label) - CARDS.indexOf(b.label))
  return { rounds: reveals.length, agreed, wins }
}
