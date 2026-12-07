/**
 * What a revealed round says, as data: one group per played card, low to high, with who played it, the figures of the
 * spread and the same figures for the room's earlier rounds. Pure: the table and every result panel read this one model.
 */
import { distribution } from '@fpp/room-core/view'
import { createFormat } from 'basalt-ui'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type SeatIndex,
} from '@fpp/room-core/types'
import type { Outcome, ResultMessages, TableMessages } from './contract.ts'

/**
 * A list of names as the language writes it. Chinese is joined by hand with its enumeration comma: `Intl.ListFormat`
 * writes a Chinese unit list with nothing between the names, and its other styles differ between runtimes.
 */
export const joinNames = (locale: string, names: Iterable<string>): string =>
  locale.startsWith('zh')
    ? [...names].join('、')
    : createFormat({ locale }).list(names, { style: 'short', type: 'unit' })

export type Group = {
  readonly label: string
  readonly card: Card | undefined
  readonly count: number
  /** The share of the cards played, 0 to 1. */
  readonly share: number
  /** The seats that played this card, in table order, and their names. */
  readonly seats: readonly SeatIndex[]
  readonly names: readonly string[]
  /** The card carries a number. */
  readonly numbered: boolean
  readonly lowest: boolean
  readonly highest: boolean
  readonly suggested: boolean
  /** An end of a split that is no candidate: the people who should say why. */
  readonly talk: boolean
  /** The place in the ring of the first seat that played it: when its card turns, the group appears. */
  readonly first: number
}

/** One revealed round in numbers: how many voted, how many of them agreed, how far apart the ends were. */
export type RoundFigures = {
  readonly no: number
  readonly voters: number
  /** The share of the most common card, 0 to 1. */
  readonly agreement: number
  /** Deck positions between the lowest and the highest card. */
  readonly apart: number
}

export type Result = {
  readonly key: string
  readonly revealed: boolean
  readonly groups: readonly Group[]
  /** The deck's cards that carry a number, low to high: the scale a distribution is drawn on. */
  readonly deck: readonly Card[]
  readonly voters: number
  /** The cards on the table so far, face down or up. */
  readonly cast: number
  /** Who has a card on the table, in table order: all a panel may say of a round before the reveal. */
  readonly voted: readonly string[]
  readonly outcome: {
    readonly outcome: Outcome
    readonly low: string
    readonly high: string
  } | null
  readonly low: Group | null
  readonly high: Group | null
  /** The most common card. */
  readonly top: Group | null
  readonly median: number | null
  readonly average: number | null
  readonly figures: RoundFigures
  /**
   * The cards the room is offered to decide on, low to high: the deck's cards from the one at or under the lower of
   * median and average to the one at or over the higher, three at the most. A split has seldom one answer: 3, 5, 5, 5,
   * 8, 8, 13 is a choice between 5 and 8. One card where the room agrees, none where no card has a number.
   */
  readonly candidates: readonly Card[]
  /** The highest candidate of a split: when in doubt a team takes the higher one. */
  readonly suggested: Card | null
  /** Every revealed round the view holds, oldest first, this one included. */
  readonly history: readonly RoundFigures[]
}

const positionsOf = (round: RoundView) => {
  const order = round.deck.cards.map((card) => card.label)
  return round.votes
    .map((vote) => (vote.card === null ? -1 : order.indexOf(vote.card.label)))
    .filter((position) => position >= 0)
}

function figuresOf(round: RoundView): RoundFigures {
  const counts = new Map<string, number>()
  for (const vote of round.votes)
    if (vote.card !== null) counts.set(vote.card.label, (counts.get(vote.card.label) ?? 0) + 1)
  let voters = 0
  let most = 0
  for (const count of counts.values()) {
    voters += count
    most = Math.max(most, count)
  }
  const positions = positionsOf(round)
  return {
    no: round.no,
    voters,
    agreement: voters === 0 ? 0 : most / voters,
    apart: positions.length === 0 ? 0 : Math.max(...positions) - Math.min(...positions),
  }
}

/** Consensus: one card. Near: only neighbouring cards of the deck. Split: anything wider. */
function outcomeOf(round: RoundView): Result['outcome'] {
  const order = round.deck.cards.map((card) => card.label)
  const positions = positionsOf(round)
  if (positions.length === 0) return null
  const low = Math.min(...positions)
  const high = Math.max(...positions)
  const outcome: Outcome = low === high ? 'consensus' : high - low === 1 ? 'near' : 'split'
  return { outcome, low: order[low]!, high: order[high]! }
}

export function resultOf(input: {
  readonly round: RoundView
  readonly rounds: readonly RoundView[]
  readonly seats: readonly Seat[]
  /** A seat's place in the ring, the viewer first. */
  readonly orderOf: ReadonlyMap<SeatIndex, number>
}): Result {
  const { round, rounds, seats, orderOf } = input
  const revealed = round.state === 'revealed'
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const nameOf = new Map(seats.map((seat) => [seat.index, seat.name]))
  const tallies = revealed
    ? distribution(round.deck, round.votes).filter((tally) => tally.count > 0)
    : []
  const voters = tallies.reduce((sum, tally) => sum + tally.count, 0)

  const values = round.votes
    .map((vote) => (revealed ? (vote.card?.value ?? null) : null))
    .filter((value) => value !== null)
    .toSorted((a, b) => a - b)
  const middle = values.length / 2
  const median =
    values.length === 0
      ? null
      : values.length % 2 === 1
        ? values[Math.floor(middle)]!
        : (values[middle - 1]! + values[middle]!) / 2
  const average =
    values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length
  const candidates = candidatesOf(round.deck.cards, median, average)

  const numbered = tallies.filter((tally) => {
    const card = hand.find((candidate) => candidate.label === tally.label)
    return card !== undefined && card.value !== null
  })
  const split = numbered.length > 1
  const offered = new Set(candidates.map((card) => card.label))
  const apart = outcomeOf(round)?.outcome === 'split'
  const lowLabel = split ? numbered[0]!.label : null
  const highLabel = split ? numbered.at(-1)!.label : null
  const groups: Group[] = tallies.map((tally) => {
    const card = hand.find((candidate) => candidate.label === tally.label)
    const played = round.votes
      .filter((vote) => vote.card?.label === tally.label)
      .map((vote) => vote.seat)
      .toSorted((a, b) => (orderOf.get(a) ?? a) - (orderOf.get(b) ?? b))
    return {
      label: tally.label,
      card,
      count: tally.count,
      share: voters === 0 ? 0 : tally.count / voters,
      seats: played,
      names: played.map((seat) => nameOf.get(seat) ?? ''),
      numbered: card !== undefined && card.value !== null,
      lowest: tally.label === lowLabel,
      highest: tally.label === highLabel,
      suggested: offered.has(tally.label),
      talk:
        apart &&
        !offered.has(tally.label) &&
        (tally.label === lowLabel || tally.label === highLabel),
      first: Math.min(...played.map((seat) => orderOf.get(seat) ?? 0)),
    }
  })
  let top: Group | null = null
  for (const group of groups) if (top === null || group.count > top.count) top = group

  return {
    key: [
      round.id,
      round.state,
      round.votes.map((vote) => `${vote.seat}:${vote.card?.label ?? ''}`).join(','),
      seats.length,
      rounds.length,
    ].join('|'),
    revealed,
    groups,
    deck: round.deck.cards.filter((card) => card.value !== null),
    voters,
    cast: round.votes.length,
    voted: round.votes
      .map((vote) => vote.seat)
      .toSorted((a, b) => (orderOf.get(a) ?? a) - (orderOf.get(b) ?? b))
      .map((seat) => nameOf.get(seat) ?? ''),
    outcome: revealed ? outcomeOf(round) : null,
    low: groups.find((group) => group.lowest) ?? null,
    high: groups.find((group) => group.highest) ?? null,
    top,
    median,
    average,
    figures: figuresOf(round),
    candidates: revealed ? candidates : [],
    suggested: split ? (candidates.at(-1) ?? null) : null,
    history: rounds
      .filter((candidate) => candidate.state === 'revealed')
      .toSorted((a, b) => a.no - b.no)
      .map(figuresOf),
  }
}

/** The cards a room may decide on: see `Result.candidates`. */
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

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/**
 * The names of a group in lines: each holds the names that fit about so many letters, one at the least. The first
 * line stands with the card, the others continue under it.
 */
export function nameLines(
  names: readonly string[],
  room: { readonly first: number; readonly more: number },
): string[][] {
  const lines: string[][] = []
  let used = 0
  for (const name of names) {
    const length = [...graphemes.segment(name)].length + 2
    const line = lines.at(-1)
    if (line === undefined || used + length > (lines.length === 1 ? room.first : room.more)) {
      lines.push([name])
      used = length
    } else {
      line.push(name)
      used += length
    }
  }
  return lines
}

/** The spread in words: the two ends and how far apart they are, or that nothing lies between them. */
export function spreadOf(
  result: Result,
  words: ResultMessages,
): { readonly value: string | null; readonly sub: string | undefined } {
  if (result.outcome === null) return { value: null, sub: undefined }
  if (result.figures.apart === 0) return { value: words.apart(0), sub: undefined }
  return {
    value: words.range({ low: result.outcome.low, high: result.outcome.high }),
    sub: words.apart(result.figures.apart),
  }
}

/** What every result panel is given: the model, the words, its box, and how the reveal's wave times its parts. */
export type PanelProps = {
  readonly result: Result
  readonly messages: TableMessages
  /** Beside the table on a wide box, under it on a narrow one. */
  readonly place: 'side' | 'under'
  readonly size: { readonly w: number; readonly h: number }
  /** The label the room decided on, once it has. */
  readonly decided: string | null
  /** The round's number in the room. */
  readonly roundNo: number
  /** How long the round has been open, read out ("Voting time 00:42"); `null` where the host has no timer. */
  readonly elapsed: string | null
  /**
   * While the reveal plays: when a value's row or bar arrives, in ms after it mounts, so the result builds with the
   * cards (basalt-ui's `enterDelay`); `null` once nothing is held back.
   */
  readonly delayOf: ((label: string) => number | undefined) | null
  readonly onDecide: (card: Card) => void
}
