/**
 * The game's dealer: the room's rules for one topic at a table of bots, as the events the room's server publishes
 * (packages/room-core/src/poker/poker.decide.ts: a vote, the countdown once every player has voted, the reveal, the
 * decision an agreement makes, voting again and deciding on a card), applied to the visitor's view by the room
 * client's own `evolveView`. So the browser carries no reducer, no protocol schemas and no simulator (AGENTS.md);
 * dealer.test.ts plays the same moves through the room's reducer (`playScript`) and holds that both reach the same view.
 */
import type { Card, Deck, Event, SeatIndex, View } from '@fpp/room-core/types'
import {
  buildDecidedResult,
  buildRevealedResult,
  currentRound,
  evolveView,
  roundStatus,
  withOwnVote,
} from '@fpp/room-core/view'

export type Deal = {
  readonly view: View
  /** Every card played in the round, the hidden ones too: the dealer knows them, the visitor's view does not. */
  readonly cards: ReadonlyMap<SeatIndex, Card>
}

/** A bot's vote: its card, its card when the table votes again, and when it plays. */
export type BotPlay = {
  readonly seat: SeatIndex
  readonly card: Card
  readonly again: Card
  /** Milliseconds after the round opens; for a bot that leans, after the visitor's card is down. */
  readonly after: number
  /**
   * `null` for a bot that votes blind as the round opens; else it waits for the visitor's card and votes `lean` places
   * from it (`answer`), and on a vote again it meets the visitor's card.
   */
  readonly lean: number | null
}

/** One topic of the game: the table as the round opens, from the room's reducer (frames.ts), and what the bots play. */
export type GameTopic = {
  readonly view: View
  readonly now: number
  readonly bots: readonly BotPlay[]
  /** The bots' cards are down already as the topic opens (scripts.ts, `votedFirst`). */
  readonly voted: boolean
  /** The card the demo plays for the visitor while it plays by itself (game.tsx, `auto`). */
  readonly pick?: Card
}

/**
 * A leaning bot's card once the visitor's is down: `lean` places from it along the deck, held inside the deck, so the
 * table answers near the visitor and still spreads (the owner, 2026-12-21: a 13 met by 1s and 2s reads as random). A
 * card that is no estimate (`?`, the break) leaves the bot its own card.
 */
export function answer({
  deck,
  pick,
  lean,
  own,
}: {
  readonly deck: Deck
  readonly pick: Card
  readonly lean: number
  readonly own: Card
}): Card {
  const place = deck.cards.findIndex((card) => card.label === pick.label)
  if (place === -1) return own
  return deck.cards[Math.min(Math.max(place + lean, 0), deck.cards.length - 1)] ?? own
}

/** What a seat does at the table, or the countdown running out (`elapse`). */
export type Move =
  | { readonly type: 'vote'; readonly seat: SeatIndex; readonly card: Card }
  | { readonly type: 'clear'; readonly seat: SeatIndex }
  | { readonly type: 'reveal'; readonly by: SeatIndex | null }
  | { readonly type: 'cancel' }
  | { readonly type: 'elapse' }
  | { readonly type: 'revote' }
  | { readonly type: 'settle'; readonly card: Card }

/** A table as it opens, with the cards already played on it (hidden in the view, known to the dealer). */
export const dealt = (view: View, cards: ReadonlyMap<SeatIndex, Card> = new Map()): Deal => ({
  view,
  cards,
})

/** A topic's table as it opens: the bots' cards with it when they are down already. */
export const opened = (topic: GameTopic): Deal =>
  dealt(topic.view, new Map(topic.voted ? topic.bots.map((bot) => [bot.seat, bot.card]) : []))

const applied = (view: View, events: readonly Event[]): View => events.reduce(evolveView, view)

/** What the result is built from, as the server's `resultInput` gives it: the round with every card it holds. */
function resultInput(deal: Deal, id: string, now: number) {
  const { view, cards } = deal
  const round = currentRound(view)
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  if (topic === undefined) return undefined
  const votes = round.votes.flatMap((vote) => {
    const card = cards.get(vote.seat)
    return card === undefined ? [] : [{ seat: vote.seat, card }]
  })
  return {
    input: {
      id,
      at: now,
      room: { slug: view.room.slug, name: view.room.name },
      topic,
      round: { ...round, votes },
    },
    votes,
  }
}

/** The reveal, and the decision a consensus makes on its own. */
function reveal(deal: Deal, by: SeatIndex | null, now: number): Event[] {
  const round = currentRound(deal.view)
  if (round.state !== 'voting' || round.votes.length === 0) return []
  const built = resultInput(deal, `${round.id}:revealed`, now)
  if (built === undefined) return []
  const { input, votes } = built
  const result = buildRevealedResult(input)
  const events: Event[] = [
    { type: 'poker.revealed', payload: { round: round.id, at: now, by, votes, result } },
  ]
  const only = result.round.distribution[0]
  if (result.round.consensus && only !== undefined && only.value !== null) {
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
  const holds =
    autoReveal && round.armed && round.votes.length > 0 && roundStatus(deal.view, now).everyoneVoted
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

/** The next attempt at the round's topic, unless a decision on this round has closed it. */
function revote(deal: Deal, now: number): Deal {
  const { view } = deal
  const round = currentRound(view)
  if (round.state !== 'revealed') return deal
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  if (topic?.final?.round === round.id) return deal
  const { deck, timer } = view.room.settings
  const started: Event = {
    type: 'poker.roundStarted',
    payload: {
      round: {
        id: `${round.id}:${round.attempt + 1}`,
        topic: round.topic,
        no: Math.max(...view.activity.rounds.map((each) => each.no)) + 1,
        attempt: round.attempt + 1,
        deck,
        startedAt: now,
        timerEndsAt: timer > 0 ? now + timer * 1000 : null,
      },
    },
  }
  return { view: applied(view, [started]), cards: new Map() }
}

/** The topic decided on a card the revealed round offers, as the room's Decide does. */
function settle(deal: Deal, card: Card, now: number): Deal {
  const round = currentRound(deal.view)
  if (round.state !== 'revealed' || card.value === null) return deal
  if (!round.deck.cards.some((candidate) => candidate.label === card.label)) return deal
  const topic = deal.view.topics.find((candidate) => candidate.id === round.topic)
  const final = topic?.final
  if (final?.decidedBy === 'settled' && final.round === round.id && final.label === card.label)
    return deal
  const built = resultInput(deal, `${round.id}:settled`, now)
  if (built === undefined) return deal
  const decided = { label: card.label, value: card.value, decidedBy: 'settled' as const }
  const result = buildDecidedResult({ ...built.input, final: decided })
  return { ...deal, view: applied(deal.view, [{ type: 'topic.decided', payload: { result } }]) }
}

/** The table after a move at `now`; a move the room would refuse leaves it as it was. */
export function play(deal: Deal, move: Move, now: number): Deal {
  if (move.type === 'revote') return revote(deal, now)
  if (move.type === 'settle') return settle(deal, move.card, now)
  const round = currentRound(deal.view)
  if (round.state !== 'voting') return deal
  switch (move.type) {
    case 'vote': {
      const seat = deal.view.seats.find((candidate) => candidate.index === move.seat)
      if (seat?.role !== 'player') return deal
      if (deal.cards.get(move.seat)?.label === move.card.label) return deal
      const cards = new Map(deal.cards).set(move.seat, move.card)
      const voted: Event = { type: 'poker.voted', payload: { round: round.id, seat: move.seat } }
      const view = applied(deal.view, [voted])
      return follow(
        {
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
      return follow({ view: applied(deal.view, [cleared]), cards }, now)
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
