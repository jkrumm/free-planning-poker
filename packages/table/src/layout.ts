/**
 * The table's geometry, in CSS pixels, from the box the host gives it. Everything the stylesheet places arrives from
 * here as a custom property, so the browser lays out exactly what was checked here: no card or name overlaps another
 * in a box 360 to 1920 px wide and at least 640 px high (layout.test.ts). In a lower box no step may fit, and the last,
 * smallest step stands regardless: the host gives the table a box that tall (row v9-table-mount). A host that needs
 * less mounts the table in two parts (`TableProps.part`): the felt, whose floor follows the seats (`feltFloor`), and
 * the dock with the hand under it (`dockHeight`).
 *
 * The table is a stadium (two straight sides, two round ends) seen from above: lying on a laptop and a wall screen,
 * standing on a phone. A seat is a name plate on the rail, evenly spaced, the viewer at the bottom centre and the
 * others clockwise; each card lies on the felt in front of its plate.
 *
 * Nothing here depends on the phase of the round. The table, the plates and the card spots stand where they stand
 * before and after the reveal; what the round shows changes inside fixed places: the middle of the felt, the strip
 * under the table that holds the hand while people vote and the next steps afterwards, and the result's panel.
 * Above it all runs one bar that only informs: the topic, the round, the timer. What a person presses stands under
 * the table, on a narrow box in reach of a thumb: the reactions, the hand, the next steps.
 */
import { SPECIAL_CARDS } from '@fpp/room-core/types'
import type { TablePart, TableProps, TableSize } from './contract.ts'

/** Calm mode and a room without reactions draw none: the one rule the table and a host that sizes its box by it share. */
export const playfulOf = ({
  view,
  preferences,
}: Pick<TableProps, 'view' | 'preferences'>): boolean =>
  !preferences.calm && view.room.settings.reactions !== false

/** What of a round the layout counts: the hand (the deck and the special cards) and the reactions the person may throw. */
export function handCountsOf(
  props: Pick<TableProps, 'view' | 'preferences' | 'messages'>,
  deck: { readonly cards: readonly unknown[] },
): { readonly handCount: number; readonly reactionCount: number } {
  return {
    handCount: deck.cards.length + SPECIAL_CARDS.length,
    reactionCount: playfulOf(props) ? props.messages.reactions.length : 0,
  }
}

export type Point = { readonly x: number; readonly y: number }
export type Rect = Point & { readonly w: number; readonly h: number }

export type TextStep = 'md' | 'sm' | 'xs' | 'micro'

/** One size of seat: the plate with the name and the card in front of it. */
export type SeatStep = {
  readonly plateW: number
  readonly plateH: number
  readonly cardW: number
  readonly cardH: number
  readonly text: TextStep
}

/**
 * A name plate: the point it hangs from, its height, the most it may grow to, and how much of it lies before that
 * point (0.5 centres it, 1 lets it grow away from the table on the starting side).
 */
export type Plate = Point & { readonly w: number; readonly h: number; readonly a: number }

export type SeatSpot = Point & {
  readonly plate: Plate
  /** The card's centre on the felt. */
  readonly card: Point
}

export type Layout = {
  readonly mode: 'wide' | 'tall'
  /** The whole table is drawn this much larger, on a wall screen. */
  readonly zoom: number
  /** The box in the table's own pixels: the host's box divided by the zoom. */
  readonly box: { readonly w: number; readonly h: number }
  readonly pad: number
  /** The bar above the table: the topic and the round at its start, the timer at its end. */
  readonly bar: Rect
  readonly table: Rect
  readonly rail: number
  readonly step: SeatStep
  /** By ring order: the viewer first, then clockwise. */
  readonly seats: readonly SeatSpot[]
  /** The free middle of the felt. */
  readonly pot: Rect
  /** The box a card of the hand is pressed in, and the card drawn in it (smaller than the box in the dock part). */
  readonly hand: {
    readonly w: number
    readonly h: number
    readonly face: { readonly w: number; readonly h: number }
    readonly cards: readonly Point[]
  }
  /** The strip under the table: the hand while people vote, the next steps afterwards. */
  readonly dock: Rect
  /** The result's panel: a column beside the table on a wide box, the strip under the table on a narrow one. */
  readonly panel: Rect
  /** Where the next steps stand. */
  readonly actions: Rect
  /**
   * The reactions, where a hand reaches them: a row above the hand on a narrow box, a row at the end of the strip under
   * the table on a wide one. `null` where the person has none.
   */
  readonly reactions: Rect | null
}

export type LayoutInput = {
  readonly size: TableSize
  readonly players: number
  readonly handCount: number
  /** How many reactions the person may throw; none in a calm room. */
  readonly reactionCount: number
  /** `TableProps.part`: a part is laid out in a box of its own. */
  readonly part?: TablePart
  /** The host draws the round's strip (`TableProps.docked`): no bar above the table. */
  readonly docked?: boolean
  /** The result beside the table is widened over the felt; a narrow box has nothing to widen. */
  readonly expanded?: boolean
  /** The cards the next steps offer to decide on; `grouped` where one word labels them all (`messages.decide`). */
  readonly settles?: { readonly count: number; readonly grouped: boolean }
}

/**
 * The lines of the next steps on a narrow box, counted rather than left to the browser, so they stand inside the box
 * in every language: the cards to decide on (one group on one line, whole sentences two to a line), then vote again
 * and the next topic.
 */
export function stepLines({ settles }: LayoutInput): number {
  const offered =
    settles === undefined || settles.count === 0
      ? 0
      : settles.grouped
        ? 1
        : Math.ceil(settles.count / 2)
  return offered + 1
}

/**
 * The height of the next steps: a line is `lineH`, except the group of cards to decide on, which is 44 px tall (a
 * thumb's target). Both are fixed px here; the buttons of the group take basalt-space times 11 in table.module.css,
 * which is the same 44 px at the default root size and moves apart from it only if the root font size changes.
 */
export function stepsHeight(input: LayoutInput, lineH: number): number {
  const grouped = input.settles !== undefined && input.settles.count > 0 && input.settles.grouped
  return grouped ? 44 + lineH : stepLines(input) * lineH
}

/** From this width of its box the table lies wide, with the result in a column of its own beside it (the room's stage reads it, apps/room/src/shell/layout.ts). */
export const WIDE_BOX_PX = 1100
/** The least width of that result column; it grows with the box up to 400 px. */
export const RESULT_COLUMN_PX = 340

const clamp = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))
const round = (value: number) => Math.round(value)
const even = (value: number) => Math.round(value / 2) * 2

const WIDE_STEPS: readonly SeatStep[] = [
  { plateW: 136, plateH: 24, cardW: 50, cardH: 70, text: 'sm' },
  { plateW: 118, plateH: 22, cardW: 44, cardH: 62, text: 'sm' },
  { plateW: 102, plateH: 20, cardW: 38, cardH: 54, text: 'xs' },
  { plateW: 88, plateH: 19, cardW: 34, cardH: 48, text: 'xs' },
  { plateW: 76, plateH: 17, cardW: 30, cardH: 42, text: 'micro' },
  { plateW: 64, plateH: 16, cardW: 26, cardH: 36, text: 'micro' },
  // The last resort of a crowded, low box (26 to 30 players at 640 px high): nothing touches, the names stay.
  { plateW: 56, plateH: 15, cardW: 22, cardH: 30, text: 'micro' },
]

const TALL_STEPS: readonly SeatStep[] = [
  { plateW: 70, plateH: 18, cardW: 34, cardH: 48, text: 'xs' },
  { plateW: 64, plateH: 17, cardW: 30, cardH: 42, text: 'micro' },
  { plateW: 58, plateH: 16, cardW: 24, cardH: 34, text: 'micro' },
  { plateW: 58, plateH: 15, cardW: 20, cardH: 28, text: 'micro' },
  { plateW: 56, plateH: 14, cardW: 17, cardH: 24, text: 'micro' },
  // The last resort of a phone with 26 to 30 players: the cards carry their value only, and nothing touches.
  { plateW: 52, plateH: 13, cardW: 15, cardH: 21, text: 'micro' },
]

/** The rail's centre line: a rounded rectangle whose ends are half circles, walked from the bottom centre clockwise. */
function ringOf(rect: Rect, inset: number) {
  const w = rect.w - 2 * inset
  const h = rect.h - 2 * inset
  const r = Math.max(1, Math.min(w, h) / 2)
  const sx = Math.max(0, w - 2 * r)
  const sy = Math.max(0, h - 2 * r)
  const quarter = (Math.PI * r) / 2
  const length = 2 * sx + 2 * sy + 4 * quarter
  const x0 = rect.x + inset
  const y0 = rect.y + inset
  const at = (distance: number) => {
    let s = ((distance % length) + length) % length
    if (s <= sx / 2) return { x: x0 + w / 2 - s, y: y0 + h, nx: 0, ny: -1 }
    s -= sx / 2
    if (s <= quarter) {
      const a = s / r
      return {
        x: x0 + r - r * Math.sin(a),
        y: y0 + h - r + r * Math.cos(a),
        nx: Math.sin(a),
        ny: -Math.cos(a),
      }
    }
    s -= quarter
    if (s <= sy) return { x: x0, y: y0 + h - r - s, nx: 1, ny: 0 }
    s -= sy
    if (s <= quarter) {
      const a = s / r
      return {
        x: x0 + r - r * Math.cos(a),
        y: y0 + r - r * Math.sin(a),
        nx: Math.cos(a),
        ny: Math.sin(a),
      }
    }
    s -= quarter
    if (s <= sx) return { x: x0 + r + s, y: y0, nx: 0, ny: 1 }
    s -= sx
    if (s <= quarter) {
      const a = s / r
      return {
        x: x0 + w - r + r * Math.sin(a),
        y: y0 + r - r * Math.cos(a),
        nx: -Math.sin(a),
        ny: Math.cos(a),
      }
    }
    s -= quarter
    if (s <= sy) return { x: x0 + w, y: y0 + r + s, nx: -1, ny: 0 }
    s -= sy
    if (s <= quarter) {
      const a = s / r
      return {
        x: x0 + w - r + r * Math.cos(a),
        y: y0 + h - r + r * Math.sin(a),
        nx: -Math.cos(a),
        ny: -Math.sin(a),
      }
    }
    s -= quarter
    return { x: x0 + w - r - s, y: y0 + h, nx: 0, ny: -1 }
  }
  return { length, at }
}

const centred = (centre: Point, w: number, h: number): Rect => ({
  x: centre.x - w / 2,
  y: centre.y - h / 2,
  w,
  h,
})

/** The box a plate fills when its name is as long as it may be. */
const plateRect = (plate: Plate): Rect => ({
  x: plate.x - plate.a * plate.w,
  y: plate.y - plate.h / 2,
  w: plate.w,
  h: plate.h,
})

const overlaps = (a: Rect, b: Rect, margin: number) =>
  a.x < b.x + b.w + margin &&
  b.x < a.x + a.w + margin &&
  a.y < b.y + b.h + margin &&
  b.y < a.y + a.h + margin

type Placed = {
  readonly seats: readonly SeatSpot[]
  readonly pot: Rect
  readonly fits: boolean
}

/**
 * The seats of one step around one table, the free middle they leave, and whether nothing touches. On a wide box a
 * plate hangs from the rail outwards, so no name covers the felt; a narrow box has no room beside the table, so
 * there a plate lies across the rail and its card moves further in.
 */
function place(input: {
  readonly table: Rect
  readonly rail: number
  readonly step: SeatStep
  readonly players: number
  readonly bounds: Rect
  readonly minPot: { readonly w: number; readonly h: number }
  readonly hang: boolean
}): Placed {
  const { table, rail, step, players, bounds, minPot, hang } = input
  const ring = ringOf(table, rail / 2)
  const middle = { x: table.x + table.w / 2, y: table.y + table.h / 2 }
  const count = Math.max(1, players)
  const hold = rail / 2 - 2
  const points = Array.from({ length: players }, (_, order) =>
    ring.at((order * ring.length) / count),
  )

  // Plates first: each hangs from its point, as wide as the box lets it.
  const plates = points.map((p): Plate => {
    const ax = Math.abs(p.nx)
    const ay = Math.abs(p.ny)
    if (!hang) {
      const half = Math.min(p.x - bounds.x, bounds.x + bounds.w - p.x)
      return { x: p.x, y: p.y, w: Math.min(step.plateW, 2 * half), h: step.plateH, a: 0.5 }
    }
    const a = (1 + p.nx) / 2
    const x = p.x + p.nx * hold
    // Off the rail's line on a round end, far enough that its inner corner stays off the felt.
    const lift = clamp(
      0,
      (ax * (1 - ax) * step.plateW) / (2 * Math.max(ay, 0.35)) + (ay * step.plateH) / 2 - hold * ay,
      step.plateH + 8,
    )
    const before = a <= 0 ? Infinity : (x - bounds.x) / a
    const after = a >= 1 ? Infinity : (bounds.x + bounds.w - x) / (1 - a)
    return {
      x,
      y: p.y - Math.sign(p.ny) * lift,
      w: Math.min(step.plateW, before, after),
      h: step.plateH,
      a,
    }
  })
  const sameLine = (one: Plate, two: Plate) => Math.abs(one.y - two.y) < step.plateH + 1
  const widths = plates.map((plate) => plate.w)
  if (hang) {
    // Two neighbours on one line share the room between them.
    for (let i = 0; i < players; i += 1) {
      if (players < 2) break
      const j = (i + 1) % players
      const one = plates[i]!
      const two = plates[j]!
      if (i === j || !sameLine(one, two)) continue
      const [first, second, f, s] = one.x <= two.x ? [one, two, i, j] : [two, one, j, i]
      const room = second.x - first.x - 3
      if (widths[f]! * (1 - first.a) + widths[s]! * second.a <= room) continue
      const share = room / (1 - first.a + second.a)
      widths[f] = Math.min(widths[f]!, share)
      widths[s] = Math.min(widths[s]!, share)
    }
  } else if (players > 1) {
    // Around a round end of a standing table the plates of a large room stand on one line. There they are packed
    // from the table's middle outwards: each keeps its seat under it and leans away from the middle as far as its
    // neighbour lets it, so every name gets the most letters the line has.
    const near = (i: number, j: number) =>
      sameLine(plates[i]!, plates[j]!) && Math.abs(plates[i]!.x - plates[j]!.x) < step.plateW + 3
    const walk = (first: number, direction: 1 | -1, side: 1 | -1) => {
      // The seats of one line on one side of the middle, walking away from it along the ring.
      const line: number[] = []
      for (let k = 0, i = first; k < players; k += 1, i = (i + direction + players) % players) {
        if ((plates[i]!.x - middle.x) * side < 1.5) break
        if (line.length > 0 && !near(line.at(-1)!, i)) break
        line.push(i)
      }
      return line
    }
    for (const end of [0, Math.floor(players / 2)]) {
      // The seats about this end's middle: the one that sits on it, if any, and the first to either side. Clockwise
      // from the bottom the ring runs to the start side; across the top it runs to the end side.
      const top = points[end]!.ny > 0
      const about = [-2, -1, 0, 1, 2]
        .map((offset) => (end + offset + 2 * players) % players)
        .filter((seat, nth, all) => all.indexOf(seat) === nth && points[seat]!.ny > 0 === top)
        .toSorted((a, b) => plates[a]!.x - plates[b]!.x)
      const centre = about.find((seat) => Math.abs(plates[seat]!.x - middle.x) < 1.5) ?? null
      const after = about.find((seat) => plates[seat]!.x - middle.x >= 1.5)
      const before = about.findLast((seat) => middle.x - plates[seat]!.x >= 1.5)
      const lines = [
        { seats: after === undefined ? [] : walk(after, top ? 1 : -1, 1), side: 1 },
        { seats: before === undefined ? [] : walk(before, top ? -1 : 1, -1), side: -1 },
      ]
      const joined = (line: { seats: number[] }) =>
        centre !== null && line.seats.length > 0 && near(centre, line.seats[0]!)
      const meet =
        centre === null &&
        lines.every((line) => line.seats.length > 0) &&
        near(lines[0]!.seats[0]!, lines[1]!.seats[0]!)
      if (!meet && !lines.some((line) => line.seats.length > 1 || joined(line))) continue
      for (let width = step.plateW; width >= 24; width -= 2) {
        const set: { seat: number; from: number }[] = []
        let fine = true
        for (const line of lines) {
          let edge =
            centre === null ? (meet ? -1.5 : -Infinity) : joined(line) ? width / 2 : -Infinity
          for (const seat of line.seats) {
            // Distances from the middle, growing outwards on this side.
            const reach = (plates[seat]!.x - middle.x) * line.side
            const from = Math.max(edge + 3, reach - width / 2)
            if (from > reach - 4) fine = false
            set.push({ seat, from: from * line.side })
            edge = from + width
          }
        }
        if (!fine && width > 24) continue
        if (centre !== null) widths[centre] = Math.min(widths[centre]!, width)
        for (const { seat, from } of set) {
          const plate = plates[seat]!
          const start = from >= 0 ? middle.x + from : middle.x + from - width
          const low = Math.max(bounds.x, start)
          const high = Math.min(bounds.x + bounds.w, start + width)
          widths[seat] = high - low
          plates[seat] = {
            ...plate,
            w: high - low,
            a: clamp(0, (plate.x - low) / Math.max(1, high - low), 1),
          }
        }
        break
      }
    }
  }
  const least = hang ? step.plateW * 0.6 : Math.min(34, step.plateW * 0.6)
  let fits = widths.every((width) => width >= least)

  const seats: SeatSpot[] = points.map((p, order) => {
    const plate: Plate = {
      ...plates[order]!,
      x: round(plates[order]!.x),
      y: round(plates[order]!.y),
      w: Math.floor(Math.max(24, widths[order]!)),
    }
    const own = plateRect(plate)
    const support = (Math.abs(p.nx) * step.cardW + Math.abs(p.ny) * step.cardH) / 2
    let reach = rail / 2 + 8 + support
    let card: Point = { x: p.x + p.nx * reach, y: p.y + p.ny * reach }
    // The card clears its own name: further onto the felt, never sideways, so it stays in front of its plate.
    for (let tries = 0; tries < 40; tries += 1) {
      if (!overlaps(centred(card, step.cardW, step.cardH), own, 3)) break
      reach += 2
      card = { x: p.x + p.nx * reach, y: p.y + p.ny * reach }
    }
    return { x: round(p.x), y: round(p.y), plate, card: { x: round(card.x), y: round(card.y) } }
  })

  const pieces = seats.map((seat) => ({
    plate: plateRect(seat.plate),
    card: centred(seat.card, step.cardW, step.cardH),
  }))
  for (let a = 0; a < pieces.length && fits; a += 1)
    for (let b = a + 1; b < pieces.length && fits; b += 1) {
      const one = pieces[a]!
      const two = pieces[b]!
      fits =
        !overlaps(one.plate, two.plate, 1) &&
        !overlaps(one.card, two.card, 3) &&
        !overlaps(one.card, two.plate, 2) &&
        !overlaps(one.plate, two.card, 2)
    }

  // The free middle: the largest box around the table's centre that no card reaches.
  let hx = table.w / 2 - rail - 10
  let hy = table.h / 2 - rail - 10
  for (const piece of pieces) {
    const dx = Math.abs(piece.card.x + piece.card.w / 2 - middle.x) - piece.card.w / 2 - 10
    const dy = Math.abs(piece.card.y + piece.card.h / 2 - middle.y) - piece.card.h / 2 - 10
    if (dx >= hx || dy >= hy) continue
    if (Math.max(0, dx) * hy >= hx * Math.max(0, dy)) hx = Math.max(0, dx)
    else hy = Math.max(0, dy)
  }
  const pot = {
    x: round(middle.x - hx),
    y: round(middle.y - hy),
    w: round(2 * hx),
    h: round(2 * hy),
  }
  if (pot.w < minPot.w || pot.h < minPot.h) fits = false
  return { seats, pot, fits }
}

/** The bar above the table: one line on a wide box, two on a narrow one. A docked table has none. */
const barOf = (box: Layout['box'], wide: boolean, docked: boolean) => {
  const pad = wide ? 16 : 6
  const bar: Rect = { x: pad, y: pad, w: box.w - 2 * pad, h: docked ? 0 : wide ? 40 : 38 }
  return { pad, bar, top: docked ? pad : bar.y + bar.h + (wide ? 12 : 4) }
}

/** The table in the room it has: the largest seats that hold everyone, and whether anything touches. */
function seatTable(area: Rect, wide: boolean, players: number) {
  // A thin rail: a rim of wood around the felt, not a band.
  const rail = wide ? 20 : 12
  const steps = wide ? WIDE_STEPS : TALL_STEPS
  // The middle holds only the round's state: who has voted and the reveal, then how it came out.
  const minPot = wide ? { w: 250, h: 110 } : { w: 118, h: 96 }
  const tableIn = (step: SeatStep, shape: number): Rect => {
    // Beside the table a plate needs its room: its whole hang on a wide box (a long name is cut a little sooner
    // at the very ends), half of itself on a narrow one.
    const reach = wide
      ? Math.max(0, Math.min(step.plateW, 104) - rail + 2)
      : step.plateW / 2 - rail / 2 + 1
    const inner = { x: area.x + reach, y: area.y + 2, w: area.w - 2 * reach, h: area.h - 4 }
    // A card table is longer than it is wide: at least `shape` times, lying on a wide box and standing on a narrow
    // one, where the room allows. Whole multiples of four, so its pieces meet on whole pixels.
    const w = Math.floor(Math.min(inner.w, wide ? inner.w : inner.h / shape) / 4) * 4
    const h = Math.floor(Math.min(inner.h, wide ? w / shape : inner.h) / 4) * 4
    return { x: even(inner.x + (inner.w - w) / 2), y: even(inner.y + (inner.h - h) / 2), w, h }
  }
  const seatsAt = (step: SeatStep, shape: number) => {
    const table = tableIn(step, shape)
    const placed = place({
      table,
      rail,
      step,
      players,
      bounds: area,
      minPot,
      hang: wide,
    })
    return { table, step, rail, placed }
  }
  // On a wide box the shape comes before the size of a seat: a longer table with smaller seats, then a rounder one.
  // On a narrow box the size of a seat comes first: the tallest oval that holds the larger cards.
  const tries = wide
    ? [1.4, 1.22, 1].flatMap((shape) => steps.map((step) => ({ step, shape })))
    : steps.flatMap((step) => [1.2, 1.1, 1].map((shape) => ({ step, shape })))
  for (const { step, shape } of tries) {
    const built = seatsAt(step, shape)
    if (built.placed.fits) return built
  }
  return seatsAt(steps.at(-1)!, 1)
}

/**
 * The dock part, from its top: a row of reactions, then the hand in two rows, where the cards to decide on and the
 * outcome stand once revealed. A card is pressed in a box at least 44 px each way and drawn smaller inside it.
 * Fixed px. `keyHint` is the key badge's hang below its card: table.module.css offsets it by 1.5 basalt-space, which
 * is 6 px at the default root size.
 */
const DOCK = {
  pad: 4,
  react: 44,
  gap: 8,
  hit: 44,
  cellW: 52,
  cellH: 52,
  insetX: 4,
  insetY: 2,
  keyHint: 6,
}

/** The hand of the dock part in a box this wide: its cards in a row, and rows enough for them. */
function dockHand(width: number, handCount: number) {
  const room = width - 2 * DOCK.pad
  const most = Math.max(1, Math.floor(room / DOCK.hit))
  const rows = Math.max(1, Math.ceil(handCount / most))
  const perRow = Math.max(1, Math.ceil(handCount / rows))
  const w = Math.min(DOCK.cellW, Math.floor(room / perRow))
  const face = { w: w - 2 * DOCK.insetX, h: DOCK.cellH - 2 * DOCK.insetY }
  return { rows, perRow, w, h: DOCK.cellH, face }
}

/**
 * The height of the dock part, from its width and the deck alone: never from the phase, the role, the number of seats
 * or whether reactions are offered. Two rows of cards; a deck too long for two (more than 16 cards at 360 px) takes a
 * third rather than give a card less than 44 px.
 */
export function dockHeight(width: number, handCount: number): number {
  const rows = Math.max(2, dockHand(width, handCount).rows)
  return DOCK.pad + DOCK.react + DOCK.gap + rows * DOCK.cellH + DOCK.keyHint
}

/** The cards of a hand, row by row, each row centred on `centre`. */
const handPoints = (input: {
  readonly count: number
  readonly perRow: number
  readonly centre: number
  readonly top: number
  readonly w: number
  readonly h: number
  readonly gap: number
}): Point[] =>
  Array.from({ length: input.count }, (_, nth) => {
    const { count, perRow, centre, top, w, h, gap } = input
    const row = Math.floor(nth / perRow)
    const inRow = Math.min(perRow, count - row * perRow)
    const offset = (nth % perRow) - (inRow - 1) / 2
    return {
      x: round(centre + offset * (w + gap)),
      y: round(top + h / 2 + row * (h + gap)),
    }
  })

const NOWHERE: Rect = { x: 0, y: 0, w: 0, h: 0 }

function dockLayout({ size, handCount, reactionCount }: LayoutInput): Layout {
  const box = { w: size.width, h: size.height }
  const { pad } = DOCK
  const { rows, perRow, w, h, face } = dockHand(box.w, handCount)
  const room = box.w - 2 * pad
  const strip: Rect = {
    x: pad,
    y: pad + DOCK.react + DOCK.gap,
    w: room,
    h: Math.max(2, rows) * h,
  }
  const cards = handPoints({
    count: handCount,
    perRow,
    centre: box.w / 2,
    top: strip.y + (strip.h - rows * h) / 2,
    w,
    h,
    gap: 0,
  })
  return {
    mode: 'tall',
    zoom: 1,
    box,
    pad,
    bar: NOWHERE,
    table: NOWHERE,
    rail: 0,
    step: TALL_STEPS[0]!,
    seats: [],
    pot: NOWHERE,
    hand: { w, h, face, cards },
    dock: { x: pad, y: pad, w: room, h: box.h - 2 * pad },
    panel: NOWHERE,
    actions: strip,
    reactions: reactionCount === 0 ? null : { x: pad, y: pad, w: room, h: DOCK.react },
  }
}

/** The room a felt part's table has: the whole box under the bar, if it draws one. */
function feltArea(box: Layout['box'], wide: boolean, docked: boolean) {
  const { pad, bar, top } = barOf(box, wide, docked)
  const area: Rect = { x: pad, y: top, w: box.w - 2 * pad, h: box.h - pad - top }
  return { pad, bar, area }
}

/** The felt part: the table in the whole box. The hand is the dock's, below, so a card is dealt from the bottom edge. */
function feltLayout({ size, players, handCount, docked = false }: LayoutInput): Layout {
  // A wall screen draws it larger; a low box on a wide screen is never drawn smaller than it is.
  const zoom =
    size.width >= 1600
      ? Math.max(1, Math.round(Math.min(size.width / 1280, size.height / 720) * 100) / 100)
      : 1
  const box = { w: size.width / zoom, h: size.height / zoom }
  const wide = box.w >= WIDE_BOX_PX && box.h >= 520
  const { pad, bar, area } = feltArea(box, wide, docked)
  const { table, rail, step, placed } = seatTable(area, wide, players)
  const { w, h, face } = dockHand(Math.min(box.w, 430), handCount)
  const edge = { x: round(box.w / 2), y: round(box.h) }
  return {
    mode: wide ? 'wide' : 'tall',
    zoom,
    box,
    pad,
    bar,
    table,
    rail,
    step,
    seats: placed.seats,
    pot: placed.pot,
    hand: { w, h, face, cards: Array.from({ length: handCount }, () => edge) },
    dock: NOWHERE,
    panel: NOWHERE,
    actions: NOWHERE,
    reactions: null,
  }
}

/**
 * The least height of a felt part that holds this many players, in a box this wide (a phone's, unless said; under
 * 1100 px, where the seats stand in the narrow layout), docked unless said. A host with less scrolls the felt.
 */
export function feltFloor(
  players: number,
  { width = 360, docked = true }: { readonly width?: number; readonly docked?: boolean } = {},
): number {
  for (let height = 200; height < 1600; height += 8) {
    const { area } = feltArea({ w: width, h: height }, false, docked)
    if (seatTable(area, false, players).placed.fits) return height
  }
  return 1600
}

export function layoutOf(input: LayoutInput): Layout {
  if (input.part === 'dock') return dockLayout(input)
  if (input.part === 'felt') return feltLayout(input)
  return wholeLayout(input).layout
}

/** The whole table in one box, and whether every seat of it fits the box (the host sizes its box by this, see `tableFloor`). */
function wholeLayout(input: LayoutInput): { readonly layout: Layout; readonly fits: boolean } {
  const { size, players, handCount, reactionCount, docked = false, expanded = false } = input
  const zoom =
    size.width >= 1600 ? Math.round(Math.min(size.width / 1280, size.height / 720) * 100) / 100 : 1
  const box = { w: size.width / zoom, h: size.height / zoom }
  // From 1100 px the result has a column of its own beside the table; under that it stands under the table.
  const wide = box.w >= WIDE_BOX_PX && box.h >= 520
  const mode = wide ? 'wide' : 'tall'
  const { pad, bar, top } = barOf(box, wide, docked)
  const sideW = wide ? round(clamp(RESULT_COLUMN_PX, box.w * 0.3, 400)) : 0
  const mainW = wide ? box.w - 2 * pad - sideW - 20 : box.w - 2 * pad
  const stepsH = wide ? 44 : 40
  // Every line of the next steps on a narrow box takes its height from the result over them, never from the table.
  const actionsH = stepsHeight(input, stepsH)
  // On a narrow box the reactions are a row of their own at the head of the strip under the table; on a wide one
  // they stand at the end of that strip, beside the hand, which leaves them their room on both sides so it stays
  // under the middle of the table.
  const reactRow = wide || reactionCount === 0 ? 0 : 34
  const reactW = reactionCount === 0 ? 0 : reactionCount * 28 + (reactionCount - 1) * 2

  // The strip under the table. On a narrow box it holds the reactions, the hand and then the result, so it gets
  // what the table can spare: the table stands as a tall oval and never gives way when the cards turn.
  // The result of a room of nine is a head and four rows there, so the strip keeps that much under the reactions
  // and over the next steps; a large room needs the height for its seats and scrolls its result.
  const free = box.h - pad - top - 6
  // A docked table keeps the same strip for a large room: its hand must not move down (below, handTop).
  const tallTable = round(
    clamp(free * 0.5, free - (players > 12 && !docked ? 226 : 240), mainW * 1.25),
  )
  const tallDock = free - tallTable

  // The hand: one straight row; rows of large cards where a row would crowd (a phone, a long deck).
  const handRoom = wide ? Math.min(mainW - (reactW === 0 ? 0 : 2 * (reactW + 12)), 760) : mainW
  const handGap = wide ? 8 : 6
  const bestW = wide ? 56 : 48
  const leastW = wide ? 40 : 42
  let rows = 1
  const perRowOf = (count: number) => Math.max(1, Math.ceil(handCount / count))
  const widthOf = (count: number) =>
    Math.floor((handRoom - (perRowOf(count) - 1) * handGap) / perRowOf(count))
  while (rows < 4 && widthOf(rows) < leastW) rows += 1
  const perRow = perRowOf(rows)
  const dockInner = wide ? Infinity : tallDock - 8 - reactRow
  const handW = Math.max(18, Math.min(bestW, widthOf(rows)))
  const handH = Math.max(
    24,
    Math.min(round(handW * 1.38), Math.floor((dockInner - (rows - 1) * handGap) / rows)),
  )
  const handBlock = rows * handH + (rows - 1) * handGap
  const dockH = wide ? handBlock + 22 : tallDock
  const dock: Rect = { x: pad, y: box.h - pad - dockH, w: mainW, h: dockH }
  // A docked table on a narrow box keeps its hand at the head of the strip: the host's bar stands above the table, and
  // the second row of cards has to be on a 360 by 640 phone's screen without a scroll. 4 px clear the chosen card's lift.
  const handTop = wide
    ? dock.y + dockH - handBlock - 2
    : dock.y + reactRow + (docked ? 4 : (dockH - reactRow - handBlock) / 2)
  const centre = dock.x + dock.w / 2
  const handCards = handPoints({
    count: handCount,
    perRow,
    centre,
    top: handTop,
    w: handW,
    h: handH,
    gap: handGap,
  })

  const area: Rect = { x: pad, y: top, w: mainW, h: dock.y - (wide ? 10 : 6) - top }
  const { table, rail, step, placed } = seatTable(area, wide, players)

  // Expanded, the result grows to the left over the felt; nothing else of the layout reads it, so nothing moves.
  const panelW = expanded ? round(Math.min(640, box.w / 2)) : sideW
  const actions: Rect = wide
    ? { x: dock.x, y: dock.y + dock.h - 46, w: dock.w, h: 44 }
    : { x: dock.x, y: dock.y + dock.h - actionsH, w: dock.w, h: actionsH }
  // Expanded it reaches into the column of the next steps and the reactions, so it ends above them.
  const panel: Rect = wide
    ? {
        x: box.w - pad - panelW,
        y: top,
        w: panelW,
        h: (expanded ? actions.y - 8 : box.h - pad) - top,
      }
    : { x: dock.x, y: dock.y + reactRow, w: dock.w, h: dock.h - reactRow - actionsH - 4 }

  const layout: Layout = {
    mode,
    zoom,
    box,
    pad,
    bar,
    table,
    rail,
    step,
    seats: placed.seats,
    pot: placed.pot,
    hand: { w: handW, h: handH, face: { w: handW, h: handH }, cards: handCards },
    dock,
    panel,
    actions,
    reactions:
      reactionCount === 0
        ? null
        : wide
          ? { x: dock.x + dock.w - reactW, y: actions.y + (actions.h - 28) / 2, w: reactW, h: 28 }
          : { x: dock.x, y: dock.y, w: dock.w, h: reactRow - 4 },
  }
  return { layout, fits: placed.fits }
}

/** The height from which a table of the wide layout holds its seats: nothing below it is worth drawing. */
const WIDE_FLOOR_PX = 520
/** What a window of any size keeps: the least height that holds 30 seats in every box (see the head of this file). */
export const TABLE_MIN_PX = 640

const floors = new Map<string, number>()

/**
 * The least height of the whole table that holds this many players in a box this wide, docked: `TABLE_MIN_PX` where
 * the table is not in its wide layout (a box under `WIDE_BOX_PX` stacks the strip under it and needs the height), else
 * the first height from 520 px where every seat fits at the step it has at `TABLE_MIN_PX`, never more. A host with a tall window gives
 * the table more; a low one gives it this.
 */
export function tableFloor(input: {
  readonly players: number
  readonly width: number
  readonly handCount: number
  readonly reactionCount: number
}): number {
  const { players, width, handCount, reactionCount } = input
  if (width < WIDE_BOX_PX) return TABLE_MIN_PX
  const key = `${players}:${width}:${handCount}:${reactionCount}`
  const known = floors.get(key)
  if (known !== undefined) return known
  // The seats are drawn as large as they are at the least height: a lower box that fits them only at a smaller step is not one.
  const at = (height: number) =>
    wholeLayout({ size: { width, height }, players, handCount, reactionCount, docked: true })
  const step = at(TABLE_MIN_PX).layout.step
  let floor = TABLE_MIN_PX
  for (let height = WIDE_FLOOR_PX; height < TABLE_MIN_PX; height += 8) {
    const built = at(height)
    if (built.fits && built.layout.step === step) {
      floor = height
      break
    }
  }
  floors.set(key, floor)
  return floor
}
