/**
 * The table's geometry as a property: for every number of players from 2 to 30 and container widths from 360 to
 * 1920 px, no two seats overlap and no seat leaves the container. A seat is its name plate at its longest and the
 * card in front of it.
 */
import { describe, expect, test } from 'bun:test'
import { layoutOf, type Layout, type Rect } from './layout.ts'

const WIDTHS = [
  360, 375, 390, 412, 480, 600, 700, 768, 900, 1024, 1099, 1100, 1280, 1440, 1600, 1920,
]
const HEIGHTS = [640, 800, 1080]
/** A deck of ten numbers and the two special cards, and the five reactions of a room that is not calm. */
const HAND = 12
const REACTIONS = 5

const plateOf = (layout: Layout, nth: number): Rect => {
  const plate = layout.seats[nth]!.plate
  return { x: plate.x - plate.a * plate.w, y: plate.y - plate.h / 2, w: plate.w, h: plate.h }
}

const cardOf = (layout: Layout, nth: number): Rect => {
  const card = layout.seats[nth]!.card
  const { cardW, cardH } = layout.step
  return { x: card.x - cardW / 2, y: card.y - cardH / 2, w: cardW, h: cardH }
}

const overlap = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

const inside = (rect: Rect, box: Layout['box']) =>
  rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= box.w && rect.y + rect.h <= box.h

function problemsOf(layout: Layout, players: number): string[] {
  const problems: string[] = []
  if (layout.seats.length !== players)
    problems.push(`${layout.seats.length} seats for ${players} players`)
  const rects = layout.seats.map((_, nth) => ({
    plate: plateOf(layout, nth),
    card: cardOf(layout, nth),
  }))
  rects.forEach((seat, nth) => {
    for (const [part, rect] of Object.entries(seat))
      if (!inside(rect, layout.box)) problems.push(`seat ${nth}: its ${part} leaves the container`)
    for (let other = nth + 1; other < rects.length; other += 1) {
      const them = rects[other]!
      const pairs: [string, Rect, Rect][] = [
        ['plate and plate', seat.plate, them.plate],
        ['card and card', seat.card, them.card],
        ['plate and card', seat.plate, them.card],
        ['card and plate', seat.card, them.plate],
      ]
      for (const [what, a, b] of pairs)
        if (overlap(a, b)) problems.push(`seats ${nth} and ${other}: ${what} overlap`)
    }
  })
  return problems
}

describe('the layout', () => {
  // Docked: the room shows the round beside the table, which then draws no bar (TableProps.docked).
  for (const docked of [false, true])
    for (const width of WIDTHS)
      for (const height of HEIGHTS)
        test(`${width} x ${height}${docked ? ', docked' : ''}: 2 to 30 players, no seat overlaps another or leaves the box`, () => {
          const problems: string[] = []
          for (let players = 2; players <= 30; players += 1) {
            const layout = layoutOf({
              size: { width, height },
              players,
              handCount: HAND,
              reactionCount: REACTIONS,
              docked,
            })
            for (const problem of problemsOf(layout, players))
              problems.push(`${players} players: ${problem}`)
          }
          expect(problems).toEqual([])
        })

  test('a seat at the edge of the box counts as outside it', () => {
    const layout = layoutOf({
      size: { width: 1280, height: 800 },
      players: 2,
      handCount: HAND,
      reactionCount: 0,
    })
    const squeezed = { ...layout, box: { w: 1, h: 1 } }
    expect(
      problemsOf(squeezed, 2).some((problem) => problem.includes('leaves the container')),
    ).toBe(true)
  })
})
