/**
 * The board, as a pure function of the box and the room: no measurement, no clock, so every frame and every run lays
 * out the same. Designed at thirty seats: the grid that fits thirty cards into the felt is the design, and a smaller room
 * gets the same grid with fewer, larger cards on a felt that shrinks to hug them (up to a cap: two seats are two cards
 * across a small table, not two posters). Every position is in CSS pixels from the table's top inline-start corner.
 */

/** A card is five wide by seven tall, like a playing card. */
export const CARD_RATIO = 1.4
/** The gap between two cards on the board, as a share of the card's width. */
const GAP = 0.14

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number }

/** How text on a card is set: the name strip's type size, picked by the card's width. */
export type Type = 'micro' | 'xs' | 'sm' | 'md'

export type Board = {
  readonly compact: boolean
  readonly pad: number
  readonly header: Box
  /** The dock while the round is open (hand and actions) and after the reveal (actions only). */
  readonly dock: Box
  readonly dockRevealed: Box
  /** The spectators' rail above the felt, or null when nobody watches. */
  readonly rail: Box | null
  readonly felt: Box
  /** The felt's inner box, where the cards go. */
  readonly inner: Box
  readonly card: {
    readonly w: number
    readonly h: number
    readonly gap: number
    /** The name strip at the card's top, the part of a card that stays visible in a column. */
    readonly strip: number
    readonly type: Type
    /** The value on a card's face is set in the display size and scaled to the card. */
    readonly valueScale: number
  }
  readonly hand: { readonly w: number; readonly h: number }
  readonly cols: number
  readonly rows: number
}

export type Spot = { readonly x: number; readonly y: number; readonly s: number }

const typeOf = (w: number): Type => (w < 64 ? 'micro' : w < 110 ? 'xs' : w < 170 ? 'sm' : 'md')
const STRIP: Readonly<Record<Type, number>> = { micro: 16, xs: 20, sm: 24, md: 28 }

/** The columns that give the largest card for n cards in a w × h box. */
function fit(n: number, w: number, h: number): { cols: number; rows: number; card: number } {
  let best = { cols: 1, rows: Math.max(1, n), card: 0 }
  for (let cols = 1; cols <= Math.max(1, n); cols += 1) {
    const rows = Math.ceil(Math.max(1, n) / cols)
    const card = Math.min(w / (cols + (cols - 1) * GAP), h / (rows * CARD_RATIO + (rows - 1) * GAP))
    if (card > best.card + 0.5) best = { cols, rows, card }
  }
  return best
}

/** The gap between two cards of the hand, as the stylesheet sets it. */
const HAND_GAP = 6

/**
 * The board for a room with `players` cards on the felt, `spectators` on the rail and `hand` cards in the person's hand,
 * in a `width` × `height` box.
 */
export function board(
  width: number,
  height: number,
  players: number,
  spectators: number,
  hand: number,
): Board {
  const compact = width < 560
  const wide = width >= 1600
  const pad = compact ? 12 : wide ? 28 : 20
  const headerH = compact ? 56 : wide ? 80 : 68
  const handMax = compact ? 44 : wide ? 64 : 52
  // The hand shares the dock's row with the actions on a wide box and has a row of its own on a phone; a long deck
  // wraps into a second row rather than shrinking its cards below a touch target.
  const handRoom = compact ? width - 2 * pad : width - 2 * pad - 520
  const cards = Math.max(1, hand)
  const perRow = (count: number) => Math.floor((handRoom - (count - 1) * HAND_GAP) / count)
  const handRows = perRow(cards) >= 28 ? 1 : 2
  const handW = Math.max(28, Math.min(handMax, perRow(Math.ceil(cards / handRows))))
  const handH = Math.round(handW * CARD_RATIO)
  const handBlock = handRows * handH + (handRows - 1) * HAND_GAP
  const row = compact ? 40 : 44
  const dockH = compact
    ? pad + 10 + handBlock + 8 + row + pad
    : pad + 10 + Math.max(handBlock, row) + pad
  const dockRevealedH = compact ? pad + row + 8 + row + pad : pad + row + pad
  const header = { x: pad, y: 0, w: width - 2 * pad, h: headerH }
  const dock = { x: 0, y: height - dockH, w: width, h: dockH }
  const dockRevealed = { x: 0, y: height - dockRevealedH, w: width, h: dockRevealedH }
  const railH = spectators > 0 ? (compact ? 28 : 32) : 0
  const rail = railH > 0 ? { x: pad, y: headerH, w: width - 2 * pad, h: railH } : null
  const top = headerH + (railH > 0 ? railH + 8 : 0)
  const area = { x: pad, y: top, w: width - 2 * pad, h: Math.max(80, dock.y - top - 8) }
  const fp = compact ? 10 : wide ? 24 : 18
  const grid = fit(players, area.w - 2 * fp, area.h - 2 * fp)
  const cap = compact ? 120 : wide ? 220 : 168
  const w = Math.max(24, Math.floor(Math.min(grid.card, cap)))
  const h = Math.round(w * CARD_RATIO)
  const gap = Math.round(w * GAP)
  const gw = grid.cols * w + (grid.cols - 1) * gap
  const gh = grid.rows * h + (grid.rows - 1) * gap
  // The felt hugs the grid but never gets narrower than a short row of cards, so two seats still sit at a table.
  const fw = Math.min(area.w, Math.max(gw + 2 * fp, Math.min(area.w, w * 3.6 + 2 * fp)))
  const fh = Math.min(area.h, Math.max(gh + 2 * fp, Math.min(area.h, h * 1.5 + 2 * fp)))
  const felt = {
    x: Math.round(area.x + (area.w - fw) / 2),
    y: Math.round(area.y + (area.h - fh) / 2),
    w: Math.round(fw),
    h: Math.round(fh),
  }
  const inner = { x: felt.x + fp, y: felt.y + fp, w: felt.w - 2 * fp, h: felt.h - 2 * fp }
  const type = typeOf(w)
  return {
    compact,
    pad,
    header,
    dock,
    dockRevealed,
    rail,
    felt,
    inner,
    card: { w, h, gap, strip: STRIP[type], type, valueScale: Math.min(3, Math.max(0.6, w / 64)) },
    hand: { w: handW, h: handH },
    cols: grid.cols,
    rows: grid.rows,
  }
}

/** Where the n-th card of the open round sits: rows filled in seat order, the last row centred. */
export function seatSpot(
  b: Board,
  order: number,
  count: number,
): Spot & { row: number; col: number } {
  const { w, h, gap } = b.card
  const row = Math.floor(order / b.cols)
  const col = order % b.cols
  const inRow = Math.min(b.cols, count - row * b.cols)
  const rowW = inRow * w + (inRow - 1) * gap
  const gh = b.rows * h + (b.rows - 1) * gap
  return {
    x: Math.round(b.inner.x + (b.inner.w - rowW) / 2 + col * (w + gap)),
    y: Math.round(b.inner.y + (b.inner.h - gh) / 2 + row * (h + gap)),
    s: 1,
    row,
    col,
  }
}

export type Column = {
  /** A stable key: the card's label, or `-` for the seats that did not vote. */
  readonly key: string
  /** The seats in this column, in seat order: the first lies at the bottom of the pile. */
  readonly seats: readonly number[]
}

export type Spread = {
  readonly spots: ReadonlyMap<number, Spot & { readonly column: number; readonly depth: number }>
  /** The most cards in one pile. */
  readonly deepest: number
  /** Each column's label box above its pile (the value, which settles on it) and its count box below. */
  readonly labels: readonly { readonly head: Box; readonly foot: Box }[]
  readonly scale: number
}

/**
 * The reveal's end state: the cards dealt into one pile per value, in deck order, each pile fanned downwards so every
 * name stays readable, the piles' heights the histogram. Piles wrap into a second band when one band would shrink the
 * cards too far (a phone at thirty seats). On consensus the one pile closes into a stack.
 */
export function spread(b: Board, columns: readonly Column[], consensus: boolean): Spread {
  const { w, h, strip } = b.card
  const labelH = b.compact ? 26 : 34
  const footH = b.compact ? 18 : 22
  const chrome = labelH + 6 + 4 + footH
  const k = Math.max(1, columns.length)
  const fan = consensus ? 0.18 : 1
  let best = { bands: 1, s: 0 }
  for (let bands = 1; bands <= Math.min(3, k); bands += 1) {
    const perBand = Math.ceil(k / bands)
    const bandH = (b.inner.h - (bands - 1) * 10) / bands
    let s = Math.min(1, b.inner.w / (w * (perBand + (perBand - 1) * 0.16)))
    for (let band = 0; band < bands; band += 1) {
      const tallest = Math.max(
        1,
        ...columns.slice(band * perBand, (band + 1) * perBand).map((column) => column.seats.length),
      )
      s = Math.min(s, (bandH - chrome) / ((tallest - 1) * strip * fan + h))
    }
    if (s > best.s + 0.02) best = { bands, s }
  }
  const s = Math.max(0.3, best.s)
  const perBand = Math.ceil(k / best.bands)
  const cw = w * s
  const gap = cw * 0.16
  const bandH = (b.inner.h - (best.bands - 1) * 10) / best.bands
  const spots = new Map<number, Spot & { column: number; depth: number }>()
  const labels: { head: Box; foot: Box }[] = []
  columns.forEach((column, index) => {
    const band = Math.floor(index / perBand)
    const inBand = Math.min(perBand, k - band * perBand)
    const bandW = inBand * cw + (inBand - 1) * gap
    const slot = index - band * perBand
    const tallest = Math.max(
      1,
      ...columns.slice(band * perBand, (band + 1) * perBand).map((other) => other.seats.length),
    )
    const pileH = chrome + ((tallest - 1) * strip * fan + h) * s
    const x = b.inner.x + (b.inner.w - bandW) / 2 + slot * (cw + gap)
    const y = b.inner.y + band * (bandH + 10) + Math.max(0, (bandH - pileH) / 2)
    const bottom = y + labelH + 6 + ((column.seats.length - 1) * strip * fan + h) * s
    labels.push({
      head: { x: Math.round(x), y: Math.round(y), w: Math.round(cw), h: labelH },
      foot: {
        x: Math.round(x - gap / 2),
        y: Math.round(bottom + 4),
        w: Math.round(cw + gap),
        h: footH,
      },
    })
    column.seats.forEach((seat, depth) => {
      spots.set(seat, {
        x: Math.round(x),
        y: Math.round(y + labelH + 6 + depth * strip * fan * s),
        s: Math.round(s * 1000) / 1000,
        column: index,
        depth,
      })
    })
  })
  return {
    spots,
    labels,
    scale: s,
    deepest: Math.max(1, ...columns.map((column) => column.seats.length)),
  }
}
