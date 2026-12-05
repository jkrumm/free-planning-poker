/**
 * The card table. One oval of felt in a wooden rail, seen from above: every player is a name plate on the rail with
 * a card spot on the felt in front of it; the people who only watch sit on a bench beside the table. A vote lands a
 * card face down on its spot; the reveal turns the cards in one wave while the result's panel builds beside the table
 * (under it on a narrow box). The middle of the felt holds only the round's state: who has voted and the reveal, then
 * how it came out. A consensus gathers the cards into one stack. The table, the plates and the card spots never move.
 *
 * Everything is placed by layout.ts and timed by motion.ts; this file only maps the view onto them.
 */
import { memo, useCallback, useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type SeatIndex,
  type VoteView,
} from '@fpp/room-core/types'
import type { SeatStatus, TableProps } from '@fpp/table/contract'
import { Back, Face, cardVars } from './card.tsx'
import { layoutOf, type Point, type TextStep } from './layout.ts'
import { useMarks, type Marks } from './memory.ts'
import { DELAY, motionVars, type Vars } from './motion.ts'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { ResultPanel } from './panel.tsx'
import { resultOf, type PanelProps } from './result.ts'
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

const TEXT: Record<TextStep, string | undefined> = {
  md: styles.textMd,
  sm: styles.textSm,
  xs: styles.textXs,
  micro: styles.textMicro,
}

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

type PanelHostProps = Omit<PanelProps, 'shown' | 'settled'> & {
  /** Nothing moves: the result stands at once. */
  readonly still: boolean
  /** The reveal is playing, and so many seats the wave runs through. */
  readonly turning: boolean
  readonly ring: number
}

/**
 * The panel's host. The panel renders a beat after the cards begin to turn: its model is deferred, so the first frame
 * of a reveal belongs to the cards (with reduced motion the end state must stand at once, so nothing is deferred).
 * It renders again only when the round says something new: the model is compared by its key.
 */
const Panel = memo(
  function Panel({ still, turning, ring, ...props }: PanelHostProps) {
    const later = useDeferredValue(props.result)
    const result = still ? props.result : later
    // The wave: each group appears as the first card that played it shows its face.
    const wave = useMemo(
      () =>
        turning
          ? new Map(result.groups.map((group) => [group.label, DELAY.line(group.first, ring)]))
          : null,
      [turning, result, ring],
    )
    // basalt-ui's parts take no delay per row, so the rows themselves arrive in time: one unseen mark per group
    // starts its animation when the wave reaches the group, and says so.
    const [seen, setSeen] = useState<{ wave: typeof wave; labels: ReadonlySet<string> }>({
      wave,
      labels: NO_LABELS,
    })
    const labels = seen.wave === wave ? seen.labels : NO_LABELS
    const reach = (label: string) =>
      setSeen((before) => ({
        wave,
        labels: new Set([...(before.wave === wave ? before.labels : NO_LABELS), label]),
      }))
    return (
      <>
        <ResultPanel
          {...props}
          result={result}
          shown={wave === null ? null : labels}
          settled={wave === null || labels.has(REST)}
        />
        {wave === null ? null : (
          <span aria-hidden="true">
            {[...wave, [REST, DELAY.outcome] as const].map(([label, delay]) => (
              <span
                key={label}
                className={styles.tick}
                style={vars({ '--d': delay })}
                onAnimationStart={() => reach(label)}
              />
            ))}
          </span>
        )}
      </>
    )
  },
  (before, after) =>
    before.result.key === after.result.key &&
    before.messages === after.messages &&
    before.place === after.place &&
    before.size.w === after.size.w &&
    before.size.h === after.size.h &&
    before.decided === after.decided &&
    before.onSettle === after.onSettle &&
    before.still === after.still &&
    before.turning === after.turning &&
    before.ring === after.ring,
)

const NO_LABELS: ReadonlySet<string> = new Set()
/** The mark for what follows the wave: the figures of the whole round. No card carries this label. */
const REST = '\u0000rest'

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
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const handShown = !revealed && me?.role === 'player'
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const count = new Intl.NumberFormat(messages.locale)

  // The result as data: the panel's model, and what the middle of the felt says of it.
  const result = resultOf({ round, rounds: view.activity.rounds, seats: view.seats, orderOf })
  const consensus = revealed && result.groups.length === 1 && result.groups[0]!.numbered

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

  // What the middle of the felt holds once the cards are up: the stack of a consensus over how the round came out.
  // Each has a height known here, so the stack has its place before a card leaves for it.
  const stackH = consensus ? step.cardH + 28 : 0
  const verdictH = !revealed
    ? 0
    : (wide ? (consensus ? 44 : 34) : 26) + (decided === null ? 0 : wide ? 30 : 24)
  const potTop = pot.y + (pot.h - (stackH + verdictH)) / 2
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
    if (nth === undefined || layout.bench === null) return null
    const slot = layout.bench.slots[Math.min(nth, layout.bench.slots.length - 1)]
    return slot === undefined ? null : { x: slot.x + slot.w / 2, y: slot.y + slot.h / 2 }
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
          // Someone who watches: a plate on the bench while it has room, counted by its label otherwise.
          const slot = layout.bench?.slots[standing.get(seat.index) ?? 0]
          return (
            <li
              key={seat.index}
              className={cx(slot === undefined ? styles.unseen : styles.at, styles.watcher)}
              style={
                slot === undefined
                  ? undefined
                  : vars({ ...at(slot.x, slot.y), '--w': px(slot.w), '--h': px(slot.h) })
              }
              data-seat={seat.index}
              data-status={status}
              aria-label={label}
            >
              {slot === undefined ? null : (
                <span className={styles.name} aria-hidden="true">
                  {seat.name}
                </span>
              )}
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
          {result.outcome === null ? null : (
            <span className={styles.outcome}>{messages.outcome(result.outcome)}</span>
          )}
          {decided === null ? null : (
            <span className={styles.decided}>{messages.decided(decided.label)}</span>
          )}
        </p>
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

  const suggested = result.suggested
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
      {decided === null && suggested !== null ? (
        <button
          type="button"
          className={styles.quiet}
          onClick={() => onIntent({ type: 'settle', card: suggested })}
        >
          {messages.settle(suggested)}
        </button>
      ) : null}
      <button type="button" className={styles.primary} onClick={() => onIntent({ type: 'next' })}>
        {messages.next}
      </button>
    </div>
  ) : null

  const settle = useCallback((card: Card) => onIntent({ type: 'settle', card }), [onIntent])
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
      className={cx(styles.atEnd, styles.reactions)}
      style={at(layout.reactions.x, layout.reactions.y)}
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
        <p className={styles.meta}>{messages.round(round.no)}</p>
      </header>

      {layout.bench === null ? null : (
        <>
          {layout.bench.label === null ? null : (
            <p
              className={cx(styles.at, styles.benchLabel)}
              style={at(layout.bench.label.x, layout.bench.label.y)}
              aria-hidden="true"
            >
              {messages.spectators(watchers.length)}
            </p>
          )}
          <span
            className={cx(styles.at, styles.bench)}
            style={vars({
              ...at(layout.bench.bar.x, layout.bench.bar.y),
              '--w': px(layout.bench.bar.w),
              '--h': px(layout.bench.bar.h),
            })}
            aria-hidden="true"
          />
        </>
      )}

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
      {reactions}
      {handView}
      {wide ? actions : null}
      {
        // On a narrow box the panel stands where the hand is, so it is there but unseen until the cards turn: the
        // reveal then only fills it, which keeps the reveal's first frames short.
        <div
          className={cx(styles.at, styles.panel, !wide && !revealed && styles.unlit)}
          inert={!wide && !revealed}
          style={vars({
            ...at(layout.panel.x, layout.panel.y),
            '--w': px(layout.panel.w),
            '--h': px(layout.panel.h),
          })}
        >
          <ScrollArea
            className="h-full"
            fit="wrap"
            aria-label={messages.result?.title ?? messages.table}
          >
            <Panel
              result={result}
              messages={messages}
              place={wide ? 'side' : 'under'}
              size={layout.panel}
              decided={decided?.label ?? null}
              onSettle={settle}
              still={!play}
              turning={turning}
              ring={ring.length}
            />
          </ScrollArea>
        </div>
      }
      {wide ? null : actions}
      <div className={styles.fx} aria-hidden="true">
        {stickers}
        {burst}
      </div>
    </section>
  )
}
