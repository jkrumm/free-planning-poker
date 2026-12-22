/**
 * What the change from one view of a seat to the next is worth saying (notices) and sounding (cues). Both compare views,
 * because a `welcome` swaps the whole view and carries no event list. They keep no memory: the caller holds the
 * previous view and the ids of the effects it already handled. A notice carries names and counts, never a sentence.
 */
import { allActiveVoted, roundOf } from './poker/poker.evolve.ts'
import type { Seat, View } from './protocol/types.ts'
import { distribution, isConsensus } from './result.ts'
import type { SeatIndex } from './values.ts'

/** After one's own welcome, nothing is said or played for this long. */
export const NOTICE_QUIET_MS = 5_000
/** Notices of one kind this close together are one notice. */
export const NOTICE_BURST_MS = 2_000

/** An effect as these functions read it: the table's `TableEffect` is one. */
export type NoticeEffect = {
  readonly id: string
  readonly kind: 'reaction' | 'poke'
  readonly from: SeatIndex
  readonly to: SeatIndex | null
}

export type NoticeContext = {
  /** The clock `quietUntil` was taken on, in ms. */
  readonly now: number
  /** Nothing before this; `null` when there is no quiet time. */
  readonly quietUntil: number | null
  /** The ids of the effects already handled. */
  readonly seen: ReadonlySet<string>
  /** The seats the room removed: a view shows that a seat is gone, never why. */
  readonly kicked?: ReadonlySet<SeatIndex>
}

export type SeatNotice = {
  readonly kind: 'joined' | 'left' | 'removed'
  readonly first: string
  /** How many more than `first`. */
  readonly others: number
  readonly at: number
}

export type PokeNotice = {
  readonly kind: 'poked'
  /** The effect's id. */
  readonly id: string
  /** The poker's name; `null` when their seat is no longer in the view. */
  readonly from: string | null
  readonly at: number
}

export type Notice = SeatNotice | PokeNotice

export type Cue =
  | 'placed'
  | 'voted'
  | 'ready'
  | 'reveal'
  | 'consensus'
  | 'decided'
  | 'poke'
  | 'joined'
  | 'left'

const quiet = ({ now, quietUntil }: NoticeContext): boolean =>
  quietUntil !== null && now < quietUntil

const roundNow = (view: View) => roundOf(view.activity, view.activity.current)

const ownVote = (view: View) => roundNow(view)?.votes.find((vote) => vote.seat === view.self)

/** The card a person decided the current round on; `null` for none and for the one a consensus settles by itself. */
const settledOn = (view: View): string | null => {
  const { current } = view.activity
  const final = view.topics.find((topic) => topic.final?.round === current)?.final
  return final?.decidedBy === 'settled' ? final.label : null
}

const arrived = (prev: View, next: View): readonly Seat[] =>
  next.seats.filter((seat) => !prev.seats.some((before) => before.index === seat.index))

/**
 * Left on purpose, was removed, or the hold on the seat ended. A seat already gone has been said, and one's own seat is
 * no news to oneself.
 */
const departed = (prev: View, next: View): readonly Seat[] =>
  prev.seats.filter((before) => {
    if (before.index === prev.self || before.presence === 'gone') return false
    const seat = next.seats.find((candidate) => candidate.index === before.index)
    return seat === undefined || seat.presence === 'gone'
  })

/** The pokes aimed at this seat that nobody has handled, one per id. */
function pokesAt(
  view: View,
  effects: readonly NoticeEffect[],
  seen: ReadonlySet<string>,
): readonly NoticeEffect[] {
  const fresh = new Map<string, NoticeEffect>()
  for (const effect of effects) {
    if (effect.kind !== 'poke' || effect.to !== view.self || effect.from === view.self) continue
    if (!seen.has(effect.id)) fresh.set(effect.id, effect)
  }
  return [...fresh.values()]
}

function seatNotice(kind: SeatNotice['kind'], seats: readonly Seat[], at: number): SeatNotice[] {
  const [first] = seats
  return first === undefined ? [] : [{ kind, first: first.name, others: seats.length - 1, at }]
}

/** Nothing without a previous view of the same seat. A poke is a notice only while this seat holds no card. */
export function noticesBetween(
  prev: View | null,
  next: View,
  effects: readonly NoticeEffect[],
  ctx: NoticeContext,
): Notice[] {
  if (prev === null || prev.self !== next.self || quiet(ctx)) return []
  const pokes = ownVote(next) === undefined ? pokesAt(next, effects, ctx.seen) : []
  const gone = departed(prev, next)
  const removed = (seat: Seat) => ctx.kicked?.has(seat.index) === true
  return [
    ...seatNotice('joined', arrived(prev, next), ctx.now),
    ...seatNotice(
      'left',
      gone.filter((seat) => !removed(seat)),
      ctx.now,
    ),
    ...seatNotice('removed', gone.filter(removed), ctx.now),
    ...pokes.map((effect): PokeNotice => ({
      kind: 'poked',
      id: effect.id,
      from: next.seats.find((seat) => seat.index === effect.from)?.name ?? null,
      at: ctx.now,
    })),
  ]
}

/**
 * The notice to show when `incoming` arrives while `open` is on screen: one of the same kind inside the burst window
 * grows `open`, which keeps its `at` (a host can key its toast by it); anything else is `incoming`.
 */
export function mergeNotice(open: Notice | null, incoming: Notice, now: number): Notice {
  if (open === null || open.kind === 'poked' || incoming.kind === 'poked') return incoming
  if (open.kind !== incoming.kind || now - open.at > NOTICE_BURST_MS) return incoming
  return { ...open, others: open.others + incoming.others + 1 }
}

/**
 * Nothing without a previous view: what is on screen when a page opens is not news. `voted` is another seat's card
 * landing, `ready` the round reaching `allActiveVoted`, by a vote or by the last one missing leaving, `decided` a
 * person settling the revealed round (a consensus has its own cue).
 */
export function cuesBetween(
  prev: View | null,
  next: View,
  effects: readonly NoticeEffect[],
  ctx: NoticeContext,
): Cue[] {
  if (prev === null || quiet(ctx)) return []
  const cues: Cue[] = []
  if (prev.self === next.self && arrived(prev, next).length > 0) cues.push('joined')
  if (prev.self === next.self && departed(prev, next).length > 0) cues.push('left')
  if (pokesAt(next, effects, ctx.seen).length > 0) cues.push('poke')
  const before = roundNow(prev)
  const round = roundNow(next)
  if (round === undefined || before?.id !== round.id) return cues
  if (round.state !== 'revealed') {
    const card = ownVote(next)?.card?.label
    if (card !== undefined && card !== ownVote(prev)?.card?.label) cues.push('placed')
    if (prev.self === next.self) {
      const had = new Set(before.votes.map((vote) => vote.seat))
      if (round.votes.some((vote) => vote.seat !== next.self && !had.has(vote.seat)))
        cues.push('voted')
      if (allActiveVoted(next, round) && !allActiveVoted(prev, before)) cues.push('ready')
    }
  } else if (before.state !== 'revealed') {
    cues.push('reveal')
    if (isConsensus(distribution(round.deck, round.votes))) cues.push('consensus')
  } else {
    const card = settledOn(next)
    if (card !== null && card !== settledOn(prev)) cues.push('decided')
  }
  return cues
}
