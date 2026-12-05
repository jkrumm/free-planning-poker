/**
 * The table's geometry, in CSS pixels, from the box the host gives it. Everything the stylesheet places arrives from
 * here as a custom property, so the browser lays out exactly what was checked here: no seat, card or name overlaps
 * another, in any box.
 *
 * The table is a stadium (two straight sides, two round ends) seen from above: lying on a laptop and a wall screen,
 * standing on a phone. Seats sit on the rail's centre line, evenly spaced, the viewer at the bottom centre and the
 * others clockwise; each card lies on the felt in front of its seat. After the reveal the result takes the side of a
 * wide box and the bottom of a narrow one, and the table gives way along its straight sides only, so its round ends
 * keep their shape while it moves.
 */
import type { TableSize } from '@fpp/table/contract'

export type Point = { readonly x: number; readonly y: number }
export type Rect = Point & { readonly w: number; readonly h: number }

/** One size of seat. A step without a plate is a compact seat: the picture and the card. */
export type SeatStep = {
  readonly avatar: number
  readonly plateW: number
  readonly plateH: number
  readonly cardW: number
  readonly cardH: number
  readonly text: 'sm' | 'xs' | 'micro'
}

/** One size of the result: the card of a group, the picture and the line of a person. */
export type ResultStep = {
  readonly cardW: number
  readonly cardH: number
  readonly avatar: number
  readonly row: number
  readonly cols: number
  readonly text: 'md' | 'sm' | 'xs' | 'micro'
  /** The line under a group's card that says what a press does; a narrow box has no room for it. */
  readonly caption: number
  /** The padding of a group's row and the gap between two rows. */
  readonly inner: number
  readonly between: number
}

export type SeatSpot = Point & {
  /** The plate with the name, or null on a compact seat. */
  readonly plate: Rect | null
  /** The card's centre on the felt. */
  readonly card: Point
  /** A small fixed turn of the face-down card, in degrees, so the cards look dealt by hand. */
  readonly tilt: number
}

export type GroupBox = {
  readonly rect: Rect
  readonly card: Rect
  /** One slot per person who played the card, in table order. */
  readonly chips: readonly Rect[]
}

export type ResultBox = {
  readonly rect: Rect
  readonly step: ResultStep
  readonly groups: readonly GroupBox[]
  /** The line that says how the round came out, where the result carries it (a narrow box). */
  readonly title: Rect | null
  /** The line with the median and the average. */
  readonly stats: Rect | null
  /** The bar with the next steps, when the result carries it (a narrow box). */
  readonly actions: Rect | null
}

export type HandCard = Point & { readonly rot: number }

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
  /** Where the people who only watch stand, by their order in the view. */
  readonly watchers: {
    readonly at: Point
    readonly avatar: number
    readonly pitch: number
    readonly named: boolean
  }
  /** The free middle of the felt. */
  readonly pot: Rect
  readonly hand: {
    readonly w: number
    readonly h: number
    readonly cards: readonly HandCard[]
  }
  readonly dock: Rect
  readonly result: ResultBox | null
}

export type LayoutInput = {
  readonly size: TableSize
  readonly players: number
  readonly watchers: number
  readonly handCount: number
  readonly revealed: boolean
  /** How many people played each value, low to high; empty before the reveal. */
  readonly groups: readonly number[]
}

const clamp = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))
const round = (value: number) => Math.round(value)
const even = (value: number) => Math.round(value / 2) * 2

const WIDE_STEPS: readonly SeatStep[] = [
  { avatar: 46, plateW: 136, plateH: 22, cardW: 50, cardH: 70, text: 'sm' },
  { avatar: 40, plateW: 116, plateH: 20, cardW: 44, cardH: 62, text: 'sm' },
  { avatar: 34, plateW: 98, plateH: 18, cardW: 38, cardH: 54, text: 'xs' },
  { avatar: 30, plateW: 78, plateH: 17, cardW: 34, cardH: 48, text: 'xs' },
  { avatar: 26, plateW: 72, plateH: 16, cardW: 30, cardH: 42, text: 'micro' },
  { avatar: 22, plateW: 0, plateH: 0, cardW: 26, cardH: 36, text: 'micro' },
]

const TALL_STEPS: readonly SeatStep[] = [
  { avatar: 36, plateW: 86, plateH: 18, cardW: 34, cardH: 48, text: 'xs' },
  { avatar: 32, plateW: 72, plateH: 17, cardW: 30, cardH: 42, text: 'micro' },
  { avatar: 28, plateW: 0, plateH: 0, cardW: 26, cardH: 36, text: 'micro' },
  { avatar: 24, plateW: 0, plateH: 0, cardW: 22, cardH: 31, text: 'micro' },
  { avatar: 20, plateW: 0, plateH: 0, cardW: 18, cardH: 25, text: 'micro' },
  { avatar: 18, plateW: 0, plateH: 0, cardW: 16, cardH: 22, text: 'micro' },
]

const WIDE_RESULT: readonly ResultStep[] = [
  {
    cardW: 60,
    cardH: 84,
    avatar: 30,
    row: 38,
    cols: 1,
    text: 'md',
    caption: 18,
    inner: 6,
    between: 6,
  },
  {
    cardW: 52,
    cardH: 73,
    avatar: 26,
    row: 32,
    cols: 1,
    text: 'sm',
    caption: 18,
    inner: 6,
    between: 6,
  },
  {
    cardW: 46,
    cardH: 64,
    avatar: 24,
    row: 28,
    cols: 2,
    text: 'sm',
    caption: 16,
    inner: 6,
    between: 6,
  },
  {
    cardW: 40,
    cardH: 56,
    avatar: 20,
    row: 24,
    cols: 2,
    text: 'xs',
    caption: 16,
    inner: 6,
    between: 6,
  },
  {
    cardW: 34,
    cardH: 48,
    avatar: 18,
    row: 21,
    cols: 2,
    text: 'xs',
    caption: 16,
    inner: 5,
    between: 4,
  },
  {
    cardW: 30,
    cardH: 42,
    avatar: 16,
    row: 19,
    cols: 3,
    text: 'micro',
    caption: 16,
    inner: 4,
    between: 3,
  },
]

const TALL_RESULT: readonly ResultStep[] = [
  {
    cardW: 34,
    cardH: 48,
    avatar: 24,
    row: 28,
    cols: 2,
    text: 'sm',
    caption: 0,
    inner: 5,
    between: 5,
  },
  {
    cardW: 30,
    cardH: 42,
    avatar: 22,
    row: 25,
    cols: 2,
    text: 'sm',
    caption: 0,
    inner: 4,
    between: 4,
  },
  {
    cardW: 26,
    cardH: 36,
    avatar: 18,
    row: 21,
    cols: 3,
    text: 'xs',
    caption: 0,
    inner: 4,
    between: 3,
  },
  {
    cardW: 22,
    cardH: 31,
    avatar: 16,
    row: 19,
    cols: 3,
    text: 'micro',
    caption: 0,
    inner: 3,
    between: 3,
  },
  {
    cardW: 20,
    cardH: 28,
    avatar: 14,
    row: 17,
    cols: 4,
    text: 'micro',
    caption: 0,
    inner: 2,
    between: 2,
  },
  {
    cardW: 18,
    cardH: 25,
    avatar: 14,
    row: 16,
    cols: 4,
    text: 'micro',
    caption: 0,
    inner: 2,
    between: 2,
  },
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

const overlaps = (a: Rect, b: Rect, margin: number) =>
  a.x < b.x + b.w + margin &&
  b.x < a.x + a.w + margin &&
  a.y < b.y + b.h + margin &&
  b.y < a.y + a.h + margin

/** How far a seat reaches past the table's edge: half its picture, and its plate where it has one. */
const reachOf = (step: SeatStep, rail: number) => ({
  x: Math.max(step.avatar / 2, step.plateW / 2) - rail / 2 + 2,
  y: step.avatar / 2 - rail / 2 + (step.plateW > 0 ? step.plateH - 3 : 0) + 2,
})

type Piece = { readonly avatar: Rect; readonly plate: Rect | null; readonly card: Rect }
type Placed = {
  readonly seats: readonly SeatSpot[]
  readonly pot: Rect
  readonly fits: boolean
  readonly pieces: readonly Piece[]
}

/** The seats of one step around one table, the free middle they leave, and whether nothing touches. */
function place(input: {
  readonly table: Rect
  readonly rail: number
  readonly step: SeatStep
  readonly players: number
  readonly bounds: Rect
  readonly minPot: { readonly w: number; readonly h: number }
}): Placed {
  const { table, rail, step, players, bounds, minPot } = input
  const ring = ringOf(table, rail / 2)
  const middle = { x: table.x + table.w / 2, y: table.y + table.h / 2 }
  const count = Math.max(1, players)
  const seats: SeatSpot[] = []
  for (let order = 0; order < players; order += 1) {
    const p = ring.at((order * ring.length) / count)
    let plate: Rect | null = null
    if (step.plateW > 0) {
      const below = p.y >= middle.y - 1
      const cx = clamp(bounds.x + step.plateW / 2, p.x, bounds.x + bounds.w - step.plateW / 2)
      const cy = below
        ? p.y + step.avatar / 2 + step.plateH / 2 - 3
        : p.y - step.avatar / 2 - step.plateH / 2 + 3
      plate = centred({ x: cx, y: cy }, step.plateW, step.plateH)
    }
    const support = (Math.abs(p.nx) * step.cardW + Math.abs(p.ny) * step.cardH) / 2
    let reach = Math.max(rail / 2, step.avatar / 2) + 7 + support
    let card: Point = { x: p.x + p.nx * reach, y: p.y + p.ny * reach }
    if (plate !== null && overlaps(centred(card, step.cardW, step.cardH), plate, 3)) {
      // The card is in the way of its own name: slide it along the rail, away from the plate, and only when that is
      // not enough push it further onto the felt.
      const base = card
      const away =
        Math.sign(
          (base.x - (plate.x + plate.w / 2)) * -p.ny + (base.y - (plate.y + plate.h / 2)) * p.nx,
        ) || 1
      let clear = false
      for (let slide = 2; slide <= 18 && !clear; slide += 2) {
        card = { x: base.x - p.ny * slide * away, y: base.y + p.nx * slide * away }
        clear = !overlaps(centred(card, step.cardW, step.cardH), plate, 3)
      }
      for (let tries = 0; tries < 24 && !clear; tries += 1) {
        reach += 4
        card = { x: p.x + p.nx * reach, y: p.y + p.ny * reach }
        clear = !overlaps(centred(card, step.cardW, step.cardH), plate, 3)
      }
    }
    seats.push({
      x: round(p.x),
      y: round(p.y),
      plate: plate === null ? null : { ...plate, x: round(plate.x), y: round(plate.y) },
      card: { x: round(card.x), y: round(card.y) },
      tilt: ((order * 7919) % 7) - 3,
    })
  }

  let fits = true
  const pieces: Piece[] = seats.map((seat) => ({
    avatar: centred(seat, step.avatar, step.avatar),
    plate: seat.plate,
    card: centred(seat.card, step.cardW, step.cardH),
  }))
  for (let a = 0; a < pieces.length && fits; a += 1)
    for (let b = a + 1; b < pieces.length && fits; b += 1) {
      const one = pieces[a]!
      const two = pieces[b]!
      const pairs: readonly (readonly [Rect | null, Rect | null, number])[] = [
        [one.avatar, two.avatar, 3],
        [one.plate, two.plate, 3],
        [one.plate, two.avatar, 0],
        [one.avatar, two.plate, 0],
        [one.card, two.card, 3],
        [one.card, two.plate, 2],
        [one.plate, two.card, 2],
        [one.card, two.avatar, 2],
        [one.avatar, two.card, 2],
      ]
      fits = pairs.every(
        ([first, second, margin]) =>
          first === null || second === null || !overlaps(first, second, margin),
      )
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
  return { seats, pot, fits, pieces }
}

/** The result's boxes at one step, as tall as its groups need. */
function resultAt(input: {
  readonly step: ResultStep
  readonly width: number
  readonly groups: readonly number[]
  readonly pad: number
  readonly title: number
  readonly stats: number
  readonly actions: number
  readonly gutter: number
}) {
  const { step, width, groups, pad, title, stats, actions, gutter } = input
  const lead = Math.max(step.cardW, step.caption > 0 ? 64 : 0)
  const gapX = step.cols > 2 ? 8 : 12
  // The far corner of a row is kept free for the mark of the lowest, the highest and the decided group.
  const membersW = width - 2 * pad - lead - gapX - gutter
  const { inner, between } = step
  const titleRect = title > 0 ? { x: pad, y: pad - 2, w: width - 2 * pad, h: title } : null
  let y = titleRect === null ? pad : titleRect.y + titleRect.h + 4
  const boxes: GroupBox[] = []
  for (const count of groups) {
    // A group smaller than a line shares the line among its people, so a long name is cut later.
    const perLine = Math.max(1, Math.min(step.cols, count))
    const colW = Math.floor(membersW / perLine)
    const rows = Math.ceil(count / step.cols)
    const body = Math.max(step.cardH + step.caption, rows * step.row)
    const h = body + 2 * inner
    const top = y + inner + (body - rows * step.row) / 2
    boxes.push({
      rect: { x: pad, y, w: width - 2 * pad, h },
      card: {
        x: pad + (lead - step.cardW) / 2,
        y: y + inner + (body - step.cardH - step.caption) / 2,
        w: step.cardW,
        h: step.cardH,
      },
      chips: Array.from({ length: count }, (_, nth) => ({
        x: pad + lead + gapX + (nth % step.cols) * colW,
        y: round(top + Math.floor(nth / step.cols) * step.row),
        w: colW,
        h: step.row,
      })),
    })
    y += h + between
  }
  y -= between
  const statsRect = stats > 0 ? { x: pad, y: y + 6, w: width - 2 * pad, h: stats } : null
  if (statsRect !== null) y = statsRect.y + statsRect.h
  const actionsRect = actions > 0 ? { x: pad, y: y + 8, w: width - 2 * pad, h: actions } : null
  if (actionsRect !== null) y = actionsRect.y + actionsRect.h
  return {
    height: y + pad,
    groups: boxes,
    title: titleRect,
    stats: statsRect,
    actions: actionsRect,
  }
}

/** The largest result that fits the height it may take; the smallest when none does. */
function resultOf(input: {
  readonly steps: readonly ResultStep[]
  readonly width: number
  readonly maxH: number
  readonly groups: readonly number[]
  readonly pad: number
  readonly title: number
  readonly stats: number
  readonly actions: number
  readonly gutter: number
}) {
  let chosen = input.steps.at(-1)!
  let built = resultAt({ ...input, step: chosen })
  for (const step of input.steps) {
    const candidate = resultAt({ ...input, step })
    if (candidate.height > input.maxH) continue
    chosen = step
    built = candidate
    break
  }
  return { step: chosen, ...built }
}

const shift = (rect: Rect, by: Point): Rect => ({
  x: round(rect.x + by.x),
  y: round(rect.y + by.y),
  w: rect.w,
  h: rect.h,
})

/** The least height the table keeps on a narrow box once the result has slid up under it. */
const shortTable = (players: number) => (players <= 9 ? 256 : 240)

export function layoutOf(input: LayoutInput): Layout {
  const { size, players, watchers, handCount, revealed, groups } = input
  const wide = size.width >= 600 && size.height >= 420
  const zoom =
    wide && size.width >= 1600
      ? Math.round(Math.min(size.width / 1280, size.height / 720) * 100) / 100
      : 1
  const box = { w: size.width / zoom, h: size.height / zoom }
  const mode = wide ? 'wide' : 'tall'
  const pad = wide ? 14 : 8
  const rail = wide ? 30 : 18
  const header: Rect = { x: pad, y: pad, w: box.w - 2 * pad, h: wide ? 36 : 52 }
  const top = header.y + header.h + (wide ? 8 : 4)

  // The hand: a fan along the bottom edge, overlapping only when the box is too narrow for the cards side by side.
  const handW = wide ? 60 : 46
  const handH = wide ? 84 : 64
  const handRoom = wide ? Math.min(box.w - 2 * pad - 2 * 232, 760) : box.w - 2 * pad - 14
  // A deck too long for one fan (a card needs 28 px of its own to be read and hit) is held in two or three.
  let fans = 1
  while (fans < 3 && (handRoom - handW) / Math.max(1, Math.ceil(handCount / fans) - 1) < 28)
    fans += 1
  const perFan = Math.max(1, Math.ceil(handCount / fans))
  const pitch = perFan <= 1 ? 0 : Math.min(handW + 5, (handRoom - handW) / (perFan - 1))
  const sagOf = (offset: number) => offset * offset * (wide ? 1.1 : 0.7)
  const sag = sagOf((Math.min(perFan, handCount) - 1) / 2)
  const tuck = round(handH * 0.52)
  const dockH = round(handH + (fans - 1) * tuck + sag + (wide ? 18 : 14))
  const dock: Rect = { x: pad, y: box.h - pad - dockH, w: box.w - 2 * pad, h: dockH }
  const handCards: HandCard[] = Array.from({ length: handCount }, (_, nth) => {
    const fan = Math.floor(nth / perFan)
    const inFan = Math.min(perFan, handCount - fan * perFan)
    const offset = (nth % perFan) - (inFan - 1) / 2
    return {
      x: round(box.w / 2 + offset * pitch),
      y: round(dock.y + dockH - handH / 2 - sag + sagOf(offset) - 2 - (fans - 1 - fan) * tuck),
      rot: Math.round(offset * Math.min(wide ? 2.4 : 2, 22 / Math.max(1, perFan)) * 10) / 10,
    }
  })

  // Where the table may stand in each phase. Its cross size never changes, so its round ends keep their shape.
  const sideW = round(clamp(300, box.w * 0.27, 372))
  const wideArea = (shown: boolean): Rect => ({
    x: pad,
    y: top,
    w: box.w - 2 * pad - (shown ? sideW + 14 : 0),
    h: dock.y - 6 - top,
  })
  const tallArea = (sheet: number | null): Rect => ({
    x: pad - 4,
    y: top,
    w: box.w - 2 * pad + 8,
    h: sheet === null ? dock.y - 2 - top : box.h - sheet - 4 - top,
  })

  // The result, sized before the table: on a narrow box its height decides how much the table keeps.
  let result: ResultBox | null = null
  if (revealed && wide) {
    const maxH = box.h - top - pad
    const built = resultOf({
      steps: WIDE_RESULT,
      width: sideW,
      maxH,
      groups,
      pad: 12,
      title: 0,
      stats: 22,
      actions: 0,
      gutter: 30,
    })
    const height = Math.min(maxH, built.height)
    const area = wideArea(true)
    const y = clamp(top, area.y + area.h / 2 - height / 2, box.h - pad - height)
    const origin = { x: box.w - pad - sideW, y: round(y) }
    result = {
      rect: { ...origin, w: sideW, h: round(height) },
      step: built.step,
      groups: built.groups.map((group) => ({
        rect: shift(group.rect, origin),
        card: shift(group.card, origin),
        chips: group.chips.map((chip) => shift(chip, origin)),
      })),
      title: null,
      stats: built.stats === null ? null : shift(built.stats, origin),
      actions: null,
    }
  }
  if (revealed && !wide) {
    const maxH = box.h - top - 4 - shortTable(players)
    const built = resultOf({
      steps: TALL_RESULT,
      width: box.w,
      maxH,
      groups,
      pad: 10,
      title: 26,
      stats: 0,
      actions: 44,
      gutter: 14,
    })
    // A room with more values than even the smallest result holds takes the height from the table.
    const height = Math.min(Math.max(maxH, box.h - top - 150), built.height)
    const origin = { x: 0, y: round(box.h - height) }
    result = {
      rect: { ...origin, w: box.w, h: round(height) },
      step: built.step,
      groups: built.groups.map((group) => ({
        rect: shift(group.rect, origin),
        card: shift(group.card, origin),
        chips: group.chips.map((chip) => shift(chip, origin)),
      })),
      title: built.title === null ? null : shift(built.title, origin),
      stats: null,
      actions: built.actions === null ? null : shift(built.actions, origin),
    }
  }

  // On a wide box the seat step is chosen on the narrower table of the reveal, so no seat changes size when the
  // cards turn. A narrow box has no room for that: there the seats of a large room shrink as the result slides up.
  const area = wide ? wideArea(revealed) : tallArea(result?.rect.h ?? null)
  const tight = wide ? wideArea(true) : area
  const steps = wide ? WIDE_STEPS : TALL_STEPS.slice(players > 12 ? 2 : 0)
  // The middle holds the outcome on a wide box, the reveal button before the reveal, and nothing but the stack of a
  // consensus on a narrow box after it.
  const minPot = wide ? { w: 340, h: 140 } : revealed ? { w: 40, h: 20 } : { w: 136, h: 84 }
  const tableIn = (space: Rect, step: SeatStep): Rect => {
    const reach = reachOf(step, rail)
    const inner = {
      x: space.x + reach.x,
      y: space.y + reach.y,
      w: space.w - 2 * reach.x,
      h: space.h - 2 * reach.y,
    }
    // A table on a wide box never grows longer than a card table is: 2.3 times its width.
    // Whole multiples of four, so the table's nine pieces meet on whole pixels, on a wall screen's zoom too.
    const h = Math.floor(inner.h / 4) * 4
    const w = Math.floor((wide ? Math.min(inner.w, h * 2.3) : inner.w) / 4) * 4
    return { x: even(inner.x + (inner.w - w) / 2), y: even(inner.y + (inner.h - h) / 2), w, h }
  }
  let step = steps.at(-1)!
  for (const candidate of steps) {
    const fits = place({
      table: tableIn(tight, candidate),
      rail,
      step: candidate,
      players,
      bounds: tight,
      minPot,
    }).fits
    if (!fits) continue
    step = candidate
    break
  }
  const table = tableIn(area, step)
  const placed = place({ table, rail, step, players, bounds: area, minPot })

  // The people who watch stand at the table's far corner, outside the rail: with their names while those clear every
  // seat, as a row of pictures otherwise. A narrow box has no free corner; there they stand in the header.
  const watcherAvatar = wide ? 26 : 20
  const corner = { x: round(area.x + area.w - 2), y: round(area.y) }
  const clear = (zone: Rect) =>
    placed.pieces.every(
      (piece) =>
        !overlaps(piece.avatar, zone, 4) &&
        (piece.plate === null || !overlaps(piece.plate, zone, 4)),
    )
  const namedZone = (from: Point): Rect => ({
    x: from.x - 168,
    y: from.y,
    w: 168,
    h: watchers * 30,
  })
  // Names only where they clear the seats before and after the reveal, so the watchers never change their look.
  const other = wideArea(!revealed)
  const otherPlaced = wide
    ? place({ table: tableIn(other, step), rail, step, players, bounds: other, minPot })
    : placed
  const named =
    wide &&
    watchers <= 2 &&
    clear(namedZone(corner)) &&
    otherPlaced.pieces.every((piece) => {
      const zone = namedZone({ x: other.x + other.w - 2, y: other.y })
      return (
        !overlaps(piece.avatar, zone, 4) &&
        (piece.plate === null || !overlaps(piece.plate, zone, 4))
      )
    })
  const watcherAt = wide ? corner : { x: round(box.w - pad), y: round(header.y + 1) }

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
      at: watcherAt,
      avatar: watcherAvatar,
      // A long row of watchers closes up, so it never reaches the seats or the topic.
      pitch: named ? 30 : Math.min(wide ? 18 : 14, (wide ? 110 : 70) / Math.max(1, watchers - 1)),
      named,
    },
    pot: placed.pot,
    hand: { w: handW, h: handH, cards: handCards },
    dock,
    result,
  }
}
