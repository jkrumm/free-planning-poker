/**
 * One revealed round in numbers: its counts, its consensus and outcome, the median, the average, the cards offered on a
 * split, and the figures the history keeps. `isConsensus` (result.ts) is the one consensus rule; the outcome is read
 * from the same counts and the deck's places. Pure: the votes in, the figures out. A caller passes a revealed round.
 */
import type { Card, Deck } from './decks.ts'
import type { ResultCount } from './protocol/types.ts'
import { distribution, isConsensus } from './result.ts'

export type Outcome = 'consensus' | 'near' | 'split'

/** One revealed round in numbers: how many voted, how many of them agreed, how far apart the ends were. */
export type RoundFigures = {
  readonly no: number
  readonly voters: number
  /** The share of the most common card, 0 to 1. */
  readonly agreement: number
  /** Deck positions between the lowest and the highest card. */
  readonly apart: number
}

export type RoundSummary = {
  /** Votes per card in deck order, the special cards after; hidden cards are left out. */
  readonly counts: readonly ResultCount[]
  readonly voters: number
  readonly consensus: boolean
  /** Null without an estimate. */
  readonly outcome: Outcome | null
  /** The labels of the lowest and the highest estimate played; null without an estimate. */
  readonly ends: { readonly low: string; readonly high: string } | null
  readonly median: number | null
  readonly average: number | null
  /**
   * The cards the room is offered to decide on, low to high: the deck's cards from the one at or under the lower of
   * median and average to the one at or over the higher, three at the most. A split has seldom one answer: 3, 5, 5, 5,
   * 8, 8, 13 is a choice between 5 and 8. One card where the room agrees, none where no card has a number.
   */
  readonly candidates: readonly Card[]
  /** The highest candidate of a split of two or more estimates. */
  readonly suggested: Card | null
  readonly figures: RoundFigures
}

export type RoundInput = {
  readonly no: number
  readonly deck: Deck
  /** A hidden card (null) is not counted. */
  readonly votes: readonly { readonly card: Card | null }[]
}

export function summarize(round: RoundInput): RoundSummary {
  const { deck, votes } = round
  const counts = distribution(deck, votes)
  const voters = counts.reduce((sum, tally) => sum + tally.count, 0)
  const most = counts.reduce((top, tally) => Math.max(top, tally.count), 0)
  const order = deck.cards.map((card) => card.label)
  const places = votes.flatMap(({ card }) => {
    const place = card === null ? -1 : order.indexOf(card.label)
    return place === -1 ? [] : [place]
  })
  const span = places.length === 0 ? null : { low: Math.min(...places), high: Math.max(...places) }
  const values = votes
    .flatMap(({ card }) => (card === null || card.value === null ? [] : [card.value]))
    .toSorted((a, b) => a - b)
  const median = medianOf(values)
  const average =
    values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length
  const candidates = candidatesOf(deck.cards, median, average)
  const numbered = counts.filter((tally) => tally.value !== null)
  return {
    counts,
    voters,
    consensus: isConsensus(counts),
    outcome: outcomeFor(counts, span),
    ends: span === null ? null : { low: order[span.low]!, high: order[span.high]! },
    median,
    average,
    candidates,
    suggested: numbered.length > 1 ? (candidates.at(-1) ?? null) : null,
    figures: {
      no: round.no,
      voters,
      agreement: voters === 0 ? 0 : most / voters,
      apart: span === null ? 0 : span.high - span.low,
    },
  }
}

function outcomeFor(
  counts: readonly ResultCount[],
  span: { readonly low: number; readonly high: number } | null,
): Outcome | null {
  if (span === null) return null
  if (isConsensus(counts)) return 'consensus'
  return span.high - span.low <= 1 ? 'near' : 'split'
}

function medianOf(sorted: readonly number[]): number | null {
  if (sorted.length === 0) return null
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}

function candidatesOf(
  deck: readonly Card[],
  median: number | null,
  average: number | null,
): readonly Card[] {
  if (median === null || average === null) return []
  const cards = deck.filter((card) => card.value !== null)
  if (cards.length === 0) return []
  const low = Math.min(median, average)
  const high = Math.max(median, average)
  const from = Math.max(
    0,
    cards.findLastIndex((card) => card.value! <= low),
  )
  const over = cards.findIndex((card) => card.value! >= high)
  const to = Math.max(from, over === -1 ? cards.length - 1 : over)
  const span = cards.slice(from, to + 1)
  if (span.length <= 3) return span
  // A wide span keeps its two ends and the card closest to the average between them.
  let nearest = span[1]!
  for (const card of span.slice(1, -1))
    if (Math.abs(card.value! - average) < Math.abs(nearest.value! - average)) nearest = card
  return [span[0]!, nearest, span.at(-1)!]
}
