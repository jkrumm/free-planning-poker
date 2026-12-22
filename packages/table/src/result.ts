/**
 * What a revealed round says, as data: one group per played card, low to high, with who played it, the figures of the
 * spread and the ends of the round before. Pure: the table and every result panel read this one model.
 */
import {
  type RoundFigures,
  type RoundStatus,
  type RoundSummary,
  summarize,
} from '@fpp/room-core/view'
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

/**
 * A played card's tally and mark as one line a reader hears, "1 × 3, lowest": a comma in every language, since
 * `Intl.ListFormat` joins two with the language's "and" ("1 × 3 y más baja").
 */
export const joinLabels = (labels: Iterable<string>): string => [...labels].join(', ')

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

/** A player the round still waits for. */
export type Waiting = {
  readonly seat: SeatIndex
  readonly name: string
  /** Why they are not at the table; `null` for somebody who is still thinking. */
  readonly absent: 'away' | 'reconnecting' | 'gone' | null
}

/** The host lets the card poke who has not voted: whether a poke would be taken now, and the way to send one. */
export type Pokes = {
  readonly resting: boolean
  readonly send: (seat: SeatIndex) => void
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
  /** Who has a card on the table, in table order: with `missing`, all a panel may say of a round before the reveal. */
  readonly voted: readonly string[]
  /** The players the round still waits for, in table order, as the count on the felt has them; none once revealed. */
  readonly missing: readonly string[]
  /** The same players with their seats and why one is not here, for a card that offers to poke them. */
  readonly waiting: readonly Waiting[]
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
  /** The ends of the topic's round before this one, once this one is revealed; `null` for a first round. */
  readonly before: RoundSummary['ends']
}

/** The table's model of a round: groups and names from the votes, the figures from `summarize` once revealed. */
export function resultOf(input: {
  readonly round: RoundView
  /** The ends of the topic's round before this one, as the host kept them (`TableProps.before`). */
  readonly before: RoundSummary['ends']
  readonly seats: readonly Seat[]
  /** A seat's place in the ring, the viewer first. */
  readonly orderOf: ReadonlyMap<SeatIndex, number>
  /** Who the round counts, from `roundStatus`: no spectator, and a gone player only with a card. */
  readonly voters: RoundStatus['voters']
}): Result {
  const { round, before, seats, orderOf, voters: counted } = input
  const revealed = round.state === 'revealed'
  // Before the reveal the result stays empty: only a revealed round is summarized.
  const summary = revealed ? summarize(round) : null
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const nameOf = new Map(seats.map((seat) => [seat.index, seat.name]))
  const inOrder = (indexes: readonly SeatIndex[]) =>
    indexes
      .toSorted((a, b) => (orderOf.get(a) ?? a) - (orderOf.get(b) ?? b))
      .map((seat) => nameOf.get(seat) ?? '')
  const voted = inOrder(round.votes.map((vote) => vote.seat))
  const place = ({ seat }: { readonly seat: Seat }) => orderOf.get(seat.index) ?? seat.index
  const waiting = revealed
    ? []
    : counted
        .filter((voter) => !voter.voted)
        .toSorted((a, b) => place(a) - place(b))
        .map(({ seat }): Waiting => ({
          seat: seat.index,
          name: seat.name,
          absent: seat.presence === 'active' ? null : seat.presence,
        }))
  const missing = waiting.map((player) => player.name)
  const tallies = summary?.counts ?? []
  const voters = summary?.voters ?? 0
  const numbered = tallies.filter((tally) => tally.value !== null)
  const split = numbered.length > 1
  const offered = new Set((summary?.candidates ?? []).map((card) => card.label))
  const apart = summary?.outcome === 'split'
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
      before === null ? '' : `${before.low}:${before.high}`,
      voted.join(','),
      waiting.map(({ name, absent }) => `${name}:${absent ?? ''}`).join(','),
    ].join('|'),
    revealed,
    groups,
    deck: round.deck.cards.filter((card) => card.value !== null),
    voters,
    cast: round.votes.length,
    voted,
    missing,
    waiting,
    outcome: outcomeFrom(summary),
    low: groups.find((group) => group.lowest) ?? null,
    high: groups.find((group) => group.highest) ?? null,
    top,
    median: summary?.median ?? null,
    average: summary?.average ?? null,
    figures: summary?.figures ?? { no: round.no, voters: 0, agreement: 0, apart: 0 },
    candidates: summary?.candidates ?? [],
    suggested: summary?.suggested ?? null,
    before: revealed ? before : null,
  }
}

/** The outcome with the labels of its ends, which the words of a range read. */
function outcomeFrom(summary: RoundSummary | null): Result['outcome'] {
  if (summary === null || summary.outcome === null || summary.ends === null) return null
  return { outcome: summary.outcome, low: summary.ends.low, high: summary.ends.high }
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

/** The lines the names of everybody the round counts take. Sorted first: lines wrap by order, and a vote moves a name
 * from one list to the other. */
export const everyoneLines = (
  voted: readonly string[],
  missing: readonly string[],
  room: { readonly first: number; readonly more: number },
) => nameLines([...voted, ...missing].toSorted(), room).length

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
  /** Beside a felt the list of who has not voted may poke them; `null` where it is names alone. */
  readonly pokes: Pokes | null
  /** The viewer's own seat, which nobody pokes from here. */
  readonly self: SeatIndex
  /** Beside the table the card may be widened: whether it is, and the way to say so. */
  readonly expanded: boolean
  readonly onExpand: (expanded: boolean) => void
  /**
   * The card stands where no felt shows its average (a phone's sheet): it leads with the average and the decision, so a
   * short view of it still answers.
   */
  readonly summary?: boolean
}
