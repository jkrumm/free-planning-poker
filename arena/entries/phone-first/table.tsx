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

const motion = (index: number, total: number): CSSProperties => ({
  animationDuration: MOTION.duration,
  animationTimingFunction: MOTION.easing,
  animationDelay: MOTION.delay(index, total),
})

export function PhoneTable({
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
  const voted = round.votes.length
  const animate = revealed && !preferences.reducedMotion
  const result = revealed ? outcomeOf(round) : null
  const counts = revealed ? distribution(round.deck, round.votes) : []
  const peak = Math.max(1, ...counts.map(({ count }) => count))
  const settleable = counts.filter((count) => count.value !== null)
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const votesBySeat = new Map(round.votes.map((vote, index) => [vote.seat, { vote, index }]))
  const stageReactions = preferences.calm ? [] : effects.filter(({ to }) => to === null)

  return (
    <section className={styles.table} aria-label={messages.table}>
      <header className={styles.head}>
        <span className={styles.round}>{messages.round(round.no)}</span>
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.state} aria-live="polite" data-countdown={seconds !== null}>
          {revealed ? (
            result === null ? null : (
              <span>{messages.outcome(result)}</span>
            )
          ) : (
            <span>
              {seconds === null
                ? messages.progress({ voted, players: players.length })
                : messages.countdown(seconds)}
            </span>
          )}
          {decided === null ? null : <span>{messages.decided(decided.label)}</span>}
        </p>
        {!revealed && players.length > 0 ? (
          <span className={styles.progress} aria-hidden="true">
            <span style={{ inlineSize: `${(voted / players.length) * 100}%` }} />
          </span>
        ) : null}
      </header>

      <div
        className={styles.board}
        key={`${round.id}:${round.state}`}
        data-revealed={revealed}
        role="group"
        aria-label={topic?.title ?? messages.untitledTopic}
        tabIndex={0}
      >
        {counts.length > 0 ? (
          <ul className={styles.spread} data-pile={counts.length === 1} role="list">
            {counts.map((count, index) => (
              <li className={styles.column} key={count.label}>
                {counts.length === 1 ? (
                  <span
                    className={animate ? `${styles.pile} ${styles.flip}` : styles.pile}
                    style={animate ? motion(0, 1) : undefined}
                    aria-hidden="true"
                  >
                    {count.label}
                  </span>
                ) : (
                  <span className={styles.barTrack} aria-hidden="true">
                    <span
                      className={animate ? `${styles.bar} ${styles.rise}` : styles.bar}
                      style={{
                        blockSize: `${(count.count / peak) * 100}%`,
                        ...(animate ? motion(index, counts.length) : {}),
                      }}
                    />
                  </span>
                )}
                <span className={styles.tally}>{messages.tally(count)}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {center === undefined ? null : <div className={styles.center}>{center}</div>}
        {stageReactions.length > 0 ? (
          <div className={styles.tableEffect} aria-hidden="true">
            {stageReactions.at(-1)?.emoji}
          </div>
        ) : null}

        <ul className={styles.seats} role="list" data-small={view.seats.length <= 5}>
          {view.seats.map((seat) => {
            const played = votesBySeat.get(seat.index)
            const status = statusOf(seat, played?.vote, round)
            const self = seat.index === view.self
            const thrown = preferences.calm
              ? undefined
              : effects.findLast((effect) => effect.to === seat.index)
            return (
              <li
                key={seat.index}
                className={styles.seat}
                data-seat={seat.index}
                data-status={status}
                data-self={self}
                aria-label={messages.seat({
                  name: seat.name,
                  self,
                  status,
                })}
              >
                <span className={styles.identity} aria-hidden="true">
                  <bdi className={styles.name} title={seat.name}>
                    {seat.name}
                  </bdi>
                  <span className={styles.status}>{messages.status(status)}</span>
                </span>
                {played === undefined ? (
                  <span className={styles.slot} aria-hidden="true" />
                ) : played.vote.card === null ? (
                  <span className={styles.back} role="img" aria-label={messages.cardBack} />
                ) : (
                  <span
                    className={animate ? `${styles.card} ${styles.flip}` : styles.card}
                    style={animate ? motion(played.index, voted) : undefined}
                    data-card={revealed ? played.vote.card.label : undefined}
                    data-card-of={revealed ? seat.index : undefined}
                    role="img"
                    aria-label={messages.card(played.vote.card)}
                  >
                    {played.vote.card.label}
                  </span>
                )}
                {thrown === undefined ? null : (
                  <span className={styles.effect} aria-hidden="true">
                    {thrown.emoji}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div className={styles.dock}>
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
                  <span aria-hidden="true">{card.label}</span>
                </button>
              )
            })}
          </div>
        ) : null}
        <div className={styles.controls}>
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
              <button
                className={styles.primary}
                type="button"
                onClick={() => onIntent({ type: 'next' })}
              >
                {messages.next}
              </button>
            ) : null}
          </div>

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
        </div>
      </div>
    </section>
  )
}
