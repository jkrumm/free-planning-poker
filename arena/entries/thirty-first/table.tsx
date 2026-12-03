/**
 * The thirty-first table: a header with the topic and the round's state, the spectators' rail, the felt with one card
 * per player, and the dock with the hand and the actions. Every seat is a card: an empty slot while its player
 * thinks, face down once they voted, face up after the reveal, when the cards are dealt into one pile per value so the
 * piles themselves are the histogram and each pile's label settles on its value. Positions come from layout.ts; this
 * file only turns them into elements. Everything it shows comes from the view and the messages.
 */
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { distribution } from '@fpp/room-core/view'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type VoteView,
} from '@fpp/room-core/types'
import type { Outcome, SeatStatus, TableEffect, TableProps } from '@fpp/table/contract'
import { board, seatSpot, spread, type Box, type Column } from './layout.ts'
import { MOTION, REVEAL_MS } from './motion.ts'
import styles from './table.module.css'

type Style = CSSProperties & Record<`--${string}`, string | number>

const px = (value: number) => `${value}px`

const place = (box: Box): Style => ({
  insetInlineStart: px(box.x),
  insetBlockStart: px(box.y),
  inlineSize: px(box.w),
  blockSize: px(box.h),
})

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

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

/** The name strip at a card's top: what stays visible of a card lying under another in a pile. */
function Strip({ name, label }: { name: string; label?: string }) {
  return (
    <span className={styles.strip}>
      <span className={styles.name}>{name}</span>
      {label === undefined ? null : <span className={styles.index}>{label}</span>}
    </span>
  )
}

/** Reactions in flight at one target, the newest three, each popping in once. */
function Bubbles({ effects, animate }: { effects: readonly TableEffect[]; animate: boolean }) {
  return effects.slice(-3).map((effect, order, shown) => (
    <span
      key={effect.id}
      className={cx(styles.bubble, animate && styles.pop)}
      style={{ '--i': shown.length - 1 - order } as Style}
      aria-hidden="true"
    >
      {effect.emoji}
    </span>
  ))
}

export function ThirtyFirstTable({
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
  const spectators = view.seats.filter((seat) => seat.role === 'spectator')
  const order = new Map<number, number>(players.map((seat, position) => [seat.index, position]))
  const votes = new Map<number, VoteView>(round.votes.map((vote) => [vote.seat, vote]))
  const voted = round.votes.length
  const animate = !preferences.reducedMotion
  const thrown = preferences.calm ? [] : effects
  const fresh =
    animate && revealed && round.revealedAt !== null && now - round.revealedAt < REVEAL_MS
  const result = revealed ? outcomeOf(round) : null
  const counts = revealed ? distribution(round.deck, round.votes) : []
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const number = new Intl.NumberFormat(messages.locale)

  const b = board(size.width, size.height, players.length, spectators.length, hand.length)
  const rank = (seat: number) => order.get(seat) ?? 0
  const columns: Column[] = counts.map((count) => ({
    key: count.label,
    seats: round.votes
      .filter((vote) => vote.card?.label === count.label && order.has(vote.seat))
      .map((vote) => vote.seat)
      .toSorted((a, c) => rank(a) - rank(c)),
  }))
  const bench = players.filter((seat) => !votes.has(seat.index)).map((seat) => seat.index)
  if (revealed && bench.length > 0) columns.push({ key: '-', seats: bench })
  const dealt = revealed ? spread(b, columns, counts.length === 1) : null

  const root: Style = {
    ...MOTION.vars,
    '--strip': px(b.card.strip),
    '--vs': b.card.valueScale,
  }

  const playerSeat = (seat: Seat): ReactNode => {
    const vote = votes.get(seat.index)
    const status = statusOf(seat, vote, round)
    const home = seatSpot(b, rank(seat.index), players.length)
    const dealtTo = dealt?.spots.get(seat.index)
    const spot = dealtTo ?? home
    const dealing = fresh && dealtTo !== undefined
    const style: Style = {
      '--x': px(spot.x),
      '--y': px(spot.y),
      '--s': spot.s,
      inlineSize: px(b.card.w),
      blockSize: px(b.card.h),
    }
    if (dealing) {
      style['--fx'] = px(home.x)
      style['--fy'] = px(home.y)
      style.animationDelay = MOTION.dealDelay(
        dealtTo.column,
        columns.length,
        dealtTo.depth,
        dealt?.deepest ?? 1,
      )
    }
    const card = vote?.card ?? null
    const up = revealed && card !== null
    const chosen =
      decided !== null && card !== null && card.label === decided.label ? true : undefined
    return (
      <li
        key={seat.index}
        className={cx(styles.seat, dealing && styles.dealing)}
        style={style}
        data-seat={seat.index}
        data-status={status}
        data-self={seat.index === view.self ? true : undefined}
        data-chosen={chosen}
        aria-label={messages.seat({ name: seat.name, self: seat.index === view.self, status })}
      >
        {vote === undefined ? (
          <span className={styles.slot} aria-hidden="true">
            <Strip name={seat.name} />
            {status === 'waiting' || revealed ? null : (
              <span className={styles.note}>
                <span className={styles.chip}>{messages.status(status)}</span>
              </span>
            )}
          </span>
        ) : (
          <span
            className={cx(styles.card, fresh && up && styles.flipping)}
            data-up={up}
            style={
              fresh && up
                ? { animationDelay: MOTION.flipDelay(home.row, home.col, b.rows, b.cols) }
                : undefined
            }
          >
            <span className={styles.back} aria-hidden="true">
              <Strip name={seat.name} />
            </span>
            {up ? (
              <span
                className={styles.face}
                data-card={card.label}
                data-card-of={seat.index}
                role="img"
                aria-label={messages.card(card)}
              >
                <Strip name={seat.name} label={card.label} />
                <span className={styles.value}>
                  <span>{card.label}</span>
                </span>
              </span>
            ) : null}
          </span>
        )}
        <Bubbles effects={thrown.filter((effect) => effect.to === seat.index)} animate={animate} />
      </li>
    )
  }

  const rail = b.rail
  const railLabel = b.compact ? 84 : 112
  const pill =
    rail === null || spectators.length === 0
      ? 0
      : Math.min(
          160,
          Math.floor((rail.w - railLabel - 6 * (spectators.length - 1)) / spectators.length),
        )
  const spectatorSeat = (seat: Seat, position: number): ReactNode => {
    const style: Style = {
      '--x': px((rail?.x ?? 0) + railLabel + position * (pill + 6)),
      '--y': px((rail?.y ?? 0) + 3),
      '--s': 1,
      inlineSize: px(pill),
      blockSize: px((rail?.h ?? 0) - 6),
    }
    return (
      <li
        key={seat.index}
        className={cx(styles.seat, styles.pill)}
        style={style}
        data-seat={seat.index}
        data-status="spectator"
        aria-label={messages.seat({
          name: seat.name,
          self: seat.index === view.self,
          status: 'spectator',
        })}
      >
        <span className={styles.name} aria-hidden="true">
          {seat.name}
        </span>
        <Bubbles effects={thrown.filter((effect) => effect.to === seat.index)} animate={animate} />
      </li>
    )
  }
  const watching = new Map(spectators.map((seat, position) => [seat.index, position]))

  const state =
    revealed && result !== null
      ? messages.outcome(result)
      : seconds !== null
        ? messages.countdown(seconds)
        : messages.progress({ voted, players: players.length })

  const dock = revealed ? b.dockRevealed : b.dock
  const showHand = !revealed && me?.role === 'player'

  return (
    <section
      className={styles.table}
      style={root}
      data-type={b.card.type}
      data-compact={b.compact}
      data-revealed={revealed}
      aria-label={messages.table}
    >
      <header className={styles.head} style={place(b.header)}>
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.state} aria-live="polite">
          <span>{messages.round(round.no)}</span>
          <span className={revealed ? styles.outcome : undefined}>{state}</span>
          {decided === null ? null : (
            <span className={styles.outcome}>{messages.decided(decided.label)}</span>
          )}
        </p>
      </header>

      {rail === null ? null : (
        <p className={styles.rail} style={{ ...place(rail), inlineSize: px(railLabel - 8) }}>
          {messages.spectators(spectators.length)}
        </p>
      )}

      <div className={styles.felt} style={place(b.felt)} aria-hidden="true" />

      <ul className={styles.seats}>
        {view.seats.map((seat) =>
          seat.role === 'spectator'
            ? spectatorSeat(seat, watching.get(seat.index) ?? 0)
            : playerSeat(seat),
        )}
      </ul>

      {dealt === null
        ? null
        : columns.map((column, index) => {
            const box = dealt.labels[index]
            if (box === undefined || column.key === '-') return null
            const count = counts.find((candidate) => candidate.label === column.key)
            const card = round.deck.cards.find((candidate) => candidate.label === column.key)
            if (count === undefined) return null
            const delay = fresh
              ? MOTION.labelDelay(index, columns.length, column.seats.length - 1, dealt.deepest)
              : undefined
            const head: Style = { ...place(box.head), animationDelay: delay }
            const foot: Style = { ...place(box.foot), animationDelay: delay }
            const className = cx(
              styles.label,
              fresh && styles.rise,
              decided?.label === column.key && styles.decided,
            )
            return (
              <Fragment key={column.key}>
                {card === undefined || count.value === null ? (
                  <span className={cx(className, styles.quiet)} style={head}>
                    {count.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    className={className}
                    style={head}
                    aria-label={messages.settle(card)}
                    onClick={() => onIntent({ type: 'settle', card })}
                  >
                    {count.label}
                  </button>
                )}
                <span className={cx(styles.foot, fresh && styles.rise)} style={foot}>
                  {messages.tally({ label: count.label, count: count.count })}
                </span>
              </Fragment>
            )
          })}

      {seconds === null || revealed ? null : (
        <div
          className={styles.count}
          style={place({ x: b.felt.x, y: b.felt.y - 18, w: b.felt.w, h: 36 })}
          aria-hidden="true"
        >
          <span>{number.format(seconds)}</span>
        </div>
      )}

      {center === undefined ? null : (
        <div className={styles.center} style={place(b.inner)}>
          <div>{center}</div>
        </div>
      )}

      <div className={styles.tableFx} style={place(b.inner)}>
        <Bubbles effects={thrown.filter((effect) => effect.to === null)} animate={animate} />
      </div>

      <div className={styles.dock} style={{ ...place(dock), padding: px(b.pad) }}>
        {showHand ? (
          <div className={styles.hand} role="group" aria-label={messages.hand}>
            {hand.map((card) => {
              const selected = mine?.label === card.label
              return (
                <button
                  key={card.label}
                  type="button"
                  className={styles.handCard}
                  style={{ inlineSize: px(b.hand.w), blockSize: px(b.hand.h) }}
                  aria-pressed={selected}
                  aria-label={messages.voteFor({ card, selected })}
                  onClick={() => onIntent(selected ? { type: 'clear' } : { type: 'vote', card })}
                >
                  {card.label}
                </button>
              )
            })}
          </div>
        ) : null}
        <div className={styles.bar}>
          <div className={styles.actions}>
            {!revealed && seconds !== null ? (
              <button
                type="button"
                className={styles.action}
                onClick={() => onIntent({ type: 'cancel' })}
              >
                {messages.cancel}
              </button>
            ) : null}
            {!revealed && seconds === null && voted > 0 ? (
              <button
                type="button"
                className={cx(styles.action, styles.primary)}
                onClick={() => onIntent({ type: 'reveal' })}
              >
                {messages.reveal}
              </button>
            ) : null}
            {!revealed && mine !== null && !b.compact ? (
              <button
                type="button"
                className={styles.action}
                onClick={() => onIntent({ type: 'clear' })}
              >
                {messages.clear}
              </button>
            ) : null}
            {revealed && decided === null ? (
              <button
                type="button"
                className={styles.action}
                onClick={() => onIntent({ type: 'revote' })}
              >
                {messages.revote}
              </button>
            ) : null}
            {revealed ? (
              <button
                type="button"
                className={cx(styles.action, styles.primary)}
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
                  className={styles.react}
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
