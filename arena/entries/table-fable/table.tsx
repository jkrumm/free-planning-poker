/**
 * The card table. One oval of felt in a padded rail, seen from above: every player is a name plate on the rail with
 * a card spot on the felt in front of it; the people who only watch are named behind the rail. A vote lands a card
 * face down on its spot; the reveal turns the cards in one wave and writes the summary: per value the count, the
 * value and the names, low to high, in the middle of the felt on a wide box and under the table on a narrow one. A
 * consensus gathers the cards into one stack. The table, the plates and the card spots never move.
 *
 * Everything is placed by layout.ts and timed by motion.ts; this file only maps the view onto them.
 */
import type { ReactNode } from 'react'
import { distribution } from '@fpp/room-core/view'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type SeatIndex,
  type VoteView,
} from '@fpp/room-core/types'
import type { Outcome, SeatStatus, TableProps } from '@fpp/table/contract'
import { Back, Face, cardVars } from './card.tsx'
import { layoutOf, summaryOf, type Point, type TextStep } from './layout.ts'
import { useMarks, type Marks } from './memory.ts'
import { DELAY, motionVars, type Vars } from './motion.ts'
import styles from './table.module.css'

/** A name is measured in what a person sees as one letter. */
const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const px = (value: number) => String(Math.round(value * 10) / 10) + 'px'
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')
const at = (x: number, y: number): Vars => ({ '--x': px(x), '--y': px(y) })
/** A style of custom properties: the lengths and delays the stylesheet reads. */
const vars = (style: Vars): Vars => style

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

/** The median and the average of the cards that carry a number, formatted for the person's language. */
function figuresOf(round: RoundView, locale: string) {
  const values = round.votes
    .map((vote) => vote.card?.value ?? null)
    .filter((value) => value !== null)
    .toSorted((a, b) => a - b)
  if (values.length === 0) return null
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const middle = values.length / 2
  const median =
    values.length % 2 === 1
      ? values[Math.floor(middle)]!
      : (values[middle - 1]! + values[middle]!) / 2
  const average = values.reduce((sum, value) => sum + value, 0) / values.length
  return { median: format.format(median), average: format.format(average) }
}

type Group = {
  readonly label: string
  readonly count: number
  readonly card: Card | undefined
  /** The seats that played this card, in table order. */
  readonly seats: readonly SeatIndex[]
}

const TEXT: Record<TextStep, string | undefined> = {
  md: styles.textMd,
  sm: styles.textSm,
  xs: styles.textXs,
  micro: styles.textMicro,
}

/** The line height of each type size, in pixels: a name is centred in the line the summary gives it. */
const LINE: Record<TextStep, number> = { md: 20, sm: 20, xs: 16, micro: 16 }

/** The table's pieces, sides before corners: a side reaches a pixel under the corners it joins. */
const PIECES = [
  ['edgeX', 'eTop'],
  ['edgeX', 'eBottom'],
  ['edgeY', 'eStart'],
  ['edgeY', 'eEnd'],
  ['bend', 'cTopStart'],
  ['bend', 'cTopEnd'],
  ['bend', 'cBottomStart'],
  ['bend', 'cBottomEnd'],
] as const

/** The pieces of the celebration: where each flies, fixed, so two tables show the same burst. */
const BITS = Array.from({ length: 16 }, (_, nth) => ({
  turn: nth * 22.5 + (nth % 2) * 9,
  reach: 74 + ((nth * 37) % 5) * 13,
  kind: nth % 3,
}))

/**
 * The table's memory lives in this thin shell: what it watched change is derived from the previous view in state, so
 * a change renders the shell twice and the table itself once.
 */
export function PokerTable(props: TableProps) {
  const { view, preferences, effects } = props
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  const thrown = preferences.calm ? NO_EFFECTS : effects.slice(-8)
  const marks = useMarks({
    round: round?.id ?? '',
    revealed: round?.state === 'revealed',
    voted: round?.votes.map((vote) => vote.seat) ?? [],
    effects: thrown.map((effect) => effect.id),
  })
  if (round === undefined) return null
  return <Felt {...props} round={round} thrown={thrown} marks={marks} />
}

const NO_EFFECTS: TableProps['effects'] = []

function Felt({
  view,
  now,
  size,
  preferences,
  messages,
  onIntent,
  center,
  round,
  thrown,
  marks,
}: TableProps & {
  readonly round: RoundView
  readonly thrown: TableProps['effects']
  readonly marks: Marks
}) {
  const revealed = round.state === 'revealed'
  const play = !preferences.reducedMotion
  const turning = play && marks.turn === 'reveal'
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const decided = topic?.final?.round === round.id ? topic.final : null
  const me = view.seats.find((seat) => seat.index === view.self)
  const votes = new Map(round.votes.map((vote) => [vote.seat, vote]))
  const mine = votes.get(view.self)?.card ?? null
  const players = view.seats.filter((seat) => seat.role === 'player')
  const watchers = view.seats.filter((seat) => seat.role !== 'player')
  // The ring starts at the viewer and runs clockwise: the order cards are turned in.
  const anchor = Math.max(
    0,
    players.findIndex((seat) => seat.index === view.self),
  )
  const ring = [...players.slice(anchor), ...players.slice(0, anchor)]
  const orderOf = new Map(ring.map((seat, order) => [seat.index, order]))
  const standing = new Map(watchers.map((seat, nth) => [seat.index, nth]))
  const nameOf = new Map(view.seats.map((seat) => [seat.index, seat]))
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const handShown = !revealed && me?.role === 'player'
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const result = revealed ? outcomeOf(round) : null
  const figures = revealed ? figuresOf(round, messages.locale) : null
  const count = new Intl.NumberFormat(messages.locale)

  // The spread: one group per card played, low to high, each with the seats that played it.
  const groups: Group[] = revealed
    ? distribution(round.deck, round.votes).map((tally) => ({
        label: tally.label,
        count: tally.count,
        card: hand.find((card) => card.label === tally.label),
        seats: round.votes
          .filter((vote) => vote.card?.label === tally.label)
          .map((vote) => vote.seat)
          .toSorted((a, b) => (orderOf.get(a) ?? a) - (orderOf.get(b) ?? b)),
      }))
    : []
  const numbered = groups.filter((group) => group.card !== undefined && group.card.value !== null)
  const consensus = revealed && groups.length === 1 && numbered.length === 1

  const layout = layoutOf({
    size,
    players: ring.length,
    watchers: watchers.length,
    handCount: hand.length,
  })
  const wide = layout.mode === 'wide'
  const { table, rail, step, pot, box } = layout
  const middle = { x: table.x + table.w / 2, y: table.y + table.h / 2 }
  const radius = Math.min(table.w, table.h) / 2
  const ground = wide ? 22 : 14
  const lightW = (table.w - 2 * rail) * 0.92
  const lightH = (table.h - 2 * rail) * 0.92

  // What the middle of the felt holds once the cards are up, top to bottom, each with a height known here, so the
  // stack of a consensus has its place before a card leaves for it.
  const stackH = consensus ? step.cardH + 28 : 0
  const verdictH = !revealed
    ? 0
    : (wide ? (consensus ? 44 : 34) : 26) + (decided === null ? 0 : wide ? 30 : 24)
  const statsH = wide && figures !== null ? 26 : 0
  const sized =
    groups.length === 0
      ? null
      : summaryOf({
          mode: layout.mode,
          room: wide
            ? { w: pot.w, h: pot.h - stackH - verdictH - statsH - 16 }
            : { w: layout.summary.w, h: layout.summary.h },
          groups: groups.map((group) =>
            group.seats.map((seat) => [...letters.segment(nameOf.get(seat)?.name ?? '')].length),
          ),
        })
  // On a wide box a consensus keeps its one line of names only where the middle has the room.
  const sum = sized !== null && (sized.fits || !(wide && consensus)) ? sized : null
  const sumH = wide && sum !== null ? sum.height + 16 : 0
  const potTop = pot.y + (pot.h - (stackH + verdictH + sumH + statsH)) / 2
  const stack = { x: middle.x, y: potTop + stackH / 2 }
  const lastVoter = round.votes.reduce((last, vote) => Math.max(last, vote.seat), -1)

  const rootVars: Vars = {
    ...motionVars(!play),
    '--bw': px(box.w),
    '--bh': px(box.h),
    '--zoom': layout.zoom,
    '--S': px(ground),
    '--rail': px(rail),
    '--fall': px(wide ? 96 : 56),
    '--cw': px(step.cardW),
    '--ch': px(step.cardH),
    '--ph': px(step.plateH),
    '--pp': px(step.plateH >= 20 ? 8 : step.plateH >= 17 ? 6 : step.plateH >= 16 ? 4 : 3),
  }

  /** Where a person is, for what is thrown at them or by them. */
  const spotOf = (seat: SeatIndex): Point | null => {
    const order = orderOf.get(seat)
    if (order !== undefined) return layout.seats[order] ?? null
    const nth = standing.get(seat)
    if (nth === undefined) return null
    const { at: corner, pitch, shown } = layout.watchers
    return { x: corner.x - 24, y: corner.y + 9 + Math.min(nth, Math.max(0, shown - 1)) * pitch }
  }

  const seatCard = (seat: Seat, vote: VoteView | undefined, order: number): ReactNode => {
    const spot = layout.seats[order]
    if (spot === undefined) return null
    const rest = at(spot.card.x - spot.x, spot.card.y - spot.y)
    if (vote === undefined) {
      return !revealed && seat.presence === 'active' ? (
        <span className={cx(styles.atMid, styles.slot)} style={rest} aria-hidden="true" />
      ) : null
    }
    const self = seat.index === view.self
    const shown = revealed ? vote.card : null
    if (shown === null) {
      // Face down. A card that landed while the table watched travels from the hand (the viewer's own) or from its
      // plate; the viewer's card is also the way to take the vote back.
      const landed = play && marks.dealt.has(seat.index)
      const nth = self && mine !== null ? hand.findIndex((card) => card.label === mine.label) : -1
      const from = layout.hand.cards[nth]
      const travel: Vars = !landed
        ? {}
        : from === undefined
          ? { '--fx': '0px', '--fy': '0px', '--fs': 0.4, '--fo': 0 }
          : {
              '--fx': px(from.x - spot.x),
              '--fy': px(from.y - spot.y),
              '--fs': (layout.hand.w / step.cardW).toFixed(3),
              '--fo': 1,
            }
      const style: Vars = { ...rest, ...travel, ...cardVars(step.cardW, null), '--tilt': '0deg' }
      const body = (
        <>
          <span className={styles.cardShadow} />
          <span className={styles.lift}>
            <span className={styles.flipper}>
              <Back key="back" />
            </span>
          </span>
        </>
      )
      const className = cx(styles.atMid, styles.card, landed && styles.dealt)
      return self ? (
        <button
          type="button"
          className={cx(className, styles.mine)}
          style={style}
          aria-label={messages.clear}
          onClick={() => onIntent({ type: 'clear' })}
        >
          {body}
        </button>
      ) : (
        <span className={className} style={style} role="img" aria-label={messages.cardBack}>
          {body}
        </span>
      )
    }
    // Face up. On a consensus the card leaves its spot for the one stack in the middle.
    const nth = round.votes.findIndex((candidate) => candidate.seat === seat.index)
    const top = seat.index === lastVoter
    const home: Vars = consensus
      ? {
          ...at(stack.x - spot.x + (top ? 0 : ((nth * 37) % 7) - 3), stack.y - spot.y - nth * 0.8),
          '--tilt': String(top ? 0 : (((nth * 53) % 9) - 4) * 2) + 'deg',
          '--gd': turning ? DELAY.gather(order, ring.length) : DELAY.none,
        }
      : { ...rest, '--tilt': '0deg', '--gd': DELAY.none }
    return (
      <span
        className={cx(styles.atMid, styles.card, styles.up, turning && styles.turning)}
        style={vars({
          ...home,
          ...cardVars(step.cardW, shown.label),
          '--d': turning ? DELAY.turn(order, ring.length) : DELAY.none,
        })}
        role="img"
        aria-label={messages.card(shown)}
        data-card={shown.label}
        data-card-of={seat.index}
      >
        <span className={styles.cardShadow} />
        <span className={styles.lift}>
          <span className={styles.flipper}>
            <Face key="face" label={shown.label} />
            {turning ? <Back key="back" /> : null}
          </span>
        </span>
      </span>
    )
  }

  const seats = (
    <ul className={styles.seats}>
      {view.seats.map((seat) => {
        const vote = votes.get(seat.index)
        const status = statusOf(seat, vote, round)
        const self = seat.index === view.self
        const label = messages.seat({ name: seat.name, self, status })
        const order = orderOf.get(seat.index)
        const spot = order === undefined ? undefined : layout.seats[order]
        if (order === undefined || spot === undefined) {
          // Someone who watches: named in the far corner while there is room, counted in the header otherwise.
          const nth = standing.get(seat.index) ?? 0
          const visible = nth < layout.watchers.shown
          return (
            <li
              key={seat.index}
              className={cx(visible ? styles.atEnd : styles.unseen, styles.watcher)}
              style={
                visible
                  ? at(layout.watchers.at.x, layout.watchers.at.y + nth * layout.watchers.pitch)
                  : undefined
              }
              data-seat={seat.index}
              data-status={status}
              aria-label={label}
            >
              {visible ? (
                <span className={styles.name} aria-hidden="true">
                  {seat.name}
                </span>
              ) : null}
            </li>
          )
        }
        const plate = spot.plate
        const absent = status === 'away' || status === 'reconnecting' || status === 'gone'
        return (
          <li
            key={seat.index}
            className={cx(styles.at, styles.seat, self && styles.self)}
            style={at(spot.x, spot.y)}
            data-seat={seat.index}
            data-status={status}
            aria-label={label}
          >
            <span
              className={cx(styles.plate, TEXT[step.text])}
              style={vars({
                ...at(plate.x - spot.x, plate.y - spot.y),
                '--a': plate.a.toFixed(3),
                '--pw': px(plate.w),
              })}
              aria-hidden="true"
            >
              <span className={styles.name}>{seat.name}</span>
              {absent && plate.w >= 124 && [...letters.segment(seat.name)].length <= 10 ? (
                <span className={styles.word}>{messages.status(status)}</span>
              ) : null}
            </span>
            {seatCard(seat, vote, order)}
          </li>
        )
      })}
    </ul>
  )

  // The summary: per value the count, the value and the names, low to high. The value is the way to settle on it.
  const settleable = decided === null
  const summary =
    sum === null ? null : (
      <ul
        className={cx(styles.summary, !wide && styles.at, TEXT[sum.text])}
        style={vars({
          ...(wide ? {} : at(layout.summary.x, layout.summary.y)),
          '--w': px(wide ? pot.w : layout.summary.w),
          '--h': px(wide ? sumH : layout.summary.h),
          '--rw': px(sum.width),
          '--line': px(sum.line),
          '--wp': px((sum.line - LINE[sum.text]) / 2),
          '--chip': px(sum.chip),
          '--cv': px(Math.round(sum.chip * 0.58)),
          '--gap': px(sum.gap),
          '--cols': sum.cols,
          '--colW': px(sum.colW),
        })}
      >
        {groups.map((group, nth) => {
          const card = group.card
          const lead = group.seats[0]
          const first = lead === undefined ? 0 : (orderOf.get(lead) ?? 0)
          const said = card === undefined ? group.label : messages.card(card)
          const isDecided = decided !== null && decided.label === group.label
          return (
            <li
              key={group.label}
              className={cx(styles.row, turning && styles.riseIn)}
              style={vars({ '--d': turning ? DELAY.line(first, ring.length) : DELAY.none })}
              aria-label={messages.tally({ label: said, count: group.count })}
              data-decided={isDecided ? '' : undefined}
              data-plain={card === undefined || card.value === null ? '' : undefined}
            >
              <span className={styles.count} aria-hidden="true">
                {count.format(group.count)} ×
              </span>
              {settleable && card !== undefined && card.value !== null ? (
                <button
                  type="button"
                  className={cx(styles.chip, styles.label)}
                  data-label={group.label}
                  aria-label={messages.settle(card)}
                  title={messages.settle(card)}
                  onClick={() => onIntent({ type: 'settle', card })}
                />
              ) : (
                <span
                  className={cx(styles.chip, styles.label)}
                  data-label={group.label}
                  aria-hidden="true"
                />
              )}
              <ul className={styles.names} aria-hidden="true">
                {group.seats.map((seatIndex, place) => {
                  const seat = nameOf.get(seatIndex)
                  return seat === undefined ? null : (
                    <li
                      key={seatIndex}
                      className={cx(styles.who, sum.spans[nth]?.[place] === 2 && styles.long)}
                    >
                      {seat.name}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
    )

  // The middle of the felt: what the round waits for, the countdown, or how it came out.
  let potBody: ReactNode
  if (revealed) {
    potBody = (
      <>
        {consensus ? (
          <span className={styles.stackRoom} aria-hidden="true">
            <span
              className={cx(styles.glow, turning && styles.fadeIn)}
              style={vars({ '--d': turning ? DELAY.glow : DELAY.none })}
            />
            {turning && !preferences.calm ? (
              <span className={styles.rays} style={vars({ '--d': DELAY.burst })} />
            ) : null}
          </span>
        ) : null}
        <p
          className={cx(styles.verdict, turning && styles.fadeIn)}
          style={vars({ '--lines': px(verdictH), '--d': turning ? DELAY.outcome : DELAY.none })}
          aria-live="polite"
        >
          {result === null ? null : (
            <span className={styles.outcome}>{messages.outcome(result)}</span>
          )}
          {decided === null ? null : (
            <span className={styles.decided}>{messages.decided(decided.label)}</span>
          )}
        </p>
        {wide ? summary : null}
        {statsH === 0 || figures === null ? null : (
          <p
            className={cx(styles.stats, turning && styles.fadeIn)}
            style={vars({ '--d': turning ? DELAY.outcome : DELAY.none })}
          >
            <span>{messages.median(figures.median)}</span>
            <span>{messages.average(figures.average)}</span>
          </p>
        )}
      </>
    )
  } else {
    potBody = (
      <>
        {seconds === null ? (
          <p className={styles.progress} aria-live="polite">
            {messages.progress({ voted: round.votes.length, players: players.length })}
          </p>
        ) : (
          <p className={styles.countdown} aria-live="polite">
            <span className={styles.seconds} aria-hidden="true">
              {count.format(seconds)}
            </span>
            <span>{messages.countdown(seconds)}</span>
          </p>
        )}
        <span className={styles.potActions}>
          {seconds === null ? null : (
            <button
              type="button"
              className={styles.ghost}
              onClick={() => onIntent({ type: 'cancel' })}
            >
              {messages.cancel}
            </button>
          )}
          {round.votes.length > 0 ? (
            <button
              type="button"
              className={styles.reveal}
              onClick={() => onIntent({ type: 'reveal' })}
            >
              {messages.reveal}
            </button>
          ) : null}
        </span>
      </>
    )
  }

  const actions = revealed ? (
    <div
      className={cx(
        wide ? styles.atMid : styles.at,
        styles.actions,
        !wide && styles.actionsFill,
        turning && styles.fadeIn,
      )}
      style={vars({
        ...(wide
          ? at(middle.x, layout.actions.y + layout.actions.h / 2)
          : at(layout.actions.x, layout.actions.y)),
        '--w': px(layout.actions.w),
        '--h': px(layout.actions.h),
        '--d': turning ? DELAY.outcome : DELAY.none,
      })}
    >
      {decided === null ? (
        <button type="button" className={styles.quiet} onClick={() => onIntent({ type: 'revote' })}>
          {messages.revote}
        </button>
      ) : null}
      <button type="button" className={styles.primary} onClick={() => onIntent({ type: 'next' })}>
        {messages.next}
      </button>
    </div>
  ) : null

  const dealing = play && marks.turn === 'fresh'
  const handView = handShown ? (
    // The room's end-to-end suite finds the hand and its cards by these ids (e2e/TESTIDS.md): every table carries them.
    <div className={styles.hand} role="group" aria-label={messages.hand} data-testid="deck">
      {hand.map((card, nth) => {
        const place = layout.hand.cards[nth]
        if (place === undefined) return null
        const selected = mine?.label === card.label
        return (
          <button
            key={card.label}
            type="button"
            data-testid="card"
            data-card={card.label}
            className={cx(
              styles.atMid,
              styles.handCard,
              selected && styles.played,
              dealing && styles.handIn,
            )}
            style={vars({
              ...at(place.x, place.y),
              ...cardVars(layout.hand.w, card.label),
              '--cw': px(layout.hand.w),
              '--ch': px(layout.hand.h),
              '--d': dealing ? DELAY.hand(nth) : DELAY.none,
            })}
            aria-pressed={selected}
            aria-label={messages.voteFor({ card, selected })}
            onClick={() => {
              if (!selected && preferences.haptics === true && typeof navigator !== 'undefined')
                navigator.vibrate?.(10)
              onIntent(selected ? { type: 'clear' } : { type: 'vote', card })
            }}
          >
            <Face label={card.label} />
          </button>
        )
      })}
    </div>
  ) : null

  const reactions = preferences.calm ? null : (
    <div
      className={cx(wide ? styles.at : styles.atEnd, styles.reactions)}
      style={
        wide
          ? at(layout.pad - 4, layout.dock.y + layout.dock.h - 38)
          : at(box.w - layout.pad + 4, layout.header.y + 24)
      }
    >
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

  // Reactions in flight. One thrown at a person lands by the foot of that person's card spot; one thrown at the
  // table stays with the person who threw it, by the head of theirs. Each stays while the room keeps it.
  const perSpot = new Map<string, number>()
  const stickers = thrown.map((effect) => {
    const where = effect.to ?? effect.from
    const key = String(where) + (effect.to === null ? ':from' : ':to')
    const nth = perSpot.get(key) ?? 0
    perSpot.set(key, nth + 1)
    const order = orderOf.get(where)
    const seat = order === undefined ? undefined : layout.seats[order]
    const target = spotOf(where)
    if (seat === undefined && target === null) return null
    const land =
      seat !== undefined
        ? {
            x: seat.card.x + step.cardW / 2 + 4 + nth * 12,
            y: seat.card.y + (effect.to === null ? 6 - step.cardH / 2 : step.cardH / 2 - 6),
          }
        : { x: (target?.x ?? middle.x) - nth * 14, y: target?.y ?? middle.y }
    const from = spotOf(effect.from) ?? middle
    const flying = play && marks.thrown.has(effect.id)
    return (
      <span
        key={effect.id}
        className={cx(styles.atMid, styles.sticker, flying && styles.thrown)}
        style={vars({
          ...at(land.x, land.y),
          '--sx': px(from.x - land.x),
          '--sy': px(from.y - land.y),
        })}
      >
        {effect.emoji}
      </span>
    )
  })

  const burst =
    consensus && turning && !preferences.calm
      ? BITS.map((bit, nth) => (
          <span
            key={nth}
            className={cx(styles.atMid, styles.bit)}
            style={vars({
              ...at(stack.x, stack.y),
              '--turn': String(bit.turn) + 'deg',
              '--reach': px(-bit.reach),
              '--d': DELAY.burst,
            })}
            data-kind={bit.kind}
          />
        ))
      : null

  return (
    <section
      className={cx(styles.root, wide ? styles.wide : styles.tall, consensus && styles.agreed)}
      style={rootVars}
      aria-label={messages.table}
    >
      <header
        className={cx(styles.at, styles.head)}
        style={vars({
          ...at(layout.header.x, layout.header.y),
          '--w': px(layout.header.w),
          '--h': px(layout.header.h),
        })}
      >
        <h2 className={styles.topic}>{topic?.title ?? messages.untitledTopic}</h2>
        <p className={styles.meta}>
          <span>{messages.round(round.no)}</span>
          {watchers.length > 0 ? <span>{messages.spectators(watchers.length)}</span> : null}
        </p>
      </header>

      <div
        className={styles.stage}
        style={vars({
          '--tf-x': table.x,
          '--tf-y': table.y,
          '--tf-w': table.w,
          '--tf-h': table.h,
          '--tf-r': radius,
          '--tf-s': ground,
          '--tf-rail': rail,
        })}
        aria-hidden="true"
      >
        {PIECES.map(([kind, where]) => (
          <span
            key={'shade-' + where}
            className={cx(styles.part, styles[kind], styles[where], styles.shade)}
          />
        ))}
        <span className={cx(styles.part, styles.fill, styles.fillX)} />
        <span className={cx(styles.part, styles.fill, styles.fillY)} />
        {PIECES.map(([kind, where]) => (
          <span key={where} className={cx(styles.part, styles[kind], styles[where])} />
        ))}
        <span
          className={styles.light}
          style={vars({
            ...at(middle.x - lightW / 2, middle.y - lightH / 2),
            '--kx': lightW / 100,
            '--ky': lightH / 100,
          })}
        />
      </div>

      <div
        className={cx(styles.at, styles.pot, revealed && styles.shownPot)}
        style={vars({ ...at(pot.x, pot.y), '--w': px(pot.w), '--h': px(pot.h) })}
      >
        {center === undefined ? null : <div className={styles.center}>{center}</div>}
        {potBody}
      </div>

      {seats}
      {wide ? null : summary}
      {reactions}
      {handView}
      {!revealed && wide && mine !== null ? (
        <button
          type="button"
          className={cx(styles.atEnd, styles.quiet)}
          style={at(box.w - layout.pad, layout.dock.y + layout.dock.h - 38)}
          onClick={() => onIntent({ type: 'clear' })}
        >
          {messages.clear}
        </button>
      ) : null}
      {actions}
      <div className={styles.fx} aria-hidden="true">
        {stickers}
        {burst}
      </div>
    </section>
  )
}
