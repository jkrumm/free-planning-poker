/**
 * Where the cards of the small table lie (small.tsx): places at even steps along an oval inside the felt, the first one
 * at the bottom centre, where the viewer sits at the big table too. Pure, in the units of the drawing's own box.
 */

export const BOX = { width: 480, height: 240 } as const
/** The wooden rail round the felt. */
export const RAIL = 13
/** How far inside the table's edge the cards' middles lie. */
const INSET = 43
const RADIUS = BOX.height / 2 - INSET
const STRAIGHT = BOX.width - BOX.height
const ROUND = Math.PI * RADIUS
const AROUND = 2 * (STRAIGHT + ROUND)
/** A card's widest, and its share of the step to the next one, so thirty never touch. */
const CARD_WIDTH = 25
const CARD_SHARE = 0.56
const CARD_RATIO = 1.4
/** The places a table shows although nobody sits there. */
const LEAST = 7

export type Place = { readonly x: number; readonly y: number }

const round = (value: number) => Math.round(value * 10) / 10

/** The point this far along the oval, clockwise from its bottom centre. */
function along(distance: number): Place {
  const [left, right] = [BOX.height / 2, BOX.width - BOX.height / 2]
  const middle = BOX.height / 2
  let rest = distance
  if (rest <= STRAIGHT / 2) return { x: BOX.width / 2 - rest, y: middle + RADIUS }
  rest -= STRAIGHT / 2
  if (rest <= ROUND) {
    const angle = rest / RADIUS
    return { x: left - RADIUS * Math.sin(angle), y: middle + RADIUS * Math.cos(angle) }
  }
  rest -= ROUND
  if (rest <= STRAIGHT) return { x: left + rest, y: middle - RADIUS }
  rest -= STRAIGHT
  if (rest <= ROUND) {
    const angle = rest / RADIUS
    return { x: right + RADIUS * Math.sin(angle), y: middle - RADIUS * Math.cos(angle) }
  }
  return { x: right - (rest - ROUND), y: middle + RADIUS }
}

/**
 * The places of a table with this many cards on it, and the size of a card there. `own` keeps the bottom place for the
 * viewer, whoever else is there.
 */
export function placesOf(people: number, own: boolean) {
  const count = Math.max(LEAST, people + (own ? 1 : 0))
  const step = AROUND / count
  const width = round(Math.min(CARD_WIDTH, step * CARD_SHARE))
  const places = Array.from({ length: count }, (_, index): Place => {
    const { x, y } = along(index * step)
    return { x: round(x), y: round(y) }
  })
  return { places, card: { width, height: round(width * CARD_RATIO) } }
}

/**
 * The order in which the places fill: each new card as far from the ones that lie there as it can, so two people sit
 * across from each other and one more moves nobody. The first place is the viewer's (`own`) and never handed out.
 */
export function fillOrder(count: number, own: boolean): readonly number[] {
  const apart = (a: number, b: number) => {
    const step = Math.abs(a - b)
    return Math.min(step, count - step)
  }
  const taken: number[] = [0]
  const free = Array.from({ length: count - 1 }, (_, index) => index + 1)
  while (free.length > 0) {
    let best = 0
    const room = (index: number) => Math.min(...taken.map((other) => apart(index, other)))
    for (let nth = 1; nth < free.length; nth += 1)
      if (room(free[nth]!) > room(free[best]!)) best = nth
    taken.push(...free.splice(best, 1))
  }
  return own ? taken.slice(1) : taken
}
