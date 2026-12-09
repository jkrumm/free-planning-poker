/**
 * The game's dealer: the room's rules for one round at a table of bots, as the events the room's server publishes
 * (packages/room-core/src/poker/poker.decide.ts: a vote, the countdown once every player has voted, the reveal, and the
 * decision an agreement makes), applied to the visitor's view by the room client's own `evolveView`. So the browser
 * carries no reducer, no protocol schemas and no simulator (AGENTS.md); dealer.test.ts plays the same moves through
 * the room's reducer (`playScript`) and holds that both reach the same view.
 */
import type { Card, Event, SeatIndex, View } from '@fpp/room-core/types'
import {
  buildDecidedResult,
  buildRevealedResult,
  currentRound,
  evolveView,
  withOwnVote,
} from '@fpp/room-core/view'

export type Deal = {
  readonly view: View
  /** Every card played in the round, the hidden ones too: the dealer knows them, the visitor's view does not. */
  readonly cards: ReadonlyMap<SeatIndex, Card>
  /**
   * Whether an agreement decides the topic, as the room does. The game leaves it out: its table then shows the
   * agreement once, and nothing is decided at a table of bots.
   */
  readonly decides: boolean
}

/** A bot's vote: its card, and when it plays it. */
export type BotPlay = {
  readonly seat: SeatIndex
  readonly card: Card
  /** Milliseconds after the visitor's first vote. */
  readonly after: number
}

/** One topic of the game: the table as the round opens, from the room's reducer (frames.ts), and what the bots play. */
export type GameTopic = {
  readonly view: View
  readonly now: number
  readonly bots: readonly BotPlay[]
}

/** What a seat does at the table, or the countdown running out (`elapse`). */
export type Move =
  | { readonly type: 'vote'; readonly seat: SeatIndex; readonly card: Card }
  | { readonly type: 'clear'; readonly seat: SeatIndex }
  | { readonly type: 'reveal'; readonly by: SeatIndex | null }
  | { readonly type: 'cancel' }
  | { readonly type: 'elapse' }

export const dealt = (view: View, { decides = true } = {}): Deal => ({
  view,
  cards: new Map(),
  decides,
})

const applied = (view: View, events: readonly Event[]): View => events.reduce(evolveView, view)

/** Every active player has a card, and there is at least one (`allActiveVoted` of poker.decide.ts). */
function everyoneVoted(view: View): boolean {
  const round = currentRound(view)
  const active = view.seats.filter((seat) => seat.role === 'player' && seat.presence === 'active')
  return (
    active.length > 0 &&
    active.every((seat) => round.votes.some((vote) => vote.seat === seat.index))
  )
}

/** The reveal, and the decision a consensus makes on its own. */
function reveal(deal: Deal, by: SeatIndex | null, now: number): Event[] {
  const { view, cards } = deal
  const round = currentRound(view)
  if (round.state !== 'voting' || round.votes.length === 0) return []
  const votes = round.votes.flatMap((vote) => {
    const card = cards.get(vote.seat)
    return card === undefined ? [] : [{ seat: vote.seat, card }]
  })
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  if (topic === undefined) return []
  const input = {
    id: `${round.id}:revealed`,
    at: now,
    room: { slug: view.room.slug, name: view.room.name },
    topic,
    round: { ...round, votes },
  }
  const result = buildRevealedResult(input)
  const events: Event[] = [
    { type: 'poker.revealed', payload: { round: round.id, at: now, by, votes, result } },
  ]
  const only = result.round.distribution[0]
  if (deal.decides && result.round.consensus && only !== undefined && only.value !== null) {
    const final = { label: only.label, value: only.value, decidedBy: 'agreed' as const }
    events.push({
      type: 'topic.decided',
      payload: { result: buildDecidedResult({ ...input, id: `${round.id}:decided`, final }) },
    })
  }
  return events
}

/** What follows a vote or a cleared one: the countdown starts once everyone has voted, and stops when that ends. */
function follow(deal: Deal, now: number): Deal {
  const round = currentRound(deal.view)
  if (round.state !== 'voting') return deal
  const { autoReveal, revealCountdown } = deal.view.room.settings
  const holds = autoReveal && round.armed && round.votes.length > 0 && everyoneVoted(deal.view)
  if (round.countdown !== null) {
    if (holds || round.countdown.cause === 'timer') return deal
    const cancelled: Event = {
      type: 'poker.countdownCancelled',
      payload: { round: round.id, armed: true },
    }
    return { ...deal, view: applied(deal.view, [cancelled]) }
  }
  if (!holds) return deal
  const events: Event[] =
    revealCountdown === 0
      ? reveal(deal, null, now)
      : [
          {
            type: 'poker.countdownStarted',
            payload: { round: round.id, endsAt: now + revealCountdown * 1000, cause: 'votes' },
          },
        ]
  return { ...deal, view: applied(deal.view, events) }
}

/** The table after a move at `now`; a move the room would refuse leaves it as it was. */
export function play(deal: Deal, move: Move, now: number): Deal {
  const round = currentRound(deal.view)
  if (round.state !== 'voting') return deal
  switch (move.type) {
    case 'vote': {
      const seat = deal.view.seats.find((candidate) => candidate.index === move.seat)
      if (seat?.role !== 'player') return deal
      const cards = new Map(deal.cards).set(move.seat, move.card)
      const voted: Event = { type: 'poker.voted', payload: { round: round.id, seat: move.seat } }
      const view = applied(deal.view, [voted])
      return follow(
        {
          ...deal,
          view: move.seat === view.self ? withOwnVote(view, round.id, move.card) : view,
          cards,
        },
        now,
      )
    }
    case 'clear': {
      if (!deal.cards.has(move.seat)) return deal
      const cards = new Map(deal.cards)
      cards.delete(move.seat)
      const cleared: Event = {
        type: 'poker.voteCleared',
        payload: { round: round.id, seat: move.seat },
      }
      return follow({ ...deal, view: applied(deal.view, [cleared]), cards }, now)
    }
    case 'cancel': {
      if (round.countdown === null) return deal
      const cancelled: Event = {
        type: 'poker.countdownCancelled',
        payload: { round: round.id, armed: false },
      }
      return { ...deal, view: applied(deal.view, [cancelled]) }
    }
    case 'reveal':
      return { ...deal, view: applied(deal.view, reveal(deal, move.by, now)) }
    case 'elapse':
      if (round.countdown === null || now < round.countdown.endsAt) return deal
      return { ...deal, view: applied(deal.view, reveal(deal, null, now)) }
  }
}
