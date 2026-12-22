import { describe, expect, test } from 'bun:test'
import { BOX, fillOrder, placesOf, RAIL } from './small-places.ts'

describe('the small table', () => {
  test('from nobody to thirty people, no card leaves the felt and no two touch', () => {
    for (const own of [true, false])
      for (let people = 0; people <= 30; people += 1) {
        const { places, card } = placesOf(people, own)
        expect(places.length).toBeGreaterThanOrEqual(people + (own ? 1 : 0))
        for (const [index, place] of places.entries()) {
          expect(place.y - card.height / 2).toBeGreaterThan(RAIL)
          expect(place.y + card.height / 2).toBeLessThan(BOX.height - RAIL)
          expect(place.x - card.width / 2).toBeGreaterThan(RAIL)
          expect(place.x + card.width / 2).toBeLessThan(BOX.width - RAIL)
          for (const other of places.slice(index + 1))
            expect(
              Math.abs(place.x - other.x) >= card.width ||
                Math.abs(place.y - other.y) >= card.height,
            ).toBe(true)
        }
      }
  })

  test('the first place is at the bottom centre, and the viewer keeps it', () => {
    expect(placesOf(3, true).places[0]).toEqual({ x: BOX.width / 2, y: 197 })
    expect(fillOrder(7, true)).not.toContain(0)
    expect(fillOrder(7, true).toSorted((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6])
    expect(fillOrder(7, false)[0]).toBe(0)
  })

  test('one more person fills one more place and moves nobody', () => {
    const order = fillOrder(12, true)
    expect(new Set(order).size).toBe(order.length)
    // Two people sit apart: across the table, not side by side.
    expect(Math.abs(order[0]! - order[1]!)).toBeGreaterThan(2)
  })
})
