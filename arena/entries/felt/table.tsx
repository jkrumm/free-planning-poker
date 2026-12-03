/**
 * The felt table: an oval card table seen from above. Each seat has a plate on the rail and a spot on the felt; a vote
 * is a card dealt face down onto that spot, the reveal turns the cards over around the table and gathers a copy of
 * each into piles at the centre, one pile per value, so the piles are the spread. On consensus the piles are one
 * stack. The person's hand lies fanned at the near edge.
 */
import type { CSSProperties, ReactNode } from 'react'
import { distribution } from '@fpp/room-core/view'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type SeatIndex,
  type VoteView,
} from '@fpp/room-core/types'
import type { Outcome, SeatStatus, TableEffect, TableProps } from '@fpp/table/contract'
import { layoutOf, type RingLayout } from './layout.ts'
import { MOTION } from './motion.ts'
import styles from './felt.module.css'

type Vars = CSSProperties & Record<`--${string}`, string | number>

const px = (value: number) => `${Math.round(value * 10) / 10}px`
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

/** A small, fixed tilt per seat, so a stack looks dropped by hand and the same on every run. */
const tilt = (seat: number) => ((seat * 7919) % 11) - 5

/** The face of a card: its index in two corners and its value in the middle, like a playing card. */
function Face({ label, corners }: { readonly label: string; readonly corners: boolean }) {
  return (
    <span className={styles.face}>
      {corners ? <span className={styles.index} data-index={label} aria-hidden="true" /> : null}
      <span className={styles.value}>{label}</span>
      {corners ? (
        <span className={cx(styles.index, styles.indexEnd)} data-index={label} aria-hidden="true" />
      ) : null}
    </span>
  )
}

function Effects({
  list,
  animate,
}: {
  readonly list: readonly TableEffect[]
  readonly animate: boolean
}) {
  if (list.length === 0) return null
  return (
    <span className={styles.effects} aria-hidden="true">
      {list.slice(-4).map((effect) => (
        <span
          key={effect.id}
          className={animate ? styles.pop : undefined}
          style={animate ? MOTION.pop() : undefined}
        >
          {effect.emoji}
        </span>
      ))}
    </span>
  )
}

type Pile = {
  readonly label: string
  readonly count: number
  readonly card: Card | undefined
  /** The seats that played this card, in table order. */
  readonly seats: readonly SeatIndex[]
}

export function FeltTable({
  view,
  now,
  size,
  preferences,
  messages,
  onIntent,
  center,
  effects,
}: TableProps) {
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  if (round === undefined) return null

  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const me = view.seats.find((seat) => seat.index === view.self)
  const votes = new Map(round.votes.map((vote) => [vote.seat, vote]))
  const mine = votes.get(view.self)?.card ?? null
  const revealed = round.state === 'revealed'
  const animate = !preferences.reducedMotion
  const players = view.seats.filter((seat) => seat.role === 'player')
  const spectators = view.seats.length - players.length
  // The ring starts at the viewer and runs clockwise: the order cards are dealt and turned in.
  const anchor = Math.max(
    0,
    players.findIndex((seat) => seat.index === view.self),
  )
  const ring = [...players.slice(anchor), ...players.slice(0, anchor)]
  const orderOf = new Map(ring.map((seat, order) => [seat.index, order]))
  // Spectators stand in a column by the table, in the order the view lists them.
  const watching = new Map(
    view.seats.filter((seat) => seat.role !== 'player').map((seat, nth) => [seat.index, nth]),
  )
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const decided = topic?.final?.round === round.id ? topic.final : null
  const result = revealed ? outcomeOf(round) : null

  const live = new Set(view.seats.map((seat) => seat.index))
  const thrown = preferences.calm ? [] : effects
  const atSeat = new Map<number, TableEffect[]>()
  for (const effect of thrown) {
    if (effect.to === null || !live.has(effect.to)) continue
    atSeat.set(effect.to, [...(atSeat.get(effect.to) ?? []), effect])
  }
  const atTable = thrown.filter((effect) => effect.to === null)

  // The spread: one pile per card played, in deck order, each with the seats that played it.
  const piles: Pile[] = revealed
    ? distribution(round.deck, round.votes).map((count) => ({
        label: count.label,
        count: count.count,
        card: hand.find((card) => card.label === count.label),
        seats: round.votes
          .filter((vote) => vote.card?.label === count.label)
          .map((vote) => vote.seat)
          .toSorted((a, b) => (orderOf.get(a) ?? a) - (orderOf.get(b) ?? b)),
      }))
    : []
  const stack = result?.outcome === 'consensus' && piles.length === 1
  const tallest = piles.reduce((most, pile) => Math.max(most, pile.count), 0)
  const handShown = me?.role === 'player'
  const layout = layoutOf({
    size,
    players: ring.length,
    seats: view.seats.length,
    handCount: hand.length,
    handShown,
    revealed,
    spread: { columns: piles.length, tallest, stack },
  })
  const pm = layout.piles

  // Geometry reaches the stylesheet as custom properties: every length the CSS uses is one of these or a token.
  const rootVars: Vars = {
    '--pad': px(layout.pad),
    '--gap': px(layout.gap),
    '--header-h': px(layout.headerH),
    '--bar-h': px(layout.barH),
    '--dock-h': px(layout.dockH),
    '--card-w': px(layout.card.w),
    '--card-h': px(layout.card.h),
    '--spot-shift-x': px(-layout.card.w / 2),
    '--spot-shift-y': px(-layout.card.h / 2),
    '--plate-w': px(layout.plate.w),
    '--plate-h': px(layout.plate.h),
    '--effect-top': px(-layout.plate.h / 2 - 16 * layout.scale),
    '--hand-w': px(layout.hand.w),
    '--hand-h': px(layout.hand.h),
    '--hand-overlap': px(layout.hand.step - layout.hand.w),
    '--hand-tuck': px(-layout.hand.tuck),
    '--hand-block': px(layout.hand.block),
    '--mini-w': px(pm.w),
    '--mini-h': px(pm.h),
    '--glow-reach': px(-pm.w * 0.45),
    '--col-w': px(pm.colW),
    '--pile-h': px(pm.pileH),
    '--line-h': px(pm.lineH),
    '--label-h': px(pm.labelH),
    '--gap-y': px(pm.gapY),
    ...(layout.kind === 'ring'
      ? {
          '--stage-w': px(layout.stage.w),
          '--stage-h': px(layout.stage.h),
          '--rail': px(layout.rail),
          '--pot-line': px(
            layout.rail / 2 + layout.plate.h / 2 + layout.card.h + 10 * layout.scale,
          ),
        }
      : {
          '--edge': px(layout.edge),
          '--pot-h': px(layout.potH),
          '--cols': layout.cols,
          '--tile-h': px(layout.tileH),
        }),
  }

  /** Where a pile's card sits, in the ring's coordinates, so a card can travel there from its seat. */
  const pileTarget = (ringLayout: RingLayout, column: number, row: number) => {
    const top = ringLayout.pot.y + (ringLayout.pot.h - pm.total) / 2 + pm.lineH + pm.gapY
    const x = ringLayout.pot.x + ringLayout.pot.w / 2 + (column - (piles.length - 1) / 2) * pm.colW
    const y = top + pm.pileH - pm.h / 2 - row * pm.step
    return { x, y }
  }

  const seatCard = (seat: Seat, vote: VoteView | undefined, order: number) => {
    if (seat.role !== 'player') return null
    if (vote === undefined) {
      return seat.presence === 'active' ? (
        <span className={styles.empty} aria-hidden="true" />
      ) : null
    }
    if (vote.card === null || (!revealed && seat.index !== view.self)) {
      return (
        <span
          className={cx(styles.card, animate && styles.dealt)}
          style={animate ? MOTION.deal() : undefined}
          role="img"
          aria-label={messages.cardBack}
        >
          <span className={styles.back} />
        </span>
      )
    }
    if (!revealed) {
      // The viewer's own card lies face down too, its corner lifted so they can see what they played.
      return (
        <span
          className={cx(styles.card, animate && styles.dealt)}
          style={animate ? MOTION.deal() : undefined}
          role="img"
          aria-label={messages.card(vote.card)}
        >
          <span className={styles.back} />
          <span className={styles.peekLabel} aria-hidden="true">
            {vote.card.label}
          </span>
        </span>
      )
    }
    return (
      <span
        className={cx(styles.card, styles.up, animate && styles.turn)}
        style={animate ? MOTION.turn(order, ring.length) : undefined}
        data-card={vote.card.label}
        data-card-of={seat.index}
        role="img"
        aria-label={messages.card(vote.card)}
      >
        <Face label={vote.card.label} corners />
        <span className={styles.back} />
      </span>
    )
  }

  const seatList = (
    <ul className={styles.seats}>
      {view.seats.map((seat) => {
        const vote = votes.get(seat.index)
        const status = statusOf(seat, vote, round)
        const order = orderOf.get(seat.index) ?? 0
        const self = seat.index === view.self
        let place: Vars | undefined
        let spotVars: Vars | undefined
        if (layout.kind === 'ring') {
          if (seat.role === 'player') {
            const spot = layout.spots[order]!
            place = { insetInlineStart: px(spot.x), insetBlockStart: px(spot.y) }
            spotVars = { '--dx': px(spot.cardX - spot.x), '--dy': px(spot.cardY - spot.y) }
          } else {
            const nth = watching.get(seat.index) ?? 0
            place = {
              insetInlineEnd: px(-layout.margin.inline),
              insetBlockStart: px(-layout.margin.block + nth * Math.round(layout.plate.h * 0.92)),
            }
          }
        }
        return (
          <li
            key={seat.index}
            className={cx(styles.seat, self && styles.self)}
            style={place}
            data-seat={seat.index}
            data-status={status}
            aria-label={messages.seat({ name: seat.name, self, status })}
          >
            <span className={styles.plate} aria-hidden="true">
              <span className={styles.name}>{seat.name}</span>
              {status === 'away' || status === 'reconnecting' || status === 'gone' ? (
                <span className={styles.status}>{messages.status(status)}</span>
              ) : null}
            </span>
            {seat.role === 'player' ? (
              <span className={styles.spot} style={spotVars}>
                {seatCard(seat, vote, order)}
              </span>
            ) : null}
            <Effects list={atSeat.get(seat.index) ?? []} animate={animate} />
          </li>
        )
      })}
    </ul>
  )

  const spread = (
    <div className={cx(styles.piles, stack && styles.stack)}>
      {piles.map((pile, column) => {
        const cards = pile.seats.map((seat, row) => {
          const order = orderOf.get(seat) ?? row
          let travel: Vars = {
            '--fx': '0px',
            '--fy': px(16 * layout.scale),
            '--fs': 1,
            '--fr': '0deg',
          }
          if (layout.kind === 'ring') {
            const from = layout.spots[order]
            const to = pileTarget(layout, column, row)
            if (from !== undefined)
              travel = {
                '--fx': px(from.cardX - to.x),
                '--fy': px(from.cardY - to.y),
                '--fs': (layout.card.w / pm.w).toFixed(3),
                '--fr': `${tilt(seat) * 2}deg`,
              }
          }
          const rest: Vars = {
            '--row': row,
            '--rest': stack ? `${tilt(seat)}deg` : `${tilt(seat) * 0.3}deg`,
            insetBlockEnd: px(row * pm.step),
          }
          return (
            <span
              key={seat}
              className={cx(styles.mini, animate && styles.gather)}
              style={animate ? { ...rest, ...travel, ...MOTION.gather(order, ring.length) } : rest}
            >
              <Face label={pile.label} corners={false} />
            </span>
          )
        })
        const body = (
          <>
            <span className={styles.pile} aria-hidden="true">
              {stack ? (
                <span
                  className={cx(styles.glow, animate && styles.fadeIn)}
                  style={animate ? MOTION.glow() : undefined}
                />
              ) : null}
              {cards}
            </span>
            <span
              className={cx(styles.tally, animate && styles.fadeIn)}
              style={animate ? MOTION.outcome() : undefined}
            >
              <span className={styles.tallyLabel} aria-hidden="true">
                {pile.label}
              </span>
              <span className={styles.tallyCount}>
                {messages.tally({ label: pile.label, count: pile.count })}
              </span>
            </span>
          </>
        )
        const card = pile.card
        return card !== undefined && card.value !== null ? (
          <button
            key={pile.label}
            type="button"
            className={styles.column}
            data-decided={decided?.label === pile.label ? '' : undefined}
            onClick={() => onIntent({ type: 'settle', card })}
          >
            <span className={styles.hidden}>{messages.settle(card)}</span>
            {body}
          </button>
        ) : (
          <div
            key={pile.label}
            className={styles.column}
            role="img"
            aria-label={messages.tally({
              label: card === undefined ? pile.label : messages.card(card),
              count: pile.count,
            })}
          >
            {body}
          </div>
        )
      })}
    </div>
  )

  let potBody: ReactNode
  if (revealed) {
    potBody = (
      <>
        <p
          className={cx(styles.outcome, animate && styles.fadeIn)}
          style={animate ? MOTION.outcome() : undefined}
          aria-live="polite"
        >
          {result === null ? null : <span>{messages.outcome(result)}</span>}
          {decided === null ? null : (
            <span className={styles.decided}>{messages.decided(decided.label)}</span>
          )}
        </p>
        {spread}
      </>
    )
  } else if (seconds !== null) {
    potBody = (
      <>
        <p className={styles.countdown} aria-live="polite">
          {messages.countdown(seconds)}
        </p>
        <button type="button" className={styles.quiet} onClick={() => onIntent({ type: 'cancel' })}>
          {messages.cancel}
        </button>
      </>
    )
  } else {
    potBody = (
      <>
        <p className={styles.progress} aria-live="polite">
          {messages.progress({ voted: round.votes.length, players: players.length })}
        </p>
        {round.votes.length > 0 ? (
          <button
            type="button"
            className={styles.dealer}
            onClick={() => onIntent({ type: 'reveal' })}
          >
            {messages.reveal}
          </button>
        ) : null}
      </>
    )
  }

  const potStyle: Vars | undefined =
    layout.kind === 'ring'
      ? {
          insetInlineStart: px(layout.pot.x),
          insetBlockStart: px(layout.pot.y),
          inlineSize: px(layout.pot.w),
          blockSize: px(layout.pot.h),
        }
      : undefined

  const pot = (
    <div className={cx(styles.pot, revealed && styles.potRevealed)} style={potStyle}>
      {center === undefined ? null : <div className={styles.center}>{center}</div>}
      {potBody}
      <Effects list={atTable} animate={animate} />
    </div>
  )

  const rows: Card[][] = []
  for (let start = 0; start < hand.length; start += layout.hand.perRow)
    rows.push(hand.slice(start, start + layout.hand.perRow))

  const handView =
    !revealed && handShown ? (
      <div className={styles.hand} role="group" aria-label={messages.hand}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.handRow}>
            {row.map((card, i) => {
              const selected = mine?.label === card.label
              const offset = i - (row.length - 1) / 2
              const fan: Vars = {
                '--tilt': `${(offset * Math.min(1.4, 16 / row.length)).toFixed(2)}deg`,
                '--arc': px(offset * offset * 0.22 * layout.scale),
              }
              return (
                <button
                  key={card.label}
                  type="button"
                  className={styles.choice}
                  style={fan}
                  aria-pressed={selected}
                  aria-label={messages.voteFor({ card, selected })}
                  onClick={() => onIntent({ type: 'vote', card })}
                >
                  <Face label={card.label} corners />
                </button>
              )
            })}
          </div>
        ))}
      </div>
    ) : null

  const reactions = preferences.calm ? null : (
    <div className={styles.reactions}>
      {messages.reactions.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className={styles.reaction}
          aria-label={messages.react({ emoji, name: null })}
          onClick={() => onIntent({ type: 'react', emoji, to: null })}
        >
          {emoji}
        </button>
      ))}
    </div>
  )

  const actions = (
    <div className={styles.actions}>
      {!revealed && mine !== null ? (
        <button type="button" className={styles.quiet} onClick={() => onIntent({ type: 'clear' })}>
          {messages.clear}
        </button>
      ) : null}
      {revealed && decided === null ? (
        <button type="button" className={styles.quiet} onClick={() => onIntent({ type: 'revote' })}>
          {messages.revote}
        </button>
      ) : null}
      {revealed ? (
        <button type="button" className={styles.primary} onClick={() => onIntent({ type: 'next' })}>
          {messages.next}
        </button>
      ) : null}
    </div>
  )

  return (
    <section
      className={cx(
        styles.table,
        layout.kind === 'ring' ? styles.ring : styles.grid,
        layout.kind === 'grid' && layout.compact && styles.compact,
        layout.kind === 'grid' && (revealed || !handShown) && styles.bars,
      )}
      style={rootVars}
      aria-label={messages.table}
    >
      <header className={styles.head}>
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.meta}>
          <span>{messages.round(round.no)}</span>
          {spectators > 0 ? <span>{messages.spectators(spectators)}</span> : null}
        </p>
      </header>

      <div className={styles.area}>
        {layout.kind === 'ring' ? (
          <div className={styles.stage}>
            <div className={styles.felt} aria-hidden="true" />
            {pot}
            {seatList}
          </div>
        ) : (
          <div className={styles.felt}>
            {pot}
            {seatList}
          </div>
        )}
      </div>

      <div className={styles.dock}>
        {reactions}
        {handView}
        {actions}
      </div>
    </section>
  )
}
