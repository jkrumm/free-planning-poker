import { describe, expect, test } from 'bun:test'
import { WIDE_BOX_PX } from '@fpp/table/layout'
import { asideOf, ASIDE_PX } from './layout.ts'

describe('where the result stands beside the standing felt', () => {
  test("from the least box that holds both to where the table's wide layout starts", () => {
    expect(asideOf(ASIDE_PX - 1)).toBe(false)
    expect(asideOf(ASIDE_PX)).toBe(true)
    expect(asideOf(WIDE_BOX_PX - 1)).toBe(true)
    expect(asideOf(WIDE_BOX_PX)).toBe(false)
  })

  test('a box not measured yet is the whole table', () => {
    expect(asideOf(0)).toBe(false)
  })
})
