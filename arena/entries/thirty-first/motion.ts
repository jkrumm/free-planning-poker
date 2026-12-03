/**
 * Every duration, easing and delay of this entry, in one file, built on basalt-ui's motion tokens (zero under reduced
 * motion). The entry also drops every animation when the person asks for reduced motion and renders the end state.
 *
 * The reveal, at most 1.6 s whatever the room's size:
 *   wave   cards turn over in a diagonal wave across the board, the whole wave inside WAVE_MS
 *   flip   each card turns in --basalt-dur-base
 *   deal   after a short hold, the cards travel into their value's pile, column by column inside DEAL_SPREAD_MS and
 *          each pile from the bottom card up inside PILE_SPREAD_MS, so a pile is built, not dropped
 *   label  a pile's value (its settle button) and its count appear as its top card lands
 */
const WAVE_MS = 300
const HOLD_MS = 50
const DEAL_SPREAD_MS = 180
const PILE_SPREAD_MS = 150

/** How long after the reveal the entry still plays the reveal; later frames render the end state. */
export const REVEAL_MS = 1600

const step = (spread: number, steps: number) =>
  steps <= 1 ? 0 : Math.min(40, spread / (steps - 1))

export const MOTION = {
  /** Custom properties on the table's root, read by the stylesheet. */
  vars: {
    '--t31-flip-duration': 'var(--basalt-dur-base)',
    '--t31-flip-easing': 'var(--basalt-ease-enter)',
    '--t31-deal-duration': 'var(--basalt-dur-slow)',
    '--t31-deal-easing': 'var(--basalt-ease)',
    '--t31-label-duration': 'var(--basalt-dur-fast)',
    '--t31-label-easing': 'var(--basalt-ease-enter)',
    '--t31-pop-duration': 'var(--basalt-dur-fast)',
    '--t31-pop-easing': 'var(--basalt-ease-enter)',
    '--t31-lift-duration': 'var(--basalt-dur-fast)',
    '--t31-lift-easing': 'var(--basalt-ease)',
  },
  /** When a card on the board at (row, col) of a rows × cols grid turns over. */
  flipDelay: (row: number, col: number, rows: number, cols: number) =>
    `${Math.round((row + col) * step(WAVE_MS, rows + cols - 1))}ms`,
  /** When the card at `depth` (0 at the bottom) of pile `column` leaves its seat. */
  dealDelay: (column: number, columns: number, depth: number, deepest: number) =>
    `calc(var(--basalt-dur-base) + ${WAVE_MS + HOLD_MS + Math.round(column * step(DEAL_SPREAD_MS, columns) + depth * step(PILE_SPREAD_MS, deepest))}ms)`,
  /** When pile `column`'s labels appear: as its top card (at `depth`) lands. */
  labelDelay: (column: number, columns: number, depth: number, deepest: number) =>
    `calc(var(--basalt-dur-base) + var(--basalt-dur-slow) + ${WAVE_MS + HOLD_MS + Math.round(column * step(DEAL_SPREAD_MS, columns) + depth * step(PILE_SPREAD_MS, deepest))}ms)`,
} as const
