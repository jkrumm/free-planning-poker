import { describe, expect, test } from 'bun:test'
import { asideOf, ASIDE_PX, TABLE_WIDE_PX } from './layout.ts'

describe('where the result stands beside the standing felt', () => {
  test("from the least box that holds both to where the table's wide layout starts", () => {
    expect(asideOf(ASIDE_PX - 1)).toBe(false)
    expect(asideOf(ASIDE_PX)).toBe(true)
    expect(asideOf(TABLE_WIDE_PX - 1)).toBe(true)
    expect(asideOf(TABLE_WIDE_PX)).toBe(false)
  })

  test('a tablet upright keeps the table stacked, a tablet on its side does not', () => {
    // The box is the room's width less the rail (56 px) and the page's two margins (32 px).
    const box = (room: number) => room - 56 - 32
    expect(asideOf(box(768))).toBe(false)
    expect(asideOf(box(1024))).toBe(true)
    expect(asideOf(box(1180))).toBe(true)
    expect(asideOf(box(1280))).toBe(false)
  })

  test('a box not measured yet is the whole table', () => {
    expect(asideOf(0)).toBe(false)
  })
})
