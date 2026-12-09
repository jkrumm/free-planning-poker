import { describe, expect, test } from 'bun:test'
import { siblingsOf } from './related.ts'

const entries = ['e', 'd', 'c', 'b', 'a'].map((id) => ({ id }))
const idsFor = (id: string, list = entries) => siblingsOf(list, id).map((entry) => entry.id)

describe('the siblings an entry links', () => {
  test('the next three in the list, around its end, never itself', () => {
    expect(idsFor('e')).toEqual(['d', 'c', 'b'])
    expect(idsFor('b')).toEqual(['a', 'e', 'd'])
    expect(idsFor('a')).toEqual(['e', 'd', 'c'])
  })

  test('every entry of a section is linked by another one', () => {
    for (let length = 2; length <= 8; length += 1) {
      const list = Array.from({ length }, (_, index) => ({ id: String(index) }))
      const linked = new Set(list.flatMap((entry) => idsFor(entry.id, list)))
      expect(linked.size).toBe(length)
    }
  })

  test('none for a lone entry or one the list does not hold', () => {
    expect(idsFor('a', [{ id: 'a' }])).toEqual([])
    expect(idsFor('z')).toEqual([])
  })
})
