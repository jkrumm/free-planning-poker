import { describe, expect, test } from 'bun:test'
import { agreementOf, type AgreementRound } from './stat-agreement.ts'

const round = (
  more: Partial<AgreementRound> & { readonly cards?: Record<string, number> } = {},
) => ({
  deck: more.deck ?? 'fibonacci',
  consensus: more.consensus ?? false,
  summary: more.summary ?? null,
  distribution: Object.entries(more.cards ?? {}).map(([label, count]) => ({ label, count })),
})

describe('agreementOf', () => {
  test.each([
    [2, '2'],
    [3, '3-4'],
    [4, '3-4'],
    [5, '5-6'],
    [7, '7-9'],
    [9, '7-9'],
    [10, '10+'],
  ])('%i votes are a table of %s', (votes, bucket) => {
    expect(agreementOf(round({ cards: { '5': votes }, consensus: true })).voters).toBe(
      `${bucket}/agreed`,
    )
  })

  test.each([
    [{ '5': 2 }, '0'],
    [{ '5': 1, '8': 1 }, '1'],
    [{ '3': 1, '8': 1 }, '2'],
    [{ '1': 1, '21': 1 }, 'more'],
    [{ '5': 2, '?': 1 }, '0'],
  ])('%o is %s positions apart', (cards, apart) => {
    expect(agreementOf(round({ cards })).spread).toBe(apart as never)
  })

  test('one vote, or a custom deck, counts in neither', () => {
    const neither = { voters: null, spread: null }
    expect(agreementOf(round({ cards: { '5': 1 }, consensus: true }))).toEqual(neither)
    expect(agreementOf(round({ deck: 'custom', cards: { Foo: 3 } }))).toEqual(neither)
  })

  test('one card of the deck beside a question mark has no distance', () => {
    expect(agreementOf(round({ cards: { '5': 1, '?': 1 } }))).toEqual({
      voters: '2/split',
      spread: null,
    })
  })

  test("a round of v1 is measured by what its summary kept, and a value off the deck isn't", () => {
    const summary = { lowest: 3, highest: 8, count: 6 }
    expect(agreementOf(round({ summary }))).toEqual({ voters: '5-6/split', spread: '2' })
    expect(agreementOf(round({ summary: { lowest: 5, highest: 34, count: 3 } })).spread).toBeNull()
  })
})
