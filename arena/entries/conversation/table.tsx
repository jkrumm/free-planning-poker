/**
 * The conversation table. A header names the topic and the state of the round; the thread lists every seat as a person
 * with their message (a face-down card while voting, the card itself after the reveal); the dock holds the actions,
 * the hand and the reactions. After the reveal a pinned summary leads with the outcome and the spread.
 */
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

/** Consensus: one card. Near: only neighbouring cards of the deck. Split: anything wider. */
function outcomeOf(round: RoundView): { outcome: Outcome; low: string; high: string } | null {
  const order = round.deck.cards.map((card) => card.label)
  const positions = round.votes
    .map((vote) => (vote.card === null ? -1 : order.indexOf(vote.card.label)))
    .filter((position) => position >= 0)
  if (positions.length === 0) return null
  const low = Math.min(...positions)
  const high = Math.max(...positions)
  const outcome: Outcome = low === high ? 'consensus' : high - low === 1 ? 'near' : 'split'
  return { outcome, low: order[low]!, high: order[high]! }
}

const initialOf = (name: string): string => Array.from(name.trim())[0] ?? ''

const MAX_EFFECTS = 3

export function ConversationTable({
  view,
  now,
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
  const mine = round.votes.find((vote) => vote.seat === view.self)?.card ?? null
  const revealed = round.state === 'revealed'
  const players = view.seats.filter((seat) => seat.role === 'player')
  const spectators = view.seats.length - players.length
  const voted = round.votes.length
  const animate = !preferences.reducedMotion
  const result = revealed ? outcomeOf(round) : null
  const counts = revealed ? distribution(round.deck, round.votes) : []
  const peak = Math.max(1, ...counts.map((count) => count.count))
  const settleable = counts.filter((count) => count.value !== null)
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const dense = view.seats.length > 9
  const progress = messages.progress({ voted, players: players.length })
  const atTable = preferences.calm ? [] : effects.filter((effect) => effect.to === null)

  const arrive = (order: number): CSSProperties => ({
    animationDuration: MOTION.arrive.duration,
    animationTimingFunction: MOTION.arrive.easing,
    animationDelay: `calc(${order} * ${MOTION.stagger(players.length)})`,
  })
  const grow = (order: number, share: number): CSSProperties =>
    ({
      '--share': share,
      animationDuration: MOTION.grow.duration,
      animationTimingFunction: MOTION.grow.easing,
      animationDelay: `calc(${MOTION.spreadDelay} + ${order} * ${MOTION.stagger(counts.length)})`,
    }) as CSSProperties

  return (
    <section className={styles.table} aria-label={messages.table} data-dense={dense}>
      <header className={styles.head}>
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.state} aria-live="polite">
          <span>{messages.round(round.no)}</span>
          <span>
            {revealed && result !== null
              ? messages.outcome(result)
              : seconds !== null
                ? messages.countdown(seconds)
                : progress}
          </span>
          {decided === null ? null : <span>{messages.decided(decided.label)}</span>}
          {spectators > 0 ? <span>{messages.spectators(spectators)}</span> : null}
        </p>
      </header>

      {revealed && result !== null ? (
        <div className={styles.summary} data-outcome={result.outcome}>
          <p className={styles.verdict}>{messages.outcome(result)}</p>
          <ul className={styles.spread}>
            {counts.map((count, order) => (
              <li key={count.label} className={styles.tally}>
                <span className={styles.tag}>{count.label}</span>
                <span className={styles.track} aria-hidden="true">
                  <span
                    className={animate ? `${styles.bar} ${styles.growing}` : styles.bar}
                    style={grow(order, count.count / peak)}
                  />
                </span>
                <span className={styles.count}>{messages.tally(count)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {center === undefined ? null : <div className={styles.center}>{center}</div>}

      <ul className={styles.thread} tabIndex={0} aria-label={progress}>
        {view.seats.map((seat) => {
          const vote = round.votes.find((candidate) => candidate.seat === seat.index)
          const status = statusOf(seat, vote, round)
          const order = round.votes.findIndex((candidate) => candidate.seat === seat.index)
          const self = seat.index === view.self
          const thrown = preferences.calm
            ? []
            : effects.filter((effect) => effect.to === seat.index).slice(-MAX_EFFECTS)
          return (
            <li
              key={seat.index}
              className={styles.person}
              data-seat={seat.index}
              data-status={status}
              data-self={self}
              aria-label={messages.seat({ name: seat.name, self, status })}
            >
              <span className={styles.avatar} aria-hidden="true">
                {initialOf(seat.name)}
              </span>
              <span className={styles.who} aria-hidden="true">
                <span className={styles.name}>{seat.name}</span>
                <span className={styles.status}>{messages.status(status)}</span>
              </span>
              {thrown.map((effect) => (
                <span key={effect.id} className={styles.effect} aria-hidden="true">
                  {effect.emoji}
                </span>
              ))}
              {seat.role === 'spectator' ? null : vote === undefined ? (
                <span className={styles.pending} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : vote.card === null ? (
                <span
                  className={animate ? `${styles.back} ${styles.sent}` : styles.back}
                  style={animate ? { animationDuration: MOTION.send.duration } : undefined}
                  role="img"
                  aria-label={messages.cardBack}
                />
              ) : (
                <span
                  className={
                    animate && revealed ? `${styles.card} ${styles.arriving}` : styles.card
                  }
                  style={animate && revealed ? arrive(order) : undefined}
                  data-card={vote.card.label}
                  data-card-of={seat.index}
                  role="img"
                  aria-label={messages.card(vote.card)}
                >
                  {vote.card.label}
                </span>
              )}
            </li>
          )
        })}
      </ul>

      <div className={styles.dock}>
        <div className={styles.actions}>
          {!revealed && seconds !== null ? (
            <button type="button" onClick={() => onIntent({ type: 'cancel' })}>
              {messages.cancel}
            </button>
          ) : null}
          {!revealed && voted > 0 ? (
            <button type="button" data-primary="true" onClick={() => onIntent({ type: 'reveal' })}>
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
          {revealed
            ? settleable.map((count) => {
                const card = round.deck.cards.find((candidate) => candidate.label === count.label)
                return card === undefined ? null : (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => onIntent({ type: 'settle', card })}
                  >
                    {messages.settle(card)}
                  </button>
                )
              })
            : null}
          {revealed ? (
            <button type="button" data-primary="true" onClick={() => onIntent({ type: 'next' })}>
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
            {atTable.slice(-MAX_EFFECTS * 2).map((effect) => (
              <span key={effect.id} className={styles.floor} aria-hidden="true">
                {effect.emoji}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
