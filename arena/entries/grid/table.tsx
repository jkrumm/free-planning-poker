import type { CSSProperties } from 'react'
import { distribution } from '@fpp/room-core/view'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type VoteView,
} from '@fpp/room-core/types'
import type { Outcome, SeatStatus, TableProps } from '@fpp/table/contract'
import { MOTION } from './motion.ts'
import styles from './table.module.css'

const statusOf = (seat: Seat, vote: VoteView | undefined, round: RoundView): SeatStatus => {
  if (seat.role === 'spectator') return 'spectator'
  if (seat.presence === 'away') return 'away'
  if (seat.presence === 'reconnecting') return 'reconnecting'
  if (seat.presence === 'gone') return 'gone'
  if (round.state === 'revealed') return vote === undefined ? 'waiting' : 'revealed'
  return vote === undefined ? 'waiting' : 'voted'
}

function outcomeOf(
  deck: readonly Card[],
  counts: ReturnType<typeof distribution>,
): { outcome: Outcome; low: string; high: string } | null {
  const first = counts[0]
  const last = counts.at(-1)
  if (first === undefined || last === undefined) return null
  if (counts.length === 1 && first.value === null) return null
  const near =
    deck.findIndex((card) => card.label === last.label) -
      deck.findIndex((card) => card.label === first.label) ===
    1
  const outcome: Outcome = counts.length === 1 ? 'consensus' : near ? 'near' : 'split'
  // Show the extent of the estimates when there is a numeric spread; the tally still shows special cards.
  const highestEstimate = counts.findLast((count) => count.value !== null)
  const high = highestEstimate !== undefined && highestEstimate !== first ? highestEstimate : last
  return { outcome, low: first.label, high: high.label }
}

export function GridTable({
  view,
  now,
  size,
  messages,
  preferences,
  onIntent,
  center,
  effects,
}: TableProps) {
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  if (round === undefined) return null
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const me = view.seats.find((seat) => seat.index === view.self)
  // The same order drives the reading order and the reveal sweep, not the order votes arrived in.
  const votesBySeat = new Map(round.votes.map((vote) => [vote.seat, vote]))
  const mine = votesBySeat.get(view.self)?.card ?? null
  const revealed = round.state === 'revealed'
  const players = view.seats.filter((seat) => seat.role === 'player')
  const voted = round.votes.length
  const animate = !preferences.reducedMotion
  const counts = revealed ? distribution(round.deck, round.votes) : []
  const result = outcomeOf(round.deck.cards, counts)
  const peak = Math.max(1, ...counts.map(({ count }) => count))
  const settleable = round.deck.cards.filter(
    (card) => card.value !== null && counts.some((count) => count.label === card.label),
  )
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const columns = Math.max(
    1,
    Math.min(
      view.seats.length,
      size.width >= 1500
        ? 10
        : size.width >= 850
          ? 8
          : size.width >= 550
            ? 5
            : size.width >= 320
              ? 3
              : 2,
    ),
  )
  const revealOrder = new Map(
    view.seats
      .filter((seat) => votesBySeat.get(seat.index)?.card != null)
      .map((seat, order) => [seat.index, order]),
  )
  const flip = (order: number): CSSProperties => ({
    animationDuration: MOTION.flip.duration,
    animationTimingFunction: MOTION.flip.easing,
    animationDelay: MOTION.delay(order, revealOrder.size),
  })

  return (
    <section className={styles.table} data-wide={size.width >= 850} aria-label={messages.table}>
      <div className={styles.board} data-docked={size.height >= 500}>
        <header className={styles.head} data-revealed={revealed}>
          <div className={styles.heading}>
            <span className={styles.round}>{messages.round(round.no)}</span>
            <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
          </div>
          <p className={styles.state} aria-live="polite" aria-atomic="true">
            <strong>
              {revealed && result !== null
                ? messages.outcome(result)
                : seconds !== null
                  ? messages.countdown(seconds)
                  : messages.progress({ voted, players: players.length })}
            </strong>
            {decided === null ? null : <span>{messages.decided(decided.label)}</span>}
          </p>
        </header>

        {counts.length > 0 ? (
          <ul className={styles.spread} role="list">
            {counts.map((count) => (
              <li key={count.label} className={styles.tally}>
                <span className={styles.meter} aria-hidden="true">
                  <span style={{ blockSize: `${(count.count / peak) * 100}%` }} />
                </span>
                <span>{messages.tally(count)}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {center === undefined ? null : <div className={styles.center}>{center}</div>}

        <div className={styles.seatScroll} role="group" aria-label={messages.table} tabIndex={0}>
          <ul
            className={styles.seats}
            role="list"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {view.seats.map((seat) => {
              const vote = votesBySeat.get(seat.index)
              const status = statusOf(seat, vote, round)
              const order = revealOrder.get(seat.index)
              const thrown = preferences.calm
                ? undefined
                : effects.findLast((effect) => effect.to === seat.index)
              return (
                <li
                  key={seat.index}
                  className={styles.seat}
                  data-seat={seat.index}
                  data-status={status}
                  data-self={seat.index === view.self}
                  aria-label={messages.seat({
                    name: seat.name,
                    self: seat.index === view.self,
                    status,
                  })}
                >
                  <div className={styles.slot}>
                    {vote === undefined ? (
                      <span className={styles.empty} aria-hidden="true" />
                    ) : vote.card === null ? (
                      <span className={styles.back} role="img" aria-label={messages.cardBack} />
                    ) : (
                      <span
                        key={`${round.id}:${round.state}`}
                        className={styles.card}
                        style={revealed && animate && order !== undefined ? flip(order) : undefined}
                        data-flip={revealed && animate}
                        data-card={vote.card.label}
                        data-card-of={seat.index}
                        role="img"
                        aria-label={messages.card(vote.card)}
                      >
                        {vote.card.label}
                      </span>
                    )}
                    {thrown === undefined ? null : (
                      <span className={styles.effect} aria-hidden="true">
                        {thrown.emoji}
                      </span>
                    )}
                  </div>
                  <span className={styles.name} title={seat.name} aria-hidden="true">
                    {seat.name}
                  </span>
                  <span className={styles.status} aria-hidden="true">
                    {messages.status(status)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <footer className={styles.dock}>
          <div className={styles.actions}>
            {!revealed && seconds !== null ? (
              <button type="button" onClick={() => onIntent({ type: 'cancel' })}>
                {messages.cancel}
              </button>
            ) : null}
            {!revealed && voted > 0 ? (
              <button
                className={styles.primary}
                type="button"
                onClick={() => onIntent({ type: 'reveal' })}
              >
                {messages.reveal}
              </button>
            ) : null}
            {!revealed && mine !== null ? (
              <button type="button" onClick={() => onIntent({ type: 'clear' })}>
                {messages.clear}
              </button>
            ) : null}
            {revealed && decided === null ? (
              <button type="button" onClick={() => onIntent({ type: 'revote' })}>
                {messages.revote}
              </button>
            ) : null}
            {revealed && decided === null
              ? settleable.map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => onIntent({ type: 'settle', card })}
                  >
                    {messages.settle(card)}
                  </button>
                ))
              : null}
            {revealed ? (
              <button
                className={styles.primary}
                type="button"
                onClick={() => onIntent({ type: 'next' })}
              >
                {messages.next}
              </button>
            ) : null}
          </div>

          {!revealed && me?.role === 'player' ? (
            <div className={styles.hand} role="group" aria-label={messages.hand}>
              {hand.map((card) => {
                const selected = mine?.label === card.label
                return (
                  <button
                    key={card.label}
                    type="button"
                    className={styles.choice}
                    aria-pressed={selected}
                    aria-label={messages.voteFor({ card, selected })}
                    onClick={() => onIntent({ type: 'vote', card })}
                  >
                    {card.label}
                  </button>
                )
              })}
            </div>
          ) : null}

          {preferences.calm ? null : (
            <div className={styles.reactions}>
              {messages.reactions.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={messages.react({ emoji, name: null })}
                  onClick={() => onIntent({ type: 'react', emoji, to: null })}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </footer>
      </div>
    </section>
  )
}
