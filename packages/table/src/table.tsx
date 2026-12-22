/**
 * The card table. One flat oval of felt in a plain rail, seen from above: every player is a name plate on the rail
 * with a card spot on the felt in front of it. Above the table one bar informs: the topic, the round, the timer.
 * A vote lands a card face down on its spot; the reveal turns the cards in one wave while the result's panel builds
 * beside the table (under it on a narrow box), with who watches in a card of their own. The middle of the felt holds
 * only the round's state: who has voted and the reveal, then the average, or the stack of a consensus. What a person
 * presses stands under the table: the hand, the reactions beside it, the next steps. A round that ends takes its
 * cards back face down. The table, the plates and the card spots never move.
 *
 * Everything is placed by layout.ts and timed by motion.ts; this file only maps the view onto them. Controls are
 * basalt-ui's buttons; a card you can press is its `Pressable`.
 */
import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createFormat } from 'basalt-ui'
import { ChevronUp } from 'lucide-react'
import { Button, Pressable } from 'basalt-ui/ui/button'
import { ButtonGroup } from 'basalt-ui/ui/control-group'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from 'basalt-ui/ui/menu'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import {
  SPECIAL_CARDS,
  type Card,
  type RoundView,
  type Seat,
  type SeatIndex,
  type View,
  type VoteView,
} from '@fpp/room-core/types'
import { ownSeat, roundStatus, seatStatus, summarize } from '@fpp/room-core/view'
import type { TableMessages, TableProps } from './contract.ts'
import { Back, Face, cardVars } from './card.tsx'
import { Celebration } from './celebration.tsx'
import { useFeel } from './feel.ts'
import { dockRow, handCountsOf, layoutOf, playfulOf, type Point, type TextStep } from './layout.ts'
import { useMarks, type Marks } from './memory.ts'
import { DELAY, lineAt, motionVars, type Vars } from './motion.ts'
import { Plain } from './plain.tsx'
import { joinNames, resultOf, type PanelProps, type Pokes } from './result.ts'
import { useRovingKeys } from './roving-keys.ts'
import styles from './table.module.css'

/** A name is measured in what a person sees as one letter. */
const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const px = (value: number) => String(Math.round(value * 10) / 10) + 'px'
const thousandth = (value: number) => Math.round(value * 1000) / 1000
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')

const NO_EFFECTS: TableProps['effects'] = []
const unmoved = () => undefined

/** The players in the order the cards turn (from the viewer, clockwise), each one's place in it, and who watches. */
function seating(view: View) {
  const players = view.seats.filter((seat) => seat.role === 'player')
  const anchor = Math.max(
    0,
    players.findIndex((seat) => seat.index === view.self),
  )
  const ring = [...players.slice(anchor), ...players.slice(0, anchor)]
  return {
    ring,
    orderOf: new Map(ring.map((seat, order) => [seat.index, order])),
    watchers: view.seats.filter((seat) => seat.role !== 'player'),
  }
}

/** The pokes a host offers on its result card, or `null` where it offers none or has no word for them. */
function usePokes({ pokes, messages, onIntent }: TableProps): Pokes | null {
  const offered = pokes !== undefined && messages.poke !== undefined
  const resting = pokes === 'resting'
  return useMemo(
    () => (offered ? { resting, send: (seat) => onIntent({ type: 'poke', seat }) } : null),
    [offered, resting, onIntent],
  )
}

/** Stands where a part still loads and draws nothing: the arena's scorecard waits for it to go before it looks. */
const pending = <span hidden data-pending />

// The result card brings basalt-ui's table and charts: a host that sends no words for it never loads them. One that
// does loads them as the table mounts, long before the reveal.
const ResultPanel = lazy(() =>
  import('./panel.tsx').then((module) => ({ default: module.ResultPanel })),
)
const Spectators = lazy(() =>
  import('./voters.tsx').then((module) => ({ default: module.Spectators })),
)

const TEXT: Record<TextStep, string | undefined> = {
  md: styles.textMd,
  sm: styles.textSm,
  xs: styles.textXs,
  micro: styles.textMicro,
}

type PanelHostProps = Omit<PanelProps, 'delayOf'> & {
  /** Nothing moves: the result stands at once. */
  readonly still: boolean
  /** The reveal is playing, and so many seats the wave runs through. */
  readonly turning: boolean
  readonly ring: number
}

/**
 * The panel's host. The panel renders a beat after the cards begin to turn: its model is deferred, so the first frame
 * of a reveal belongs to the cards (with reduced motion the end state must stand at once, so nothing is deferred).
 * While the reveal plays it hands the panel the wave: each value's row or bar arrives as the first card that played
 * it shows its face. It renders again only when the round says something new: the model is compared by its key.
 */
const Panel = memo(
  function Panel({ still, turning, ring, ...props }: PanelHostProps) {
    const later = useDeferredValue(props.result)
    const result = still ? props.result : later
    const delayOf = useMemo(() => {
      if (!turning) return null
      const wave = new Map(result.groups.map((group) => [group.label, lineAt(group.first, ring)]))
      return (label: string) => wave.get(label)
    }, [turning, result, ring])
    if (props.messages.result === undefined)
      return <Plain result={result} messages={props.messages} />
    return <ResultPanel {...props} result={result} delayOf={delayOf} />
  },
  (before, after) =>
    before.result.key === after.result.key &&
    before.messages === after.messages &&
    before.place === after.place &&
    before.size.w === after.size.w &&
    before.size.h === after.size.h &&
    before.decided === after.decided &&
    before.roundNo === after.roundNo &&
    before.elapsed === after.elapsed &&
    before.onDecide === after.onDecide &&
    before.expanded === after.expanded &&
    before.onExpand === after.onExpand &&
    before.pokes === after.pokes &&
    before.self === after.self &&
    before.still === after.still &&
    before.turning === after.turning &&
    before.ring === after.ring,
)

/**
 * The countdown to an automatic reveal as a ring on the reveal button: how much of it is left, 0 to 1.
 * Not basalt-ui's Ring: its `current` tone (3.45.0) inks the arc only, the track stays the neutral `stroke-selected`,
 * which is no part of a primary button's ink, and Base UI's progress module would join the first seat.
 */
function CountdownRing({ left }: { readonly left: number }) {
  return (
    <svg className={styles.ring} viewBox="0 0 16 16" aria-hidden="true">
      <circle className={styles.ringTrack} cx="8" cy="8" r="6" />
      <circle
        className={styles.ringArc}
        cx="8"
        cy="8"
        r="6"
        pathLength="100"
        style={{ '--left': Math.round(left * 100) } as Vars}
      />
    </svg>
  )
}

/**
 * Another person's plate is the trigger of their menu: one row of emoji to throw at them, each named for the person,
 * and Remove under it as an item of its own. A phone gets the same content as a drawer.
 */
function SeatMenu({
  seat,
  name,
  keys,
  playful,
  messages,
  onIntent,
}: Pick<TableProps, 'messages' | 'onIntent'> & {
  readonly seat: SeatIndex
  readonly name: string
  readonly playful: boolean
  readonly keys: ReturnType<ReturnType<typeof useRovingKeys>>
}) {
  const { remove, react, reactions } = messages
  return (
    <Menu>
      <MenuTrigger render={<Pressable className="w-full" aria-label={name} {...keys} />} />
      <MenuContent>
        {playful ? (
          <div className="grid grid-flow-col auto-cols-fr gap-1">
            {reactions.map((emoji) => (
              <MenuItem
                key={emoji}
                aria-label={react({ emoji, name })}
                className="justify-center"
                onClick={() => onIntent({ type: 'react', emoji, to: seat })}
              >
                <span className="text-lg">{emoji}</span>
              </MenuItem>
            ))}
          </div>
        ) : null}
        {remove === undefined ? null : (
          <>
            {playful ? <MenuSeparator /> : null}
            <MenuItem destructive onClick={() => onIntent({ type: 'kick', seat })}>
              {remove(name)}
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  )
}

/**
 * The table's memory lives in this thin shell: what it watched change is derived from the previous view in state, so
 * a change renders the shell twice and the table itself once.
 */
export function PokerTable(props: TableProps) {
  const { view, preferences, effects } = props
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  // Calm mode and a room without reactions draw none; a poke is drawn for the person it is meant for.
  const playful = playfulOf(props)
  const thrown = playful
    ? effects.filter((effect) => effect.kind === 'reaction' || effect.to === view.self).slice(-8)
    : NO_EFFECTS
  const revealed = round?.state === 'revealed'
  const consensus = round !== undefined && revealed && summarize(round).consensus
  // The card in the middle: the room's decision, unless the stack of a consensus already is that card.
  const final = view.topics.find((candidate) => candidate.final?.round === round?.id)?.final ?? null
  const agreedOn = consensus ? round.votes.find((vote) => vote.card !== null)?.card?.label : null
  const middleCard = revealed && final !== null && final.label !== agreedOn ? final.label : null
  const marks = useMarks({
    round: round?.id ?? '',
    revealed,
    voted: round?.votes.map((vote) => vote.seat) ?? [],
    effects: thrown.map((effect) => effect.id),
    faces: {
      cards: revealed
        ? (round?.votes ?? []).flatMap((vote) =>
            vote.card === null ? [] : [{ seat: vote.seat, label: vote.card.label }],
          )
        : [],
      decided: middleCard,
    },
    ring: [...seating(view).orderOf.keys()],
    box: `${props.size.width}x${props.size.height}`,
  })
  // A table in parts is one table: the felt alone sounds, ticks and celebrates.
  const felt =
    props.part === 'dock' || props.part === 'result' || props.part === 'card'
      ? { ...preferences, calm: true }
      : preferences
  const cheer = useFeel(view, thrown, felt, props.quietUntil ?? null, props.now)
  if (round === undefined) return null
  if (props.part === 'result') return <Alone {...props} round={round} />
  if (props.part === 'card')
    return (
      <Beside
        {...props}
        round={round}
        turning={!preferences.reducedMotion && marks.turn === 'reveal'}
      />
    )
  return (
    <Felt
      {...props}
      round={round}
      playful={playful}
      consensus={consensus && middleCard === null}
      middleCard={middleCard}
      cheer={cheer}
      thrown={thrown}
      marks={marks}
    />
  )
}

/**
 * The result alone, for a host that shows it in a place of its own (a phone's sheet): the panel as a narrow box draws
 * it, and the people who watch. It stands at once, and a row keeps the sheet the table derives from its columns. Its
 * parts suspend into the host's boundary, so what the host puts under it arrives with it and nothing jumps.
 */
function Alone({
  view,
  now,
  size,
  messages,
  onIntent,
  before,
  round,
}: TableProps & { readonly round: RoundView }) {
  const format = useMemo(() => createFormat({ locale: messages.locale }), [messages.locale])
  const { ring, orderOf, watchers } = seating(view)
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const result = resultOf({
    round,
    before: before ?? null,
    seats: view.seats,
    orderOf,
    voters: roundStatus(view, now).voters,
  })
  const words = messages.result
  const decide = useCallback((card: Card) => onIntent({ type: 'settle', card }), [onIntent])
  return (
    <section className={cx(styles.alone, styles.side)} aria-label={words?.title ?? messages.table}>
      <Panel
        result={result}
        messages={messages}
        place="under"
        size={{ w: size.width, h: size.height }}
        decided={topic?.final?.round === round.id ? topic.final.label : null}
        roundNo={round.no}
        elapsed={null}
        onDecide={decide}
        expanded={false}
        onExpand={unmoved}
        pokes={null}
        self={view.self}
        summary
        still
        turning={false}
        ring={ring.length}
      />
      <Watching messages={messages} format={format} names={watchers.map((seat) => seat.name)} />
    </section>
  )
}

/**
 * The result card beside a felt, in a host's column (`part` `card`): the card the whole table draws in its own column
 * on a wide box, with the people who watch under it. It is as high as it is up to the box's height, and scrolls there.
 * Expanded, it widens over what stands at its start, to twice the box or 640 px, until the next round.
 */
function Beside(props: TableProps & { readonly round: RoundView; readonly turning: boolean }) {
  const { view, now, size, messages, onIntent, preferences, before, round, turning } = props
  const pokes = usePokes(props)
  const format = useMemo(() => createFormat({ locale: messages.locale }), [messages.locale])
  const { ring, orderOf, watchers } = seating(view)
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const result = resultOf({
    round,
    before: before ?? null,
    seats: view.seats,
    orderOf,
    voters: roundStatus(view, now).voters,
  })
  const words = messages.result
  const decide = useCallback((card: Card) => onIntent({ type: 'settle', card }), [onIntent])
  const [expanded, setExpanded] = useState(false)
  const [expandedIn, setExpandedIn] = useState(round.id)
  if (expandedIn !== round.id) {
    setExpandedIn(round.id)
    setExpanded(false)
  }
  const clock =
    messages.timer === undefined
      ? null
      : format.duration(Math.max(0, (round.revealedAt ?? now) - round.startedAt))
  const width = expanded ? Math.min(640, size.width * 2) : size.width
  const roles = motionVars(preferences.reducedMotion)
  // One region, the scroll area, which takes the focus where the card is taller than the box.
  return (
    <div
      className={cx(styles.alone, styles.beside)}
      style={
        {
          '--m-move': roles.move,
          '--m-enter': roles.enter,
          '--bw': px(size.width),
          '--w': px(width),
          '--h': px(size.height),
        } as Vars
      }
    >
      <ScrollArea className="max-h-full" fit="wrap" aria-label={words?.title ?? messages.table}>
        <div className={styles.side}>
          <Panel
            result={result}
            messages={messages}
            place="side"
            size={{ w: width, h: size.height }}
            decided={topic?.final?.round === round.id ? topic.final.label : null}
            roundNo={round.no}
            elapsed={clock === null ? null : (messages.timer?.reads(clock) ?? null)}
            onDecide={decide}
            expanded={expanded}
            onExpand={setExpanded}
            pokes={pokes}
            self={view.self}
            still={preferences.reducedMotion}
            turning={turning}
            ring={ring.length}
          />
          <Watching messages={messages} format={format} names={watchers.map((seat) => seat.name)} />
        </div>
      </ScrollArea>
    </div>
  )
}

/**
 * The people who watch, under a result card: nothing where nobody watches or the host passes no result's words. A
 * boundary of its own, so the first person who comes to watch never blanks the result over them.
 */
function Watching({
  messages,
  format,
  names,
  pending = null,
}: {
  readonly messages: TableMessages
  readonly format: ReturnType<typeof createFormat>
  readonly names: readonly string[]
  readonly pending?: ReactNode
}) {
  const words = messages.result
  if (words === undefined || names.length === 0) return null
  return (
    <Suspense fallback={pending}>
      <Spectators
        title={words.spectators}
        count={format.number(names.length)}
        names={joinNames(messages.locale, names)}
      />
    </Suspense>
  )
}

function Felt(
  props: TableProps & {
    readonly round: RoundView
    /** Reactions are offered and drawn. */
    readonly playful: boolean
    /** The round agreed, and its cards gather into the one stack in the middle. */
    readonly consensus: boolean
    /** The card the room decided on, where it lies in the middle of the felt; `null` where none does. */
    readonly middleCard: string | null
    /** The round to celebrate. */
    readonly cheer: string | null
    readonly thrown: TableProps['effects']
    readonly marks: Marks
  },
) {
  const {
    view,
    now,
    size,
    preferences,
    messages,
    onIntent,
    center,
    docked = false,
    part = 'all',
    hostCounts = false,
    hostReveals = false,
    emphasizeReveal = false,
    onResults,
    keyHints,
    seatSwitch,
    before,
    unsent = null,
    round,
    playful,
    consensus,
    middleCard,
    cheer,
    thrown,
    marks,
  } = props
  const pokes = usePokes(props)
  const revealed = round.state === 'revealed'
  const play = !preferences.reducedMotion
  const turning = play && marks.turn === 'reveal'
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const decided = topic?.final?.round === round.id ? topic.final : null
  const me = ownSeat(view)
  const votes = new Map(round.votes.map((vote) => [vote.seat, vote]))
  const mine = votes.get(view.self)?.card ?? null
  const { ring, orderOf, watchers } = seating(view)
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const handShown = !revealed && me?.role === 'player'
  const handKeys = useRovingKeys(
    hand.map((card) => card.label),
    unsent ?? mine?.label ?? null,
  )
  const reactionKeys = useRovingKeys(messages.reactions, null)
  // The plates of the others are one row too, in the list's order.
  const plateKeys = useRovingKeys(
    view.seats
      .filter((seat) => seat.index !== view.self && orderOf.has(seat.index))
      .map((seat) => String(seat.index)),
    null,
  )
  const format = useMemo(() => createFormat({ locale: messages.locale }), [messages.locale])
  const decideId = useId()
  const words = messages.result
  // The result beside the table, widened over the felt until the next round (a reset starts one too, with a new id).
  const [expanded, setExpanded] = useState(false)
  const [expandedIn, setExpandedIn] = useState(round.id)
  if (expandedIn !== round.id) {
    setExpandedIn(round.id)
    setExpanded(false)
  }

  // The countdown to an automatic reveal: the seconds left, and how much of the whole is left for its ring.
  const left = round.countdown === null ? null : Math.max(0, round.countdown.endsAt - now)
  const seconds = left === null ? null : Math.ceil(left / 1000)
  const whole = Math.max(1, view.room.settings.revealCountdown) * 1000
  // The timer: how long the round has been open, stopped by the reveal.
  const clock =
    messages.timer === undefined
      ? null
      : format.duration(Math.max(0, (round.revealedAt ?? now) - round.startedAt))

  // The result as data: the panel's model, and what the middle of the felt says of it.
  const result = resultOf({
    round,
    before: before ?? null,
    seats: view.seats,
    orderOf,
    voters: roundStatus(view, now).voters,
  })
  // The cards the room is offered to decide on.
  const candidates = decided === null ? result.candidates : []
  // Every other card of the deck the room can be decided on (one with a number), one step further away.
  const others =
    !revealed || decided !== null || messages.decideOther === undefined
      ? []
      : round.deck.cards.filter(
          (card) => card.value !== null && !candidates.some((offer) => offer.label === card.label),
        )
  const offered = candidates.length + (others.length === 0 ? 0 : 1)
  const layout = layoutOf({
    size,
    players: ring.length,
    ...handCountsOf({ view, preferences, messages }, round.deck),
    docked,
    expanded,
    part,
    settles: { count: offered, grouped: messages.decide !== undefined },
  })
  const wide = layout.mode === 'wide'
  const { table, rail, step, pot, box } = layout
  const middle = { x: table.x + table.w / 2, y: table.y + table.h / 2 }

  // What the middle of the felt holds once the cards are up: the average of a split, or a card over its word, the stack
  // of a consensus or the one the room decided on. Each has a height known here, so a card has its place before it leaves
  // for it. A decided card is a quarter larger than a seat's, and no larger than the middle holds.
  const wordH = wide ? 44 : 24
  const potOf = (card: 'stack' | 'decided' | null) => {
    const verdictH = card === null ? (wide ? 30 : 24) : wordH
    const scale =
      card === 'decided' ? Math.max(0.8, Math.min(1.25, (pot.h - wordH - 8) / step.cardH)) : 1
    const cardRoom = card === null ? 0 : card === 'stack' ? step.cardH + 28 : step.cardH * scale + 8
    return {
      verdictH,
      scale,
      cardRoom,
      at: { x: middle.x, y: pot.y + (pot.h - (cardRoom + verdictH)) / 2 + cardRoom / 2 },
    }
  }
  const {
    verdictH,
    cardRoom,
    at: stack,
  } = potOf(consensus ? 'stack' : middleCard === null ? null : 'decided')
  const lastVoter = round.votes.reduce((last, vote) => Math.max(last, vote.seat), -1)

  const landing = play && marks.landed

  // The cards of the round that just ended, on their way back to their seats.
  const swept = play && !revealed && marks.turn === 'fresh' ? marks.swept : null
  const sweptVotes = swept?.cards.map(({ label }) => ({
    card: hand.find((card) => card.label === label) ?? null,
  }))
  const sweptStacked =
    sweptVotes !== undefined &&
    swept?.decided === null &&
    !sweptVotes.some(({ card }) => card === null) &&
    summarize({ no: round.no, deck: round.deck, votes: sweptVotes }).consensus
  const sweptStack = potOf('stack').at
  const sweptLast = swept === null ? -1 : Math.max(-1, ...swept.cards.map((card) => card.seat))

  const roles = motionVars(!play)
  const rootVars: Vars = {
    '--m-move': roles.move,
    '--m-land': roles.land,
    '--m-flip': roles.flip,
    '--m-lift': roles.lift,
    '--m-enter': roles.enter,
    '--m-rise': roles.rise,
    '--m-fast': roles.fast,
    '--bw': px(box.w),
    '--bh': px(box.h),
    '--zoom': layout.zoom,
    '--rail': px(rail),
    '--cw': px(step.cardW),
    '--ch': px(step.cardH),
    '--ph': px(step.plateH),
    '--pp': px(step.plateH >= 20 ? 8 : step.plateH >= 17 ? 6 : step.plateH >= 16 ? 4 : 3),
  }

  /** Where a player is, for what is thrown at them or by them. */
  const spotOf = (seat: SeatIndex): Point | null => {
    const order = orderOf.get(seat)
    return order === undefined ? null : (layout.seats[order] ?? null)
  }

  /** Where a card lies in the stack of a consensus, seen from its seat: a little off the one before it. */
  const stacked = (to: Point, from: Point, nth: number, top: boolean) => ({
    x: px(to.x - from.x + (top ? 0 : ((nth * 37) % 7) - 3)),
    y: px(to.y - from.y - nth * 0.8),
    tilt: String(top ? 0 : (((nth * 53) % 9) - 4) * 2) + 'deg',
  })

  const seatCard = (seat: Seat, vote: VoteView | undefined, order: number): ReactNode => {
    const spot = layout.seats[order]
    if (spot === undefined) return null
    const rest = { x: px(spot.card.x - spot.x), y: px(spot.card.y - spot.y), tilt: '0deg' }
    const print = cardVars(step.cardW, revealed ? (vote?.card?.label ?? null) : null)
    const outline: Vars = { '--x': rest.x, '--y': rest.y }
    if (!revealed && unsent !== null && seat.index === view.self)
      return (
        <>
          <span
            className={cx(styles.atMid, styles.slot, styles.unsent)}
            style={outline}
            aria-hidden="true"
          />
          {messages.unsent === undefined ? null : (
            <span
              className={cx(styles.atMid, styles.unsentWord)}
              style={outline}
              data-testid="unsent-card"
            >
              {messages.unsent}
            </span>
          )}
        </>
      )
    if (vote === undefined) {
      return !revealed && seat.presence === 'active' ? (
        <span className={cx(styles.atMid, styles.slot)} style={outline} aria-hidden="true" />
      ) : null
    }
    const self = seat.index === view.self
    // One element from the moment a card lands to the end of its round: what changes on it (its place, its face) is
    // seen to change. Face down, one's own is also the way to take the vote back.
    const shown = revealed ? vote.card : null
    // A card that landed while the table watched travels from the hand (the viewer's own) or from its plate.
    const landed = shown === null && play && marks.dealt.has(seat.index)
    const inHand = self && mine !== null ? hand.findIndex((card) => card.label === mine.label) : -1
    const from = landed ? layout.hand.cards[inHand] : undefined
    // On a consensus the card leaves its spot for the one stack in the middle.
    const gathers = shown !== null && consensus
    const nth = round.votes.findIndex((candidate) => candidate.seat === seat.index)
    const home = gathers ? stacked(stack, spot, nth, seat.index === lastVoter) : rest
    const style: Vars = {
      '--x': home.x,
      '--y': home.y,
      '--tilt': home.tilt,
      '--gd': gathers && turning ? DELAY.gather(order, ring.length) : DELAY.none,
      '--fv': print.fv,
      '--lat': print.lat,
      '--ci': print.ci,
      '--d': turning ? DELAY.turn(order, ring.length) : DELAY.none,
      '--fx': px(from === undefined ? 0 : from.x - spot.x),
      '--fy': px(from === undefined ? 0 : from.y - spot.y),
      '--fs': from === undefined ? 0.4 : thousandth(layout.hand.face.w / step.cardW),
      '--fo': from === undefined ? 0 : 1,
    }
    return (
      <figure
        className={cx(
          styles.atMid,
          styles.card,
          landed && styles.dealt,
          self && shown === null && styles.mine,
          shown !== null && turning && styles.turning,
        )}
        style={style}
        aria-label={shown === null ? messages.cardBack : messages.card(shown)}
        data-card={shown?.label}
        data-card-of={shown === null ? undefined : seat.index}
      >
        <span className={styles.cardShadow} />
        <span className={styles.lift}>
          <span className={styles.flipper}>
            {shown === null ? null : <Face key="face" label={shown.label} />}
            {shown === null || turning ? <Back key="back" /> : null}
          </span>
        </span>
        {self && shown === null ? (
          <span className={styles.take}>
            <Pressable
              className="w-full"
              aria-label={messages.clear}
              onClick={() => onIntent({ type: 'clear' })}
            />
          </span>
        ) : null}
      </figure>
    )
  }

  /** A card of the round that ended: it turns face down where it lay and goes back to its seat's plate. */
  const sweptCard = (seat: Seat, order: number): ReactNode => {
    const spot = layout.seats[order]
    const nth = swept === null ? -1 : swept.cards.findIndex((card) => card.seat === seat.index)
    const card = swept?.cards[nth]
    if (spot === undefined || card === undefined) return null
    const home = sweptStacked
      ? stacked(sweptStack, spot, nth, seat.index === sweptLast)
      : { x: px(spot.card.x - spot.x), y: px(spot.card.y - spot.y), tilt: '0deg' }
    const print = cardVars(step.cardW, card.label)
    const style: Vars = {
      '--x': home.x,
      '--y': home.y,
      '--tilt': home.tilt,
      '--fv': print.fv,
      '--lat': print.lat,
      '--ci': print.ci,
      '--wx': px(spot.plate.x - spot.x),
      '--wy': px(spot.plate.y - spot.y),
      '--d': DELAY.sweep(order, ring.length),
    }
    return (
      <span
        className={cx(styles.atMid, styles.card, styles.swept)}
        style={style}
        aria-hidden="true"
      >
        <span className={styles.lift}>
          <span className={styles.flipper}>
            <Face key="face" label={card.label} />
            <Back key="back" />
          </span>
        </span>
      </span>
    )
  }

  /** The card of the decision over the middle: it lands, or leaves with the round that ended. */
  const decidedFace = (label: string, motion: string | false | undefined) => {
    const { scale, at } = potOf('decided')
    const width = step.cardW * scale
    const print = cardVars(width, label)
    const style: Vars = {
      '--x': px(at.x),
      '--y': px(at.y),
      '--cw': px(width),
      '--ch': px(step.cardH * scale),
      '--fv': print.fv,
      '--lat': print.lat,
      '--ci': print.ci,
    }
    return (
      <span
        key={label}
        className={cx(styles.atMid, styles.middleCard, motion)}
        style={style}
        data-testid="decided-card"
        aria-hidden="true"
      >
        <span className={styles.cardShadow} />
        <Face label={label} />
      </span>
    )
  }

  const seats = (
    <ul className={styles.seats} data-roving>
      {view.seats.map((seat) => {
        const vote = votes.get(seat.index)
        const status = seatStatus(view, seat).status
        const self = seat.index === view.self
        const label = messages.seat({ name: seat.name, self, status })
        const order = orderOf.get(seat.index)
        const spot = order === undefined ? undefined : layout.seats[order]
        if (order === undefined || spot === undefined) {
          // Someone who watches: named for a reader here, shown in the card of the people who watch.
          return (
            <li
              key={seat.index}
              className={styles.unseen}
              data-seat={seat.index}
              data-status={status}
              aria-label={label}
            />
          )
        }
        const plate = spot.plate
        const absent = status === 'away' || status === 'reconnecting' || status === 'gone'
        const seatAt: Vars = { '--x': px(spot.x), '--y': px(spot.y) }
        const plateAt: Vars = {
          '--x': px(plate.x - spot.x),
          '--y': px(plate.y - spot.y),
          '--a': thousandth(plate.a),
          '--pw': px(plate.w),
        }
        return (
          <li
            key={seat.index}
            className={cx(
              styles.at,
              styles.seat,
              self && styles.self,
              play && marks.shifted && styles.glides,
              play && marks.seated.has(seat.index) && styles.seated,
            )}
            style={seatAt}
            data-seat={seat.index}
            data-status={status}
            aria-label={label}
          >
            <span className={cx(styles.plate, TEXT[step.text])} style={plateAt}>
              <span className={styles.name} aria-hidden="true">
                {seat.name}
              </span>
              {absent && plate.w >= 124 && [...letters.segment(seat.name)].length <= 10 ? (
                <span className={styles.word} aria-hidden="true">
                  {messages.status(status)}
                </span>
              ) : null}
              {self || (messages.remove === undefined && !playful) ? null : (
                // The plate of another person opens their menu: throw something at them, or remove them from the room.
                <span className={styles.plateHit}>
                  <SeatMenu
                    seat={seat.index}
                    name={seat.name}
                    playful={playful}
                    keys={plateKeys(String(seat.index))}
                    messages={messages}
                    onIntent={onIntent}
                  />
                </span>
              )}
            </span>
            {seatCard(seat, vote, order)}
            {sweptCard(seat, order)}
          </li>
        )
      })}
    </ul>
  )

  // The middle of the felt: what the round waits for and the reveal, or how it came out.
  const figure = (value: number) => format.number(value, { maximumFractionDigits: 1 })
  let potBody: ReactNode
  if (revealed) {
    potBody = (
      <>
        {cardRoom === 0 ? null : (
          <span
            className={styles.stackRoom}
            style={{ '--room': px(cardRoom) } as Vars}
            aria-hidden="true"
          />
        )}
        <p
          className={cx(styles.verdict, turning && styles.fadeIn)}
          style={{ '--lines': px(verdictH), '--d': turning ? DELAY.outcome : DELAY.none } as Vars}
        >
          {/* The card in the middle shows the value: the words say it to a reader only. */}
          {decided === null ? null : (
            <span
              className={styles.unseen}
              data-testid="final-value-result"
              data-card={decided.label}
            >
              {middleCard === null ? null : messages.decided(decided.label)}
            </span>
          )}
          {middleCard !== null ? (
            <span
              className={cx(styles.outcome, landing && styles.fadeIn)}
              style={{ '--d': landing ? DELAY.word : DELAY.none } as Vars}
              aria-hidden="true"
            >
              {words?.decided ?? messages.decided(middleCard)}
            </span>
          ) : consensus && result.outcome !== null ? (
            <span className={styles.outcome}>{messages.outcome(result.outcome)}</span>
          ) : result.average === null ? null : (
            <span className={styles.figures} data-figures>
              {messages.average(figure(result.average))}
            </span>
          )}
        </p>
      </>
    )
  } else {
    // The card in the middle of the round that ended leaves first, then the middle fills again.
    const clearing =
      play && swept !== null && (swept.decided !== null || sweptStacked) && styles.fadeIn
    const after: Vars = { '--d': clearing === false ? DELAY.none : DELAY.word }
    // The round bar's count: a player who is gone without a card is not waited for.
    const status = roundStatus(view, now)
    const progress = messages.progress({ voted: status.voted, players: status.voters.length })
    potBody = (
      <>
        <p
          className={cx(styles.progress, left !== null && styles.counting, clearing)}
          style={after}
          data-progress
        >
          {hostCounts ? <span className={styles.unseen}>{progress}</span> : progress}
          {/* The ring on the reveal button shows the countdown; its words are for a reader only. A table announces
              nothing: its host does. */}
          {seconds === null ? null : (
            <span className={styles.unseen}>{messages.countdown(seconds)}</span>
          )}
        </p>
        {/* A docked host's own content in the middle (the invitation) is the next step there: the host's strip still
            reveals, and a phone's felt holds only one of the two. */}
        {hostReveals || (docked && center !== undefined) ? null : (
          <span className={cx(styles.nextStep, clearing)} style={after}>
            <span className={styles.potActions}>
              {/* Emphasised once nobody is left to wait for: an earlier reveal is the exception, unless the host says
                  revealing is the next step. */}
              <Button
                variant={emphasizeReveal || status.everyoneVoted ? 'primary' : 'secondary'}
                size={wide ? 'md' : 'sm'}
                data-testid="centre-reveal"
                disabled={round.votes.length === 0}
                onClick={() => onIntent({ type: 'reveal' })}
              >
                {left === null ? null : <CountdownRing left={Math.min(1, left / whole)} />}
                {messages.reveal}
              </Button>
              {seconds === null ? null : (
                <Button
                  variant="secondary"
                  size={wide ? 'md' : 'sm'}
                  data-testid="centre-cancel"
                  onClick={() => onIntent({ type: 'cancel' })}
                >
                  {messages.cancel}
                </Button>
              )}
            </span>
            {messages.reset === undefined ? null : (
              <span className={styles.reset}>
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid="centre-reset"
                  onClick={() => onIntent({ type: 'reset' })}
                >
                  {messages.reset}
                </Button>
              </span>
            )}
          </span>
        )}
      </>
    )
  }

  // The next steps: vote again, decide on one of the cards the round offers, or go on.
  // On a wide box they stand under the middle of the table, and give way where the reactions at the strip's end
  // need the room (a narrow box, long words).
  const actionsAt: Vars = {
    '--x': px(layout.actions.x),
    '--y': px(layout.actions.y),
    '--w': px(layout.actions.w),
    '--h': px(layout.actions.h),
    '--rw': px(wide && layout.reactions !== null ? layout.reactions.w + 12 : 0),
    '--d': turning ? DELAY.outcome : DELAY.none,
  }
  const again =
    decided === null ? (
      <Button
        variant="secondary"
        data-testid="centre-revote"
        onClick={() => onIntent({ type: 'revote' })}
      >
        {messages.revote}
      </Button>
    ) : null
  const otherCards =
    others.length === 0 ? null : (
      <Menu>
        <MenuTrigger render={<Button variant="secondary" data-testid="decide-other" />}>
          {messages.decideOther}
        </MenuTrigger>
        <MenuContent>
          <div className="grid grid-cols-4 gap-1">
            {others.map((card) => (
              <MenuItem
                key={card.label}
                data-testid="decide-card"
                data-card={card.label}
                aria-label={messages.settle(card)}
                className="justify-center"
                onClick={() => onIntent({ type: 'settle', card })}
              >
                {card.label}
              </MenuItem>
            ))}
          </div>
        </MenuContent>
      </Menu>
    )
  const settles =
    offered === 0 ? null : messages.decide === undefined ? (
      <span className={styles.settles}>
        {candidates.map((card) => (
          <Button
            key={card.label}
            variant="secondary"
            data-testid="decide-card"
            data-card={card.label}
            onClick={() => onIntent({ type: 'settle', card })}
          >
            {messages.settle(card)}
          </Button>
        ))}
        {otherCards}
      </span>
    ) : (
      <span className={styles.decide}>
        <span className={styles.decideLabel} id={decideId}>
          {messages.decide}
        </span>
        <ButtonGroup aria-labelledby={decideId} data-testid="decide" variant="secondary">
          {candidates.map((card) => (
            <Button
              key={card.label}
              data-testid="decide-card"
              data-card={card.label}
              aria-label={messages.settle(card)}
              onClick={() => onIntent({ type: 'settle', card })}
            >
              {card.label}
            </Button>
          ))}
          {otherCards}
        </ButtonGroup>
      </span>
    )
  const actions = revealed ? (
    <div
      className={cx(
        styles.at,
        styles.actions,
        wide ? styles.actionsRow : styles.actionsFill,
        turning && styles.fadeIn,
      )}
      style={actionsAt}
    >
      {/* A narrow box has the cards to decide on in a line of their own, over the other two, and reads so. */}
      {wide ? again : settles}
      {wide ? settles : again}
      <Button
        variant="primary"
        data-testid="centre-next"
        onClick={() => onIntent({ type: 'next' })}
      >
        {messages.next}
      </Button>
    </div>
  ) : null

  const decide = useCallback((card: Card) => onIntent({ type: 'settle', card }), [onIntent])
  const dealing = play && marks.turn === 'fresh'
  const handView =
    handShown && part !== 'felt' ? (
      // The room's end-to-end suite finds the hand and its cards by these ids (e2e/TESTIDS.md): every table carries them.
      <fieldset className={styles.hand} aria-label={messages.hand} data-testid="deck" data-roving>
        {hand.map((card, nth) => {
          const place = layout.hand.cards[nth]
          if (place === undefined) return null
          const selected = (unsent ?? mine?.label) === card.label
          const print = cardVars(layout.hand.face.w, card.label)
          const style: Vars = {
            '--x': px(place.x),
            '--y': px(place.y),
            '--fv': print.fv,
            '--lat': print.lat,
            '--ci': print.ci,
            '--cw': px(layout.hand.w),
            '--ch': px(layout.hand.h),
            '--d': dealing ? DELAY.hand(nth) : DELAY.none,
          }
          const typed = keyHints?.get(card.label)
          return (
            <span
              key={card.label}
              className={cx(
                styles.atMid,
                styles.handCard,
                selected && styles.played,
                dealing && styles.handIn,
              )}
              style={style}
            >
              <Pressable
                className="w-full rounded-ctrl"
                data-testid="card"
                data-card={card.label}
                {...handKeys(card.label)}
                aria-pressed={selected}
                aria-label={messages.voteFor({ card, selected })}
                onClick={() => onIntent(selected ? { type: 'clear' } : { type: 'vote', card })}
              >
                <Face label={card.label} />
              </Pressable>
              {typed === undefined ? null : (
                <span className={styles.keyHint} data-testid="key-hint" aria-hidden="true">
                  {typed}
                </span>
              )}
            </span>
          )
        })}
      </fieldset>
    ) : null

  const reactions = !playful ? null : (
    <div className={styles.reactions} data-roving>
      {messages.reactions.map((emoji) => (
        <span key={emoji} className={styles.reaction}>
          <Pressable
            className="w-full"
            aria-label={messages.react({ emoji, name: null })}
            onClick={() => onIntent({ type: 'react', emoji, to: null })}
            {...reactionKeys(emoji)}
          >
            {emoji}
          </Pressable>
        </span>
      ))}
    </div>
  )

  // Reactions in flight. One thrown at a player lands by the foot of that player's card spot; one thrown at the
  // table stays with the player who threw it, by the head of theirs. Each stays while the room keeps it.
  const perSpot = new Map<string, number>()
  const stickers = thrown.map((effect) => {
    const where = effect.to ?? effect.from
    const key = String(where) + (effect.to === null ? ':from' : ':to')
    const nth = perSpot.get(key) ?? 0
    perSpot.set(key, nth + 1)
    const seat = spotOf(where)
    if (seat === null) return null
    const order = orderOf.get(where)
    const spot = order === undefined ? undefined : layout.seats[order]
    if (spot === undefined) return null
    const land = {
      x: spot.card.x + step.cardW / 2 + 4 + nth * 12,
      y: spot.card.y + (effect.to === null ? 6 - step.cardH / 2 : step.cardH / 2 - 6),
    }
    const from = spotOf(effect.from) ?? middle
    const flying = play && marks.thrown.has(effect.id)
    const style: Vars = {
      '--x': px(land.x),
      '--y': px(land.y),
      '--sx': px(from.x - land.x),
      '--sy': px(from.y - land.y),
    }
    return (
      <span
        key={effect.id}
        className={cx(styles.atMid, styles.sticker, flying && styles.thrown)}
        style={style}
      >
        <span className={styles.arc}>{effect.emoji}</span>
      </span>
    )
  })

  // The dock part once revealed: where the hand was stand the cards to decide on and, under them, the step to a result
  // the host shows elsewhere. How the round came out is the felt's to say, which stands over the dock wherever a host
  // mounts the parts: the dock does not say it a second time.
  const results =
    onResults === undefined || messages.results === undefined ? null : (
      <span className={styles.results}>
        <Button
          variant="secondary"
          data-testid="show-results"
          aria-haspopup="dialog"
          onClick={onResults}
        >
          <ChevronUp aria-hidden className="size-icon" />
          {messages.results}
        </Button>
      </span>
    )
  const dockStrip =
    part !== 'dock' || !revealed || (settles === null && results === null) ? null : (
      <div
        className={cx(styles.at, styles.actions, styles.actionsFill, turning && styles.fadeIn)}
        style={actionsAt}
      >
        {settles}
        {results}
      </div>
    )

  const watching = watchers.length === 0 ? null : messages.spectators(watchers.length)
  // The host's switch stands where a spectator's cards would be; for a player, and once the cards to decide on stand
  // there, at the end of the reactions' row.
  const switched = part === 'dock' && seatSwitch !== undefined
  const switchAtHand = switched && me?.role === 'spectator' && dockStrip === null
  const switchInRow = switched && !switchAtHand
  const row = switchInRow ? dockRow(layout.dock) : reactions === null ? null : layout.reactions
  // The dock is no landmark of its own: the felt beside it is the table's.
  const Root = part === 'dock' ? 'div' : 'section'
  return (
    <Root
      className={cx(
        styles.root,
        wide ? styles.wide : styles.tall,
        part === 'dock' && styles.dock,
        (consensus || middleCard !== null) && styles.agreed,
        !play && styles.still,
      )}
      style={rootVars}
      aria-label={part === 'dock' ? undefined : messages.table}
    >
      {docked || part === 'dock' ? null : (
        <header
          className={cx(styles.at, styles.bar)}
          style={
            {
              '--x': px(layout.bar.x),
              '--y': px(layout.bar.y),
              '--w': px(layout.bar.w),
              '--h': px(layout.bar.h),
            } as Vars
          }
        >
          <p className={styles.topic}>{topic?.title ?? messages.untitledTopic}</p>
          <p className={styles.meta}>
            <span>{messages.round(round.no)}</span>
            {watching === null || (wide && words !== undefined) ? null : <span>{watching}</span>}
          </p>
          {clock === null || messages.timer === undefined ? null : (
            <p className={styles.timer}>
              <span className={styles.timerLabel}>{messages.timer.label}</span>
              <span className={styles.clock}>{clock}</span>
            </p>
          )}
        </header>
      )}

      {part === 'dock' ? null : (
        <>
          <div
            className={cx(styles.at, styles.table)}
            style={
              {
                '--x': px(table.x),
                '--y': px(table.y),
                '--w': px(table.w),
                '--h': px(table.h),
              } as Vars
            }
            aria-hidden="true"
          >
            <span className={styles.felt} />
          </div>

          <div
            className={cx(styles.at, styles.pot, revealed && styles.shownPot)}
            style={
              { '--x': px(pot.x), '--y': px(pot.y), '--w': px(pot.w), '--h': px(pot.h) } as Vars
            }
          >
            {center === undefined ? null : <div className={styles.center}>{center}</div>}
            {potBody}
          </div>

          {seats}
          {middleCard === null ? null : decidedFace(middleCard, landing && styles.landing)}
          {swept === null || swept.decided === null
            ? null
            : decidedFace(swept.decided, styles.leaving)}
        </>
      )}
      {row === null ? null : (
        <div
          className={cx(styles.at, styles.reactRow, switchInRow && styles.shared)}
          style={
            {
              '--x': px(row.x),
              '--y': px(row.y),
              '--w': px(row.w),
              '--h': px(row.h),
              '--rn': messages.reactions.length,
            } as Vars
          }
        >
          {reactions}
          {switchInRow ? seatSwitch : null}
        </div>
      )}
      {switchAtHand ? (
        <div className={cx(styles.at, styles.actions, styles.atHand)} style={actionsAt}>
          {seatSwitch}
        </div>
      ) : null}
      {handView}
      {dockStrip}
      {part === 'all' && wide ? actions : null}
      {part !== 'all' ? null : (
        // A part draws no result and no next steps: the host offers them.
        // On a narrow box the panel stands where the hand is, so it is there but unseen until the cards turn: the
        // reveal then only fills it, which keeps the reveal's first frames short.
        <div
          className={cx(
            styles.at,
            styles.panel,
            !wide && !revealed && styles.unlit,
            wide && expanded && styles.over,
          )}
          // The room's suite reads the revealed votes by this id (e2e/TESTIDS.md).
          data-testid={revealed ? 'result' : undefined}
          inert={!wide && !revealed}
          style={
            {
              '--x': px(layout.panel.x),
              '--y': px(layout.panel.y),
              '--w': px(layout.panel.w),
              '--h': px(layout.panel.h),
            } as Vars
          }
        >
          <ScrollArea className="max-h-full" fit="wrap" aria-label={words?.title ?? messages.table}>
            <div className={styles.side}>
              {/* The boundaries are here, so the table never gives way to a host's while the result card loads. */}
              <Suspense fallback={pending}>
                <Panel
                  result={result}
                  messages={messages}
                  place={wide ? 'side' : 'under'}
                  size={layout.panel}
                  decided={decided?.label ?? null}
                  roundNo={round.no}
                  elapsed={clock === null ? null : (messages.timer?.reads(clock) ?? null)}
                  onDecide={decide}
                  expanded={expanded}
                  onExpand={setExpanded}
                  pokes={pokes}
                  self={view.self}
                  still={!play}
                  turning={turning}
                  ring={ring.length}
                />
              </Suspense>
              <Watching
                messages={messages}
                format={format}
                names={watchers.map((seat) => seat.name)}
                pending={pending}
              />
            </div>
          </ScrollArea>
        </div>
      )}
      {part === 'all' && !wide ? actions : null}
      {part === 'dock' ? null : (
        <div className={styles.fx} aria-hidden="true">
          {stickers}
          {cheer === null ? null : (
            <Celebration key={cheer} x={stack.x / box.w} y={stack.y / box.h} />
          )}
        </div>
      )}
    </Root>
  )
}
