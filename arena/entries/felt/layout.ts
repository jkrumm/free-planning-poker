/**
 * The felt table's geometry, in CSS pixels, from the box the host gives it. On a wide box the table is an oval seen
 * from above (a stadium: two straight sides, two round ends) inside a padded rail; the seats sit on the rail, evenly
 * spaced, the viewer at the bottom centre and the others dealt clockwise, each card on the felt in front of its seat.
 * On a phone, or when the ring would crowd, the felt fills the box and the seats sit in rows on it, sized to fit
 * without scrolling.
 *
 * Every size is fixed here, header and dock included, so the coordinates match what the browser lays out.
 */
import type { TableSize } from '@fpp/table/contract'

export type Hand = {
  readonly w: number
  readonly h: number
  /** Distance between two neighbouring cards of a row; smaller than `w` when the cards overlap like a held hand. */
  readonly step: number
  readonly perRow: number
  /** The whole hand's height, its rows tucked under each other. */
  readonly block: number
  /** How far a row tucks under the one above it. */
  readonly tuck: number
}

/** One seat on the ring: the plate on the rail and the card on the felt in front of it. */
export type Spot = {
  readonly x: number
  readonly y: number
  readonly cardX: number
  readonly cardY: number
}

export type Piles = {
  readonly lineH: number
  readonly labelH: number
  readonly gapY: number
  readonly colW: number
  readonly w: number
  readonly h: number
  readonly step: number
  readonly pileH: number
  /** The spread's height: the outcome line, the piles and their labels. */
  readonly total: number
}

type Common = {
  readonly scale: number
  readonly pad: number
  readonly gap: number
  readonly headerH: number
  readonly barH: number
  readonly dockH: number
  readonly hand: Hand
  readonly card: { readonly w: number; readonly h: number }
  readonly plate: { readonly w: number; readonly h: number }
  readonly piles: Piles
}

export type RingLayout = Common & {
  readonly kind: 'ring'
  readonly stage: { readonly w: number; readonly h: number }
  readonly margin: { readonly inline: number; readonly block: number }
  readonly rail: number
  /** By ring order: the viewer first, then clockwise. */
  readonly spots: readonly Spot[]
  readonly pot: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
}

export type GridLayout = Common & {
  readonly kind: 'grid'
  readonly edge: number
  readonly potH: number
  readonly cols: number
  readonly tileH: number
  /** Seats as one-line chips, for a crowded phone. */
  readonly compact: boolean
}

export type Layout = RingLayout | GridLayout

export type SpreadShape = {
  readonly columns: number
  readonly tallest: number
  readonly stack: boolean
}

const clamp = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))

/** The hand in as few rows as keep every card wide enough to hit. */
function handOf(count: number, avail: number, w: number, gap: number): Hand {
  const h = Math.round(w * 1.42)
  const tuck = Math.round(h * 0.42)
  let rows = 1
  let step = w
  for (; rows <= 4; rows += 1) {
    const perRow = Math.ceil(count / rows)
    step = perRow <= 1 ? w : Math.min(w + gap, (avail - w) / (perRow - 1))
    if (step >= w * 0.55 || rows === 4) break
  }
  const perRow = Math.max(1, Math.ceil(count / rows))
  return { w, h, step: Math.max(0, step), perRow, block: h + (rows - 1) * (h - tuck), tuck }
}

/** A point at `distance` along a stadium inset by `inset`, from the bottom centre, clockwise on screen. */
function along(w: number, h: number, inset: number, distance: number) {
  const r = Math.max(1, Math.min(h, w) / 2 - inset)
  const straight = Math.max(0, w - 2 * inset - 2 * r)
  const start = inset + r
  const end = w - inset - r
  const mid = h / 2
  let s = distance
  if (s <= straight / 2) return { x: w / 2 - s, y: h - inset, nx: 0, ny: -1 }
  s -= straight / 2
  if (s <= Math.PI * r) {
    const a = s / r
    return {
      x: start - r * Math.sin(a),
      y: mid + r * Math.cos(a),
      nx: Math.sin(a),
      ny: -Math.cos(a),
    }
  }
  s -= Math.PI * r
  if (s <= straight) return { x: start + s, y: inset, nx: 0, ny: 1 }
  s -= straight
  if (s <= Math.PI * r) {
    const a = s / r
    return { x: end + r * Math.sin(a), y: mid - r * Math.cos(a), nx: -Math.sin(a), ny: Math.cos(a) }
  }
  s -= Math.PI * r
  return { x: end - s, y: h - inset, nx: 0, ny: -1 }
}

const perimeter = (w: number, h: number, inset: number) => {
  const r = Math.max(1, Math.min(h, w) / 2 - inset)
  return 2 * Math.max(0, w - 2 * inset - 2 * r) + 2 * Math.PI * r
}

/** The piles of the spread: how wide a card is, how far apart the cards of one pile sit, how tall the tallest is. */
function pilesOf(
  room: { readonly w: number; readonly h: number },
  shape: SpreadShape,
  scale: number,
): Piles {
  const u = (px: number) => Math.round(px * scale)
  const { columns, tallest, stack } = shape
  const lineH = u(36)
  const labelH = u(38)
  const gapY = u(8)
  const pileRoom = Math.max(u(48), room.h - lineH - labelH - 2 * gapY)
  const colGap = u(14)
  const fit = room.w / Math.max(1, columns) - colGap
  const byHeight = (pileRoom / 1.4) * (stack ? 0.85 : 0.62)
  const w = Math.round(clamp(u(20), Math.min(fit, byHeight), u(stack ? 72 : 46)))
  const h = Math.round(w * 1.4)
  const step =
    tallest <= 1
      ? 0
      : stack
        ? Math.min(u(2.5), (pileRoom - h) / (tallest - 1))
        : Math.min(h * 0.34, (pileRoom - h) / (tallest - 1))
  const pileH = Math.ceil(h + Math.max(0, tallest - 1) * step)
  return {
    lineH,
    labelH,
    gapY,
    colW: w + colGap,
    w,
    h,
    step,
    pileH,
    total: lineH + gapY + pileH + gapY + labelH,
  }
}

/** Rows of seat tiles that fit the felt with the biggest cards; chips when not even small cards fit. */
function seatGrid(input: { w: number; h: number; count: number; plateH: number; scale: number }) {
  const { w, h, count, plateH, scale } = input
  const u = (px: number) => Math.round(px * scale)
  const gap = u(6)
  let best: { cols: number; tileH: number; cardW: number; cardH: number } | null = null
  for (let cols = 2; cols <= 10; cols += 1) {
    const tileW = (w - (cols - 1) * gap) / cols
    if (tileW < u(64)) break
    const rows = Math.ceil(count / cols)
    const tileH = (h - (rows - 1) * gap) / rows
    const cardH = Math.floor(Math.min(u(66), tileH - plateH - u(6), tileW * 0.62 * 1.4))
    if (cardH < u(40)) continue
    if (best === null || cardH > best.cardH)
      best = { cols, tileH: cardH + plateH + u(6), cardW: Math.round(cardH / 1.4), cardH }
  }
  if (best !== null) return { ...best, compact: false }
  let cols = 2
  while ((w - cols * gap) / (cols + 1) >= u(96)) cols += 1
  const rows = Math.ceil(count / cols)
  const tileH = Math.floor(clamp(u(18), (h - (rows - 1) * gap) / rows, u(32)))
  const cardH = tileH - u(4)
  return { cols, tileH, cardW: Math.max(u(22), Math.round(cardH / 1.4)), cardH, compact: true }
}

export function layoutOf(input: {
  readonly size: TableSize
  readonly players: number
  readonly seats: number
  readonly handCount: number
  readonly handShown: boolean
  readonly revealed: boolean
  readonly spread: SpreadShape
}): Layout {
  const { size, players, seats, handCount, handShown, revealed, spread } = input
  const scale = size.width >= 1600 && size.height >= 900 ? 1.25 : 1
  const u = (px: number) => Math.round(px * scale)
  const pad = u(12)
  const gap = u(8)
  const headerH = u(40)
  const barH = u(36)
  const plateH = u(26)

  if (size.width >= 600 && size.height >= 480) {
    // The dock holds the reactions at the start, the hand in the middle and the actions at the end, and keeps its
    // height through the reveal, so no seat moves while its card turns.
    const sideW = u(5 * 40 + 8)
    const hand = handOf(handCount, size.width - 2 * pad - 2 * sideW - 2 * gap, u(52), u(6))
    const dockH = hand.block + u(16)
    const area = { w: size.width - 2 * pad, h: size.height - 2 * pad - headerH - dockH - 2 * gap }
    const rail = u(20)
    const margin = { inline: u(66), block: Math.ceil(plateH / 2) + u(4) }
    const stage = { w: area.w - 2 * margin.inline, h: area.h - 2 * margin.block }
    const spacing = perimeter(stage.w, stage.h, rail / 2) / Math.max(1, players)
    if (stage.h >= u(260) && stage.w >= stage.h * 1.15 && spacing >= u(92)) {
      const plate = { w: Math.round(clamp(u(64), spacing - u(10), u(132))), h: plateH }
      const cw = Math.round(clamp(u(34), spacing * 0.42, u(56)))
      const card = { w: cw, h: Math.round(cw * 1.4) }
      const spots = Array.from({ length: players }, (_, order) => {
        const p = along(stage.w, stage.h, rail / 2, order * spacing)
        const ax = Math.abs(p.nx)
        const ay = Math.abs(p.ny)
        const reach = ax * (plate.w / 2 + card.w / 2) + ay * (plate.h / 2 + card.h / 2) + u(8)
        return {
          x: Math.round(p.x),
          y: Math.round(p.y),
          cardX: Math.round(p.x + p.nx * reach),
          cardY: Math.round(p.y + p.ny * reach),
        }
      })
      const block = rail / 2 + plate.h / 2 + u(8) + card.h + u(14)
      const inline = Math.max(rail / 2 + plate.w / 2 + u(8) + card.w + u(16), stage.h * 0.32)
      const pot = { x: inline, y: block, w: stage.w - 2 * inline, h: stage.h - 2 * block }
      return {
        kind: 'ring',
        scale,
        pad,
        gap,
        headerH,
        barH,
        dockH,
        hand,
        card,
        plate,
        piles: pilesOf(pot, spread, scale),
        stage,
        margin,
        rail,
        spots,
        pot,
      }
    }
  }

  // Rows on the felt. The dock is the hand over one bar of actions; after the reveal only the bar.
  const hand = handOf(handCount, size.width - 2 * pad, u(44), u(4))
  // After the reveal the hand is gone: the reactions and the actions take a bar each, so neither crowds the other.
  const dockH = handShown && !revealed ? hand.block + gap + barH : 2 * barH + gap
  const edge = u(8)
  const inner = {
    w: size.width - 2 * pad - 4 * edge,
    h: size.height - 2 * pad - headerH - dockH - 2 * gap - 4 * edge,
  }
  const piles = pilesOf({ w: inner.w, h: Math.min(u(210), inner.h * 0.46) }, spread, scale)
  const potH = revealed ? piles.total : u(84)
  const grid = seatGrid({ w: inner.w, h: inner.h - potH - 2 * edge, count: seats, plateH, scale })
  return {
    kind: 'grid',
    scale,
    pad,
    gap,
    headerH,
    barH,
    dockH,
    hand,
    card: { w: grid.cardW, h: grid.cardH },
    plate: { w: inner.w, h: plateH },
    piles,
    edge,
    potH,
    cols: grid.cols,
    tileH: grid.tileH,
    compact: grid.compact,
  }
}
