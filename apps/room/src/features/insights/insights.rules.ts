/**
 * The figures of the Insights panel, from `GET /api/rooms/:slug/topics` (docs/v9/ARCHITECTURE.md, HTTP API). Pure: the
 * time zone and a custom deck arrive as arguments, and the body is read tolerantly, because it crosses the network.
 *
 * Decisions (docs/v9/UX.md, Insights):
 * - A session is the rounds revealed on one calendar day in the viewer's time zone. The documents do not define one, and
 *   a team's planning meeting is one day.
 * - The spread of a round is the distance between its lowest and highest numeric card in deck positions (UX.md, The
 *   reveal), so a T-shirt round and a Fibonacci round compare. A custom deck's cards are not stored with a round: its
 *   rounds are measured against the room's current custom deck, and left out where a card is not in it.
 * - "Typical" is the median, so one round that ran to a coffee break does not move it.
 */
import { DECKS, isRecord, type DeckId, type Deck } from '@fpp/room-core/types'
import { zonedDay } from 'basalt-ui/core/zoned'

/** One revealed round, as far as the figures read it. */
export type Round = {
  /** When it was revealed, in ms. */
  readonly at: number
  /** When it started, in ms; `null` where the body did not carry a usable time. */
  readonly startedAt: number | null
  readonly deck: DeckId
  readonly consensus: boolean
  readonly voters: number
  readonly spectators: number
  /** The cards played, with their counts; empty for a round imported from v1. */
  readonly cards: readonly {
    readonly label: string
    readonly value: number | null
    readonly count: number
  }[]
  /** What v1 kept of a round it played, where the cards were not kept. */
  readonly summary: { readonly lowest: number; readonly highest: number } | null
}

/** A card a topic was decided on. */
export type Final = { readonly label: string; readonly value: number }

export type History = { readonly rounds: readonly Round[]; readonly finals: readonly Final[] }

const finite = (input: unknown): number | null =>
  typeof input === 'number' && Number.isFinite(input) ? input : null

const timeOf = (input: unknown): number | null => {
  if (typeof input !== 'string') return null
  const ms = Date.parse(input)
  return Number.isNaN(ms) ? null : ms
}

const DECK_IDS: readonly string[] = [...Object.keys(DECKS), 'custom']

function roundOf(input: unknown): Round | null {
  if (!isRecord(input) || !isRecord(input['result'])) return null
  const result = input['result']
  const round = result['round']
  const at = timeOf(result['at'])
  if (!isRecord(round) || at === null) return null
  const deck = round['deck']
  if (typeof deck !== 'string' || !DECK_IDS.includes(deck)) return null
  const distribution = Array.isArray(round['distribution'])
    ? (round['distribution'] as unknown[])
    : []
  const cards = distribution.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry['label'] !== 'string') return []
    const count = finite(entry['count'])
    if (count === null) return []
    return [{ label: entry['label'], value: finite(entry['value']), count }]
  })
  const summary = input['summary']
  const lowest = isRecord(summary) ? finite(summary['lowest']) : null
  const highest = isRecord(summary) ? finite(summary['highest']) : null
  return {
    at,
    startedAt: timeOf(input['startedAt']),
    deck: deck as DeckId,
    consensus: round['consensus'] === true,
    voters: finite(round['voters']) ?? 0,
    spectators: finite(input['spectators']) ?? 0,
    cards,
    summary: lowest !== null && highest !== null ? { lowest, highest } : null,
  }
}

/** The rounds and final values of a `/topics` body; `null` for a body that is no history. */
export function parseHistory(body: unknown): History | null {
  if (!isRecord(body) || !Array.isArray(body['topics'])) return null
  const rounds: Round[] = []
  const finals: Final[] = []
  for (const topic of body['topics'] as unknown[]) {
    if (!isRecord(topic)) continue
    for (const entry of Array.isArray(topic['rounds']) ? (topic['rounds'] as unknown[]) : []) {
      const round = roundOf(entry)
      if (round !== null) rounds.push(round)
    }
    const decided = topic['decided']
    const final = isRecord(decided) ? decided['final'] : null
    if (isRecord(final) && typeof final['label'] === 'string' && finite(final['value']) !== null)
      finals.push({ label: final['label'], value: final['value'] as number })
  }
  return { rounds: rounds.toSorted((a, b) => a.at - b.at), finals }
}

/** The middle value; the mean of the two middle ones for an even count; `null` for none. */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const high = sorted[middle]!
  return sorted.length % 2 === 1 ? high : (sorted[middle - 1]! + high) / 2
}

/** Seconds from a round's start to its reveal; `null` where there is no start or it lies after the reveal. */
export function secondsToReveal(round: Round): number | null {
  if (round.startedAt === null || round.startedAt > round.at) return null
  return (round.at - round.startedAt) / 1000
}

/**
 * The distance between the round's lowest and highest numeric card in deck positions; `null` without a numeric card,
 * or where a card is not in the deck. A round imported from v1 is measured by the two values it kept.
 */
export function spreadOf(round: Round, customDeck: Deck | undefined): number | null {
  const deck = round.deck === 'custom' ? customDeck : DECKS[round.deck]
  if (deck === undefined) return null
  const played = round.cards.filter((card) => card.value !== null && card.count > 0)
  if (played.length > 0) {
    const places = played.map((card) => deck.cards.findIndex((own) => own.label === card.label))
    if (places.includes(-1)) return null
    return Math.max(...places) - Math.min(...places)
  }
  if (round.summary === null) return null
  const low = deck.cards.findIndex((card) => card.value === round.summary?.lowest)
  const high = deck.cards.findIndex((card) => card.value === round.summary?.highest)
  return low === -1 || high === -1 ? null : Math.abs(high - low)
}

export type Session = {
  /** `YYYY-MM-DD` in the viewer's time zone. */
  readonly day: string
  /** The day at its start in UTC, to draw an axis. */
  readonly date: Date
  readonly rounds: number
  /** Null on a day with no round two or more voted in. */
  readonly consensusShare: number | null
  readonly spread: number | null
  readonly secondsToReveal: number | null
}

export type Win = { readonly label: string; readonly value: number; readonly count: number }

export type Figures = {
  readonly rounds: number
  readonly votes: number
  readonly votesPerRound: number | null
  /** The time spent voting: the sum of every round's start to reveal. */
  readonly seconds: number
  readonly spectators: number
  readonly spectatorsPerRound: number | null
  /** Rounds with consensus over the rounds two or more voted in, 0 to 1. */
  readonly consensusShare: number | null
  /** The median spread in deck positions. */
  readonly spread: number | null
  /** The median seconds from start to reveal. */
  readonly secondsToReveal: number | null
  /** The cards topics were decided on, lowest first. */
  readonly wins: readonly Win[]
  /** The room's sessions, oldest first. */
  readonly sessions: readonly Session[]
}

const average = (sum: number, count: number) => (count === 0 ? null : sum / count)

/** One voter cannot disagree, so such a round says nothing about consensus. */
function consensusShareOf(rounds: readonly Round[]): number | null {
  const compared = rounds.filter((round) => round.voters >= 2)
  return average(compared.filter((round) => round.consensus).length, compared.length)
}

/** `YYYY-MM-DD` of an instant in a time zone. */
export const dayOf = (ms: number, timeZone: string): string => zonedDay(ms, timeZone).day

function sessionOf(day: string, rounds: readonly Round[], customDeck: Deck | undefined): Session {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number]
  return {
    day,
    date: new Date(Date.UTC(year, month - 1, date)),
    rounds: rounds.length,
    consensusShare: consensusShareOf(rounds),
    spread: median(rounds.flatMap((round) => spreadOf(round, customDeck) ?? [])),
    secondsToReveal: median(rounds.flatMap((round) => secondsToReveal(round) ?? [])),
  }
}

/** Every figure of the panel. `timeZone` is an IANA name; `customDeck` the room's deck while it is a custom one. */
export function figuresOf(
  history: History,
  options: { readonly timeZone: string; readonly customDeck?: Deck | undefined },
): Figures {
  const { rounds, finals } = history
  const { timeZone, customDeck } = options
  const votes = rounds.reduce((sum, round) => sum + round.voters, 0)
  const spectators = rounds.reduce((sum, round) => sum + round.spectators, 0)
  const durations = rounds.flatMap((round) => secondsToReveal(round) ?? [])
  const days = new Map<string, Round[]>()
  for (const round of rounds) {
    const day = dayOf(round.at, timeZone)
    days.set(day, [...(days.get(day) ?? []), round])
  }
  const wins = new Map<string, Win>()
  for (const final of finals) {
    const found = wins.get(final.label)
    wins.set(final.label, {
      label: final.label,
      value: final.value,
      count: (found?.count ?? 0) + 1,
    })
  }
  return {
    rounds: rounds.length,
    votes,
    votesPerRound: average(votes, rounds.length),
    seconds: durations.reduce((sum, seconds) => sum + seconds, 0),
    spectators,
    spectatorsPerRound: average(spectators, rounds.length),
    consensusShare: consensusShareOf(rounds),
    spread: median(rounds.flatMap((round) => spreadOf(round, customDeck) ?? [])),
    secondsToReveal: median(durations),
    wins: [...wins.values()].toSorted(
      (a, b) => a.value - b.value || a.label.localeCompare(b.label),
    ),
    sessions: [...days.entries()]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([day, inDay]) => sessionOf(day, inDay, customDeck)),
  }
}
