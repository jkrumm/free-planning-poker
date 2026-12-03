/**
 * The playful table: a felt play mat with one tile per seat. A vote pops a card back onto the tile; the reveal turns
 * the cards in seat order, then slams the outcome as a stamp over the spread (a bar per played card), and a room that
 * agrees gets confetti. Everything it shows comes from the view and the messages.
 */
import type { ReactNode } from 'react'
import { distribution } from '@fpp/room-core/view'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type VoteView,
} from '@fpp/room-core/types'
import type { Outcome, SeatStatus, TableEffect, TableProps } from '@fpp/table/contract'
import { motionVars, schedule, vars } from './motion.ts'
import styles from './table.module.css'

const HUES = 5
const CONFETTI = 14
const MAX_SEAT_EFFECTS = 3
const MAX_TABLE_EFFECTS = 8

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

type Density = 'roomy' | 'mid' | 'dense'

/** Tile and card sizes by room size and container, in px; handed to the CSS as custom properties. */
function layoutOf(input: { seats: number; width: number; height: number }) {
  const phone = input.width < 560
  const density: Density = input.seats <= 9 ? 'roomy' : input.seats <= 16 ? 'mid' : 'dense'
  const scale = phone
    ? 1
    : Math.min(1.8, Math.max(1, Math.min(input.width / 1280, input.height / 800)))
  // On a phone the tile is the third (or quarter) of the width that is left after the paddings and gaps.
  const columns = input.seats <= 5 ? 2 : input.seats <= 9 ? 3 : 4
  const tile = phone
    ? Math.floor((input.width - 48 - (columns - 1) * 8) / columns)
    : Math.round((density === 'roomy' ? 136 : density === 'mid' ? 104 : 80) * scale)
  const card = phone
    ? density === 'roomy' && input.seats <= 5
      ? 1
      : 0.74
    : density === 'roomy'
      ? 1.1
      : density === 'mid'
        ? 0.86
        : 0.68
  return {
    density,
    vars: vars({
      '--tile': `${tile}px`,
      '--card-w': `${Math.round(46 * card * Math.max(1, scale * 0.9))}px`,
      '--card-h': `${Math.round(64 * card * Math.max(1, scale * 0.9))}px`,
      '--hand-w': `${phone ? 40 : Math.round(48 * scale)}px`,
      '--hand-h': `${phone ? 56 : Math.round(68 * scale)}px`,
      '--hand-overlap': `${phone ? -14 : 0}px`,
      '--stamp-k': phone ? 1 : 1 + (scale - 1) * 0.9 + 0.25,
    }),
  }
}

export function PlayfulTable({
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
  const mine = round.votes.find((vote) => vote.seat === view.self)?.card ?? null
  const revealed = round.state === 'revealed'
  const players = view.seats.filter((seat) => seat.role === 'player')
  const spectators = view.seats.length - players.length
  const voted = round.votes.length
  const animate = !preferences.reducedMotion
  const result = revealed ? outcomeOf(round) : null
  const counts = revealed ? distribution(round.deck, round.votes) : []
  const settleable = counts.filter((count) => count.value !== null)
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const layout = layoutOf({ seats: view.seats.length, width: size.width, height: size.height })
  const plan = schedule({ players: voted, columns: counts.length })
  const seatIndexes = new Set<number>(view.seats.map((seat) => seat.index))
  const shown = (list: readonly TableEffect[]) => (preferences.calm ? [] : list)
  const airborne = shown(
    effects.filter((effect) => effect.to === null || !seatIndexes.has(effect.to)),
  ).slice(-MAX_TABLE_EFFECTS)
  const maxCount = Math.max(1, ...counts.map((count) => count.count))
  const extreme = (label: string) =>
    result === null || result.outcome === 'consensus'
      ? undefined
      : label === result.low
        ? 'low'
        : label === result.high
          ? 'high'
          : undefined

  return (
    <section
      className={styles.table}
      aria-label={messages.table}
      data-density={layout.density}
      data-size={size.width >= 1600 ? 'wall' : size.width >= 900 ? 'roomy' : 'compact'}
      data-outcome={result?.outcome}
      data-motion={animate ? 'on' : 'off'}
      style={{ ...motionVars(animate), ...layout.vars }}
    >
      <header className={styles.head}>
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.state}>
          <span className={styles.chip}>{messages.round(round.no)}</span>
          {revealed ? null : seconds !== null ? (
            <span
              key={seconds}
              className={styles.chip}
              data-tick={animate ? '' : undefined}
              aria-live="polite"
            >
              {messages.countdown(seconds)}
            </span>
          ) : (
            <span className={styles.chip} aria-live="polite">
              {messages.progress({ voted, players: players.length })}
            </span>
          )}
          {spectators > 0 ? (
            <span className={styles.chip}>{messages.spectators(spectators)}</span>
          ) : null}
          {decided === null ? null : (
            <span className={styles.chip} data-good="">
              {messages.decided(decided.label)}
            </span>
          )}
        </p>
      </header>

      {center === undefined ? null : <div className={styles.center}>{center}</div>}

      <div className={styles.mat}>
        <ul className={styles.seats}>
          {view.seats.map((seat) => {
            const vote = round.votes.find((candidate) => candidate.seat === seat.index)
            const status = statusOf(seat, vote, round)
            const order = round.votes.findIndex((candidate) => candidate.seat === seat.index)
            const own = seat.index === view.self
            const thrown = shown(effects.filter((effect) => effect.to === seat.index)).slice(
              -MAX_SEAT_EFFECTS,
            )
            const card = vote?.card ?? null
            const turning = revealed && animate && card !== null
            const hidden = vote !== undefined && card === null
            let slot: ReactNode = <span className={styles.ghost} aria-hidden="true" />
            if (hidden) {
              slot = (
                <span
                  className={styles.back}
                  data-pop={animate ? '' : undefined}
                  role="img"
                  aria-label={messages.cardBack}
                />
              )
            } else if (card !== null) {
              const turnAt = plan.turnAt(order)
              slot = (
                <span
                  className={styles.slot}
                  data-hop={turning && result?.outcome === 'consensus' ? '' : undefined}
                  data-shake={turning && result?.outcome === 'split' ? '' : undefined}
                  style={turning ? vars({ '--at': `${plan.stampAt + 120}ms` }) : undefined}
                >
                  {turning && !own ? (
                    <span
                      className={styles.back}
                      data-away=""
                      aria-hidden="true"
                      style={vars({ '--at': `${turnAt}ms` })}
                    />
                  ) : null}
                  <span
                    className={styles.face}
                    data-turn={turning ? '' : undefined}
                    data-own={own && !revealed ? '' : undefined}
                    data-extreme={extreme(card.label)}
                    style={
                      turning
                        ? vars({
                            '--at': `${turnAt + (own ? 0 : 90)}ms`,
                            '--tilt': `${order % 2 === 0 ? -8 : 8}deg`,
                          })
                        : undefined
                    }
                    data-card={card.label}
                    data-card-of={seat.index}
                    role="img"
                    aria-label={messages.card(card)}
                  >
                    {card.label}
                  </span>
                </span>
              )
            }
            return (
              <li
                key={seat.index}
                className={styles.seat}
                data-seat={seat.index}
                data-status={status}
                data-own={own ? '' : undefined}
                data-hue={seat.index % HUES}
                style={vars({ '--toss': `${(((seat.index * 7) % 5) - 2) * 1.6}deg` })}
                aria-label={messages.seat({ name: seat.name, self: own, status })}
              >
                {slot}
                <span className={styles.who} aria-hidden="true">
                  <span className={styles.avatar}>{Array.from(seat.name)[0]?.toUpperCase()}</span>
                  <span className={styles.name}>{seat.name}</span>
                </span>
                <span className={styles.status} aria-hidden="true">
                  {messages.status(status)}
                </span>
                {thrown.map((effect) => (
                  <span
                    key={effect.id}
                    className={styles.float}
                    data-animate={animate ? '' : undefined}
                    aria-hidden="true"
                  >
                    {effect.emoji}
                  </span>
                ))}
              </li>
            )
          })}
        </ul>
        {airborne.length === 0 ? null : (
          <div className={styles.air} aria-hidden="true">
            {airborne.map((effect) => (
              <span
                key={effect.id}
                className={styles.float}
                data-animate={animate ? '' : undefined}
              >
                {effect.emoji}
              </span>
            ))}
          </div>
        )}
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

      {revealed && result !== null ? (
        <div className={styles.result}>
          <p
            className={styles.stamp}
            role="status"
            data-slam={animate ? '' : undefined}
            style={vars({ '--at': `${plan.stampAt}ms` })}
          >
            {messages.outcome(result)}
            {animate && !preferences.calm && result.outcome === 'consensus' ? (
              <span className={styles.confetti} aria-hidden="true">
                {Array.from({ length: CONFETTI }, (_, piece) => {
                  return (
                    <i
                      key={piece}
                      style={vars({
                        '--x': `${((piece * 37) % 13) * 10 - 10}%`,
                        '--y': `${piece % 2 === 0 ? -90 + ((piece * 53) % 11) * 7 : 140 + ((piece * 53) % 11) * 8}%`,
                        '--spin': `${(piece % 2 === 0 ? 1 : -1) * (120 + piece * 20)}deg`,
                        '--at': `${plan.stampAt + 120}ms`,
                      })}
                      data-hue={piece % HUES}
                    />
                  )
                })}
              </span>
            ) : null}
          </p>
          <ul className={styles.spread}>
            {counts.map((count, column) => (
              <li
                key={count.label}
                className={styles.column}
                data-extreme={extreme(count.label)}
                data-top={count.count === maxCount ? '' : undefined}
              >
                {result.outcome === 'consensus' ? (
                  <span
                    className={styles.pile}
                    data-grow={animate ? '' : undefined}
                    style={vars({ '--at': `${plan.spreadAt}ms` })}
                    aria-hidden="true"
                  >
                    <i />
                    <i />
                    <i>{count.label}</i>
                  </span>
                ) : (
                  <span
                    className={styles.bar}
                    data-grow={animate ? '' : undefined}
                    style={vars({
                      '--share': count.count / maxCount,
                      '--at': `${plan.spreadAt + column * plan.spreadStep}ms`,
                    })}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.tally}>{messages.tally(count)}</span>
              </li>
            ))}
          </ul>
          <div className={styles.settle}>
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
          </div>
        </div>
      ) : null}

      <div className={styles.dock}>
        <div className={styles.actions}>
          {!revealed && seconds !== null ? (
            <button type="button" onClick={() => onIntent({ type: 'cancel' })}>
              {messages.cancel}
            </button>
          ) : null}
          {!revealed && voted > 0 ? (
            <button type="button" data-primary="" onClick={() => onIntent({ type: 'reveal' })}>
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
          {revealed ? (
            <button type="button" data-primary="" onClick={() => onIntent({ type: 'next' })}>
              {messages.next}
            </button>
          ) : null}
        </div>

        {!revealed && me?.role === 'player' ? (
          <div className={styles.hand} role="group" aria-label={messages.hand}>
            {hand.map((card, position) => {
              const selected = mine?.label === card.label
              return (
                <button
                  key={card.label}
                  type="button"
                  className={styles.choice}
                  style={vars({ '--tilt': `${((position % 3) - 1) * 2}deg` })}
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
      </div>
    </section>
  )
}
