/**
 * The table's geometry, in CSS pixels, from the box the host gives it. Everything the stylesheet places arrives from
 * here as a custom property, so the browser lays out exactly what was checked here: no card or name overlaps another,
 * in any box.
 *
 * The table is a stadium (two straight sides, two round ends) seen from above: lying on a laptop and a wall screen,
 * standing on a phone. A seat is a name plate on the rail, evenly spaced, the viewer at the bottom centre and the
 * others clockwise; each card lies on the felt in front of its plate.
 *
 * Nothing here depends on the phase of the round. The table, the plates and the card spots stand where they stand
 * before and after the reveal; what the round shows changes inside fixed places: the middle of the felt, and the strip
 * under the table that holds the hand while people vote and the next steps afterwards.
 */
import type { TableSize } from '@fpp/table/contract'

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
  readonly header: Rect
  readonly table: Rect
  readonly rail: number
  readonly step: SeatStep
  /** By ring order: the viewer first, then clockwise. */
  readonly seats: readonly SeatSpot[]
  /** The names of the people who only watch: the end corner of their list, and how many of them it has room for. */
  readonly watchers: { readonly at: Point; readonly pitch: number; readonly shown: number }
  /** The free middle of the felt. */
  readonly pot: Rect
  readonly hand: { readonly w: number; readonly h: number; readonly cards: readonly Point[] }
  /** The strip under the table. */
  readonly dock: Rect
  /** Where the result's summary stands: the middle of the felt on a wide box, the strip under the table on a narrow one. */
  readonly summary: Rect
  /** Where the next steps stand, inside the strip. */
  readonly actions: Rect
}

export type LayoutInput = {
  readonly size: TableSize
  readonly players: number
  readonly watchers: number
  readonly handCount: number
}

/** One size of the summary: the type of a name, the height of a line, the value's button and the gap between values. */
export type SummaryStep = {
  readonly text: TextStep
  readonly line: number
  readonly chip: number
  readonly gap: number
  readonly col: number
}

export type Summary = SummaryStep & {
  /** Names per line, and the width each gets. */
  readonly cols: number
  readonly colW: number
  /** The width of the count and the value before the names, and of a whole line as it is written. */
  readonly lead: number
  readonly width: number
  readonly height: number
  readonly fits: boolean
  /** Per value and name, how many columns the name takes. */
  readonly spans: readonly (readonly number[])[]
}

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
]

const TALL_STEPS: readonly SeatStep[] = [
  { plateW: 70, plateH: 18, cardW: 34, cardH: 48, text: 'xs' },
  { plateW: 64, plateH: 17, cardW: 30, cardH: 42, text: 'micro' },
  { plateW: 58, plateH: 16, cardW: 24, cardH: 34, text: 'micro' },
  { plateW: 58, plateH: 15, cardW: 20, cardH: 28, text: 'micro' },
  { plateW: 56, plateH: 14, cardW: 17, cardH: 24, text: 'micro' },
]

const WIDE_SUMMARY: readonly SummaryStep[] = [
  { text: 'md', line: 24, chip: 32, gap: 8, col: 128 },
  { text: 'sm', line: 21, chip: 28, gap: 6, col: 112 },
  { text: 'xs', line: 18, chip: 24, gap: 4, col: 96 },
  { text: 'micro', line: 16, chip: 20, gap: 3, col: 84 },
]

const TALL_SUMMARY: readonly SummaryStep[] = [
  { text: 'sm', line: 21, chip: 26, gap: 5, col: 86 },
  { text: 'xs', line: 18, chip: 22, gap: 4, col: 78 },
  { text: 'micro', line: 16, chip: 20, gap: 3, col: 68 },
  { text: 'micro', line: 16, chip: 16, gap: 2, col: 58 },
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

export function layoutOf(input: LayoutInput): Layout {
  const { size, players, watchers, handCount } = input
  const wide = size.width >= 600 && size.height >= 420
  const zoom =
    wide && size.width >= 1600
      ? Math.round(Math.min(size.width / 1280, size.height / 720) * 100) / 100
      : 1
  const box = { w: size.width / zoom, h: size.height / zoom }
  const mode = wide ? 'wide' : 'tall'
  const pad = wide ? 16 : 10
  const rail = wide ? 30 : 18
  const header: Rect = { x: pad, y: pad, w: box.w - 2 * pad, h: wide ? 36 : 52 }
  const top = header.y + header.h + (wide ? 8 : 4)

  // The strip under the table. On a narrow box it is as tall as the summary of a room this size is likely to need,
  // so the table never has to give way when the cards turn.
  const stepsH = 44
  const reserve = round(clamp(124, 30 + players * 5, 162))
  const tallDock = reserve + 8 + stepsH

  // The hand: one straight row; rows of large cards where a row would crowd (a phone, a long deck).
  const handRoom = wide ? Math.min(box.w - 2 * pad - 2 * 236, 760) : box.w - 2 * pad
  const handGap = wide ? 8 : 6
  const bestW = wide ? 56 : 58
  const leastW = wide ? 40 : 46
  let rows = 1
  const perRowOf = (count: number) => Math.max(1, Math.ceil(handCount / count))
  const widthOf = (count: number) =>
    Math.floor((handRoom - (perRowOf(count) - 1) * handGap) / perRowOf(count))
  while (rows < 4 && widthOf(rows) < leastW) rows += 1
  const perRow = perRowOf(rows)
  const dockInner = wide ? Infinity : tallDock - 8
  const handW = Math.max(18, Math.min(bestW, widthOf(rows)))
  const handH = Math.max(
    24,
    Math.min(round(handW * 1.38), Math.floor((dockInner - (rows - 1) * handGap) / rows)),
  )
  const handBlock = rows * handH + (rows - 1) * handGap
  const dockH = wide ? handBlock + 22 : tallDock
  const dock: Rect = { x: pad, y: box.h - pad - dockH, w: box.w - 2 * pad, h: dockH }
  const handTop = wide ? dock.y + dockH - handBlock - 2 : dock.y + (dockH - handBlock) / 2
  const handCards: Point[] = Array.from({ length: handCount }, (_, nth) => {
    const row = Math.floor(nth / perRow)
    const inRow = Math.min(perRow, handCount - row * perRow)
    const offset = (nth % perRow) - (inRow - 1) / 2
    return {
      x: round(box.w / 2 + offset * (handW + handGap)),
      y: round(handTop + handH / 2 + row * (handH + handGap)),
    }
  })

  const area: Rect = { x: pad, y: top, w: box.w - 2 * pad, h: dock.y - (wide ? 10 : 8) - top }
  const steps = wide ? WIDE_STEPS : TALL_STEPS
  // The middle holds the summary on a wide box; on a narrow one what the round waits for and how it came out.
  const minPot = wide ? { w: 380, h: 150 } : { w: 118, h: 96 }
  const tableIn = (step: SeatStep): Rect => {
    // Beside the table a plate needs its room: its whole hang on a wide box (a long name is cut a little sooner
    // at the very ends), half of itself on a narrow one.
    const reach = wide
      ? Math.max(0, Math.min(step.plateW, 104) - rail + 2)
      : step.plateW / 2 - rail / 2 + 1
    const inner = { x: area.x + reach, y: area.y + 2, w: area.w - 2 * reach, h: area.h - 4 }
    // A table on a wide box never grows longer than a card table is: 2.3 times its width.
    // Whole multiples of four, so the table's nine pieces meet on whole pixels, on a wall screen's zoom too.
    const h = Math.floor(inner.h / 4) * 4
    const w = Math.floor((wide ? Math.min(inner.w, h * 2.3) : inner.w) / 4) * 4
    return { x: even(inner.x + (inner.w - w) / 2), y: even(inner.y + (inner.h - h) / 2), w, h }
  }
  const seatsAt = (candidate: SeatStep) => {
    const stands = tableIn(candidate)
    return {
      table: stands,
      placed: place({
        table: stands,
        rail,
        step: candidate,
        players,
        bounds: area,
        minPot,
        hang: wide,
      }),
    }
  }
  let step = steps.at(-1)!
  let chosen = seatsAt(step)
  for (const candidate of steps) {
    const built = seatsAt(candidate)
    if (!built.placed.fits) continue
    step = candidate
    chosen = built
    break
  }
  const { table, placed } = chosen

  // The people who watch are named in the table's far corner, outside the rail, while the names clear every plate.
  // A narrow box has no free corner; there the header counts them.
  const corner = { x: round(area.x + area.w), y: round(area.y + 2) }
  const pitch = 18
  const zoneOf = (count: number): Rect => ({
    x: corner.x - 132,
    y: corner.y,
    w: 132,
    h: count * pitch,
  })
  let shown = wide ? Math.min(watchers, 4) : 0
  while (
    shown > 0 &&
    placed.seats.some((seat) => overlaps(plateRect(seat.plate), zoneOf(shown), 6))
  )
    shown -= 1

  const actions: Rect = wide
    ? { x: dock.x, y: dock.y + dock.h - 46, w: dock.w, h: 44 }
    : { x: dock.x, y: dock.y + dock.h - stepsH, w: dock.w, h: stepsH }
  const summary: Rect = wide
    ? placed.pot
    : { x: dock.x, y: dock.y, w: dock.w, h: dock.h - stepsH - 8 }

  return {
    mode,
    zoom,
    box,
    pad,
    header,
    table,
    rail,
    step,
    seats: placed.seats,
    watchers: {
      at: wide ? corner : { x: round(box.w - pad), y: round(header.y + 2) },
      pitch,
      shown,
    },
    pot: placed.pot,
    hand: { w: handW, h: handH, cards: handCards },
    dock,
    summary,
    actions,
  }
}

/** About how wide one letter of a name is at each size of type. */
const LETTER: Record<TextStep, number> = { md: 7.9, sm: 6.9, xs: 6.4, micro: 5.9 }

/**
 * The summary's size for the values that were played: the largest type whose lines fit the room it has. A value
 * takes one line per so many names; a name too long for its column takes two; the count and the value stand before
 * them.
 */
export function summaryOf(input: {
  readonly mode: 'wide' | 'tall'
  readonly room: { readonly w: number; readonly h: number }
  /** Per value, low to high, the length of each name that played it, in letters. */
  readonly groups: readonly (readonly number[])[]
}): Summary {
  const { mode, room, groups } = input
  const steps = mode === 'wide' ? WIDE_SUMMARY : TALL_SUMMARY
  const maxW = mode === 'wide' ? Math.min(room.w - 32, 700) : room.w
  const build = (step: SummaryStep): Summary => {
    const lead = step.chip * 2 + 22
    const fit = Math.max(1, Math.floor((maxW - lead) / step.col))
    const colW = Math.min(Math.floor((maxW - lead) / fit), step.col)
    const spans = groups.map((names) =>
      names.map((letters) => (fit > 1 && letters * LETTER[step.text] + 10 > colW ? 2 : 1)),
    )
    const widest = Math.max(1, ...spans.map((row) => row.reduce((sum, span) => sum + span, 0)))
    const cols = clamp(1, widest, fit)
    let height = Math.max(0, groups.length - 1) * step.gap
    // The block is as wide as its longest line is written, so it stands in the middle by what a person sees.
    let reach = 0
    spans.forEach((row, nth) => {
      let lines = 1
      let used = 0
      row.forEach((span, place) => {
        if (used + span > cols) {
          lines += 1
          used = 0
        }
        const written = Math.min(span * colW, (groups[nth]?.[place] ?? 0) * LETTER[step.text] + 4)
        reach = Math.max(reach, used * colW + written)
        used += span
      })
      height += Math.max(step.chip, lines * step.line)
    })
    const width = lead + Math.min(cols * colW, Math.ceil(reach))
    return { ...step, cols, colW, lead, width, height, fits: height <= room.h, spans }
  }
  let chosen = build(steps.at(-1)!)
  for (const step of steps) {
    const candidate = build(step)
    if (!candidate.fits) continue
    chosen = candidate
    break
  }
  return chosen
}
