/**
 * The card table. One oval of felt in a padded rail, seen from above: every player sits at the rail with a card spot
 * on the felt in front of them, the people who only watch stand behind the rail. A vote lands a card face down on its
 * spot; the reveal turns the cards in one wave and seats every person's picture in the group of the value they
 * played, beside the table on a wide box and under it on a narrow one. A consensus gathers the cards into one stack.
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
import { AvatarPicture } from '@fpp/table/avatar'
import type { Outcome, SeatStatus, TableProps } from '@fpp/table/contract'
import { Back, Face, cardVars } from './card.tsx'
import { layoutOf, type Point } from './layout.ts'
import { useMarks } from './memory.ts'
import { DELAY, motionVars, type Vars } from './motion.ts'
import styles from './table.module.css'

const px = (value: number) => `${Math.round(value * 10) / 10}px`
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

const TEXT = {
  md: styles.textMd,
  sm: styles.textSm,
  xs: styles.textXs,
  micro: styles.textMicro,
} as const

/** The mark of the lowest and the highest group: an arrow, drawn, so it needs no word. */
function Arrow({ up }: { readonly up: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className={styles.arrow} aria-hidden="true">
      <path
        d={up ? 'M6 2.5 10 7H7.4v3H4.6V7H2Z' : 'M6 9.5 2 5h2.6V2h2.8v3H10Z'}
        fill="currentColor"
      />
    </svg>
  )
}

function Tick() {
  return (
    <svg viewBox="0 0 12 12" className={styles.arrow} aria-hidden="true">
      <path d="M2.2 6.4 4.9 9l5-5.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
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

export function PokerTable({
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
  const revealed = round?.state === 'revealed'
  const thrown = preferences.calm ? [] : effects.slice(-8)
  const marks = useMarks({
    round: round?.id ?? '',
    revealed,
    voted: round?.votes.map((vote) => vote.seat) ?? [],
    effects: thrown.map((effect) => effect.id),
  })
  if (round === undefined) return null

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
  const lowest = numbered.length > 1 ? numbered[0]!.label : null
  const highest = numbered.length > 1 ? numbered.at(-1)!.label : null
  const consensus = revealed && groups.length === 1 && numbered.length === 1

  const layout = layoutOf({
    size,
    players: ring.length,
    watchers: watchers.length,
    handCount: hand.length,
    revealed,
    groups: groups.map((group) => group.count),
  })
  const wide = layout.mode === 'wide'
  const { table, rail, step, pot, box } = layout
  const middle = { x: table.x + table.w / 2, y: table.y + table.h / 2 }

  const radius = Math.min(table.w, table.h) / 2
  const ground = wide ? 26 : 16
  const line = rail / 2 + Math.max(rail, step.avatar) / 2 + step.cardH + 18
  const lightW = (table.w - 2 * rail) * 0.9
  const lightH = (table.h - 2 * rail) * 0.9

  const rootVars: Vars = {
    ...motionVars(!play),
    '--bw': px(box.w),
    '--bh': px(box.h),
    '--zoom': layout.zoom,
    '--S': px(ground),
    '--tf-s': ground,
    '--rail': px(rail),
    '--tf-rail': rail,
    '--line': px(line),
    '--fall': px(wide ? 170 : 96),
    '--av': px(step.avatar),
    '--cw': px(step.cardW),
    '--ch': px(step.cardH),
    '--pw': px(step.plateW),
    '--ph': px(step.plateH),
    '--cut': px(
      wide
        ? 0
        : watchers.length === 0
          ? 0
          : layout.watchers.avatar + (watchers.length - 1) * layout.watchers.pitch + 8,
    ),
  }

  const spotOf = (seat: SeatIndex): Point | null => {
    const order = orderOf.get(seat)
    if (order !== undefined) return layout.seats[order] ?? null
    const nth = standing.get(seat)
    if (nth === undefined) return null
    const { at: corner, avatar, pitch, named } = layout.watchers
    return named
      ? { x: corner.x - avatar / 2, y: corner.y + avatar / 2 + nth * pitch }
      : { x: corner.x - avatar / 2 - nth * pitch, y: corner.y + avatar / 2 + (wide ? 0 : 0) }
  }

  // Where the cards of a consensus gather: above the outcome line on a wide box, in the middle of a narrow one.
  const lines = wide ? 40 + (decided === null ? 0 : 26) : 0
  const stack = { x: middle.x, y: pot.y + pot.h / 2 - lines / 2 }
  const lastVoter = round.votes.reduce((last, vote) => Math.max(last, vote.seat), -1)

  const seatCard = (seat: Seat, vote: VoteView | undefined, order: number): ReactNode => {
    const spot = layout.seats[order]
    if (spot === undefined) return null
    const rest = at(spot.card.x - spot.x, spot.card.y - spot.y)
    if (vote === undefined) {
      return !revealed && seat.presence === 'active' ? (
        <span
          className={cx(styles.atMid, styles.glide, styles.slot)}
          style={rest}
          aria-hidden="true"
        />
      ) : null
    }
    const self = seat.index === view.self
    const shown = revealed ? vote.card : null
    if (shown === null) {
      // Face down. A card that landed while the table watched travels from the hand (the viewer's own) or from its
      // seat; the viewer's card is also the way to take the vote back.
      const landed = play && marks.dealt.has(seat.index)
      const nth = self && mine !== null ? hand.findIndex((card) => card.label === mine.label) : -1
      const from = layout.hand.cards[nth]
      const travel: Vars = !landed
        ? {}
        : from === undefined
          ? { '--fx': '0px', '--fy': '0px', '--fs': 0.4, '--fr': '0deg', '--fo': 0 }
          : {
              '--fx': px(from.x - spot.x),
              '--fy': px(from.y - spot.y),
              '--fs': (layout.hand.w / step.cardW).toFixed(3),
              '--fr': `${from.rot}deg`,
              '--fo': 1,
            }
      const style: Vars = {
        ...rest,
        ...travel,
        ...cardVars(step.cardW, null),
        '--tilt': `${spot.tilt}deg`,
      }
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
      const className = cx(styles.atMid, styles.glide, styles.card, landed && styles.dealt)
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
    const home: Vars = consensus
      ? {
          ...at(
            stack.x - spot.x + (seat.index === lastVoter ? 0 : ((nth * 37) % 7) - 3),
            stack.y - spot.y - nth * 0.8,
          ),
          '--tilt': `${seat.index === lastVoter ? 0 : (((nth * 53) % 9) - 4) * 2.5}deg`,
          '--gd': turning ? DELAY.gather(order, ring.length) : DELAY.none,
        }
      : { ...rest, '--tilt': '0deg', '--gd': DELAY.none }
    return (
      <span
        className={cx(
          styles.atMid,
          styles.glide,
          styles.card,
          styles.up,
          turning && styles.turning,
        )}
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
            <Face key="face" label={shown.label} width={step.cardW} />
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
          const place = spotOf(seat.index) ?? { x: 0, y: 0 }
          return (
            <li
              key={seat.index}
              className={cx(
                styles.at,
                styles.glide,
                styles.seat,
                styles.watcher,
                self && styles.self,
              )}
              style={vars({ ...at(place.x, place.y), '--av': px(layout.watchers.avatar) })}
              data-seat={seat.index}
              data-status={status}
              aria-label={label}
            >
              <span className={styles.disc} aria-hidden="true">
                <AvatarPicture seed={seat.avatar} className={styles.picture!} />
              </span>
              {layout.watchers.named ? (
                <span className={styles.watcherName} aria-hidden="true">
                  <span className={styles.name}>{seat.name}</span>
                  <span className={styles.word}>{messages.status(status)}</span>
                </span>
              ) : null}
            </li>
          )
        }
        const plate = spot.plate
        const lean =
          plate === null
            ? 'center'
            : plate.x + plate.w / 2 > spot.x + 1
              ? 'start'
              : plate.x + plate.w / 2 < spot.x - 1
                ? 'end'
                : 'center'
        const absent = status === 'away' || status === 'reconnecting' || status === 'gone'
        return (
          <li
            key={seat.index}
            className={cx(styles.at, styles.glide, styles.seat, self && styles.self)}
            style={at(spot.x, spot.y)}
            data-seat={seat.index}
            data-status={status}
            aria-label={label}
          >
            <span className={styles.disc} aria-hidden="true">
              <AvatarPicture seed={seat.avatar} className={styles.picture!} />
            </span>
            {plate === null ? null : (
              <span
                className={cx(styles.at, styles.glide, styles.plate, TEXT[step.text])}
                style={at(plate.x - spot.x, plate.y - spot.y)}
                data-lean={lean}
                aria-hidden="true"
              >
                <span className={styles.pill}>
                  <span className={styles.name}>{seat.name}</span>
                  {absent && step.plateW >= 98 ? (
                    <span className={styles.word}>{messages.status(status)}</span>
                  ) : null}
                </span>
              </span>
            )}
            {seatCard(seat, vote, order)}
          </li>
        )
      })}
    </ul>
  )

  // The middle of the felt: what the round waits for, the countdown, or how it came out.
  const outcomeLine =
    result === null && decided === null ? null : (
      <>
        {result === null ? null : (
          <span className={styles.outcome}>{messages.outcome(result)}</span>
        )}
        {decided === null ? null : (
          <span className={styles.decided}>{messages.decided(decided.label)}</span>
        )}
      </>
    )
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
            {preferences.calm ? null : (
              <span
                className={cx(styles.rays, turning && styles.raysIn)}
                style={vars({ '--d': turning ? DELAY.burst : DELAY.none })}
              />
            )}
          </span>
        ) : null}
        {wide ? (
          <p
            className={cx(styles.verdict, turning && styles.fadeIn)}
            style={vars({ '--d': turning ? DELAY.outcome : DELAY.none })}
            aria-live="polite"
          >
            {outcomeLine}
          </p>
        ) : null}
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

  const settleable = decided === null
  const board = layout.result
  const resultView =
    board === null ? null : (
      <div className={styles.result}>
        <div
          className={cx(styles.at, styles.sheet, turning && styles.sheetIn)}
          style={vars({
            ...at(board.rect.x, board.rect.y),
            '--w': px(board.rect.w),
            '--h': px(board.rect.h),
            '--d': turning && wide ? DELAY.sheet : DELAY.none,
          })}
          aria-hidden="true"
        />
        {board.title === null ? null : (
          <p
            className={cx(styles.at, styles.sheetTitle, turning && styles.fadeIn)}
            style={vars({
              ...at(board.title.x, board.title.y),
              '--w': px(board.title.w),
              '--h': px(board.title.h),
              '--d': turning ? DELAY.outcome : DELAY.none,
            })}
            aria-live="polite"
          >
            {outcomeLine}
          </p>
        )}
        <ul className={styles.groups}>
          {groups.map((group, nth) => {
            const slot = board.groups[nth]
            if (slot === undefined) return null
            const card = group.card
            const lead = group.seats[0]
            const tail = group.seats.at(-1)
            const first = lead === undefined ? 0 : (orderOf.get(lead) ?? 0)
            const last = tail === undefined ? 0 : (orderOf.get(tail) ?? 0)
            const said = card === undefined ? group.label : messages.card(card)
            const isDecided = decided !== null && decided.label === group.label
            const extreme = group.label === lowest ? 'low' : group.label === highest ? 'high' : null
            const cardStyle: Vars = {
              ...at(slot.card.x, slot.card.y),
              ...cardVars(board.step.cardW, group.label),
              '--cw': px(slot.card.w),
              '--ch': px(slot.card.h),
              '--d': turning ? DELAY.group(first, ring.length) : DELAY.none,
            }
            const cardBody = (
              <>
                <span className={styles.groupFace}>
                  <Face label={group.label} width={board.step.cardW} />
                </span>
                <span
                  className={cx(styles.tally, styles.label, turning && styles.fadeIn)}
                  style={vars({ '--d': turning ? DELAY.count(last, ring.length) : DELAY.none })}
                  data-label={count.format(group.count)}
                  aria-hidden="true"
                />
              </>
            )
            // The mark of the lowest, the highest and the decided group: at the row's far corner where there is
            // room, on the card's corner where there is not.
            const markAt = wide
              ? { x: slot.rect.x + slot.rect.w - 19, y: slot.rect.y + 19 }
              : { x: slot.rect.x + slot.rect.w - 10, y: slot.rect.y + slot.rect.h / 2 }
            const mark =
              extreme === null && !isDecided ? null : (
                <span
                  className={cx(styles.atMid, styles.mark, turning && styles.popIn)}
                  style={vars({
                    ...at(markAt.x, markAt.y),
                    '--d': turning ? DELAY.marks : DELAY.none,
                  })}
                  data-mark={isDecided ? 'decided' : extreme}
                  aria-hidden="true"
                >
                  {isDecided ? <Tick /> : <Arrow up={extreme === 'high'} />}
                </span>
              )
            const cardClass = cx(styles.at, styles.groupCard, turning && styles.popIn)
            return (
              <li
                key={group.label}
                className={styles.group}
                aria-label={messages.tally({ label: said, count: group.count })}
              >
                <span
                  className={cx(styles.at, styles.groupRow, turning && styles.fadeIn)}
                  style={vars({
                    ...at(slot.rect.x, slot.rect.y),
                    '--w': px(slot.rect.w),
                    '--h': px(slot.rect.h),
                    '--d': turning ? DELAY.group(first, ring.length) : DELAY.none,
                  })}
                  data-first={nth === 0 ? '' : undefined}
                  data-decided={isDecided ? '' : undefined}
                  aria-hidden="true"
                />
                {settleable && card !== undefined && card.value !== null ? (
                  <button
                    type="button"
                    className={cardClass}
                    style={cardStyle}
                    aria-label={messages.settle(card)}
                    onClick={() => onIntent({ type: 'settle', card })}
                  >
                    {cardBody}
                    {board.step.caption > 0 ? (
                      <span className={styles.caption} aria-hidden="true">
                        {messages.settle(card)}
                      </span>
                    ) : null}
                  </button>
                ) : (
                  <span className={cardClass} style={cardStyle} role="img" aria-label={said}>
                    {cardBody}
                  </span>
                )}
                {mark}
                <ul className={styles.members}>
                  {group.seats.map((seatIndex, row) => {
                    const chip = slot.chips[row]
                    const seat = nameOf.get(seatIndex)
                    const from = spotOf(seatIndex)
                    const order = orderOf.get(seatIndex) ?? 0
                    if (chip === undefined || seat === undefined) return null
                    return (
                      <li
                        key={seatIndex}
                        className={cx(
                          styles.at,
                          styles.chip,
                          TEXT[board.step.text],
                          turning && styles.fly,
                        )}
                        style={vars({
                          ...at(chip.x, chip.y),
                          '--w': px(chip.w),
                          '--h': px(chip.h),
                          '--av': px(board.step.avatar),
                          '--sx': px((from?.x ?? chip.x) - board.step.avatar / 2),
                          '--sy': px((from?.y ?? chip.y) - chip.h / 2),
                          '--d': turning ? DELAY.chip(order, ring.length) : DELAY.none,
                        })}
                      >
                        <span className={styles.chipDisc} aria-hidden="true">
                          <AvatarPicture seed={seat.avatar} className={styles.picture!} />
                        </span>
                        <span className={styles.name}>{seat.name}</span>
                      </li>
                    )
                  })}
                </ul>
              </li>
            )
          })}
        </ul>
        {board.stats === null || figures === null ? null : (
          <p
            className={cx(styles.at, styles.stats, turning && styles.fadeIn)}
            style={vars({
              ...at(board.stats.x, board.stats.y),
              '--w': px(board.stats.w),
              '--h': px(board.stats.h),
              '--d': turning ? DELAY.outcome : DELAY.none,
            })}
          >
            <span>{messages.median(figures.median)}</span>
            <span>{messages.average(figures.average)}</span>
          </p>
        )}
      </div>
    )

  const nextSteps = revealed ? (
    <>
      {decided === null ? (
        <button type="button" className={styles.quiet} onClick={() => onIntent({ type: 'revote' })}>
          {messages.revote}
        </button>
      ) : null}
      <button type="button" className={styles.primary} onClick={() => onIntent({ type: 'next' })}>
        {messages.next}
      </button>
    </>
  ) : null
  const actions =
    nextSteps === null ? null : wide ? (
      <div
        className={cx(styles.atMid, styles.glide, styles.actions, turning && styles.fadeIn)}
        style={vars({
          ...at(middle.x, layout.dock.y + layout.dock.h / 2),
          '--d': turning ? DELAY.outcome : DELAY.none,
        })}
      >
        {nextSteps}
      </div>
    ) : board?.actions == null ? null : (
      <div
        className={cx(styles.at, styles.actions, styles.actionsWide, turning && styles.fadeIn)}
        style={vars({
          ...at(board.actions.x, board.actions.y),
          '--w': px(board.actions.w),
          '--h': px(board.actions.h),
          '--d': turning ? DELAY.outcome : DELAY.none,
        })}
      >
        {nextSteps}
      </div>
    )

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
              '--rot': `${place.rot}deg`,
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
            <Face label={card.label} width={layout.hand.w} />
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
          ? at(layout.pad, layout.dock.y + layout.dock.h - 38)
          : at(box.w - layout.pad + 4, layout.header.y + 22)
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

  // Reactions in flight: each lands by its target and stays while the room keeps it.
  const perTarget = new Map<number | null, number>()
  const stickers = thrown.map((effect) => {
    const target = effect.to === null ? null : spotOf(effect.to)
    if (effect.to !== null && target === null) return null
    const nth = perTarget.get(effect.to) ?? 0
    perTarget.set(effect.to, nth + 1)
    const reach =
      effect.to !== null && orderOf.has(effect.to) ? step.avatar : layout.watchers.avatar
    const land =
      target === null
        ? { x: middle.x + (nth % 2 === 0 ? 1 : -1) * Math.ceil(nth / 2) * 30, y: pot.y + 16 }
        : { x: target.x + reach * 0.62 + nth * 12, y: target.y - reach * 0.08 }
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
              '--turn': `${bit.turn}deg`,
              '--reach': px(-bit.reach),
              '--d': DELAY.burst,
            })}
            data-kind={bit.kind}
          />
        ))
      : null

  return (
    <section
      className={cx(
        styles.root,
        wide ? styles.wide : styles.tall,
        step.plateW === 0 && styles.compact,
        consensus && styles.agreed,
      )}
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
          {wide && watchers.length > 0 && !layout.watchers.named ? (
            <span>{messages.spectators(watchers.length)}</span>
          ) : null}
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
        })}
        aria-hidden="true"
      >
        {PIECES.map(([kind, where]) => (
          <span
            key={`shade-${where}`}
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
            ...at(middle.x - lightW / 2, table.y + table.h * 0.47 - lightH / 2),
            '--kx': lightW / 100,
            '--ky': lightH / 100,
          })}
        />
      </div>

      <div
        className={cx(styles.at, styles.glide, styles.pot)}
        style={vars({
          ...at(pot.x, pot.y),
          '--w': px(pot.w),
          '--h': px(pot.h),
          '--lines': px(lines),
        })}
      >
        {center === undefined ? null : <div className={styles.center}>{center}</div>}
        {potBody}
      </div>

      {seats}
      {resultView}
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
