import { describe, expect, test } from 'bun:test'
import { ROUND_AT } from '../landing/scripts.ts'
import { wireLines } from './wire.ts'

describe("challenger A's wire", () => {
  const lines = wireLines()

  test('no line before the reveal carries a card, and the reveal carries all seven', () => {
    const reveal = lines.at(-1)
    expect(lines.slice(0, -1).map((line) => line.cards)).toEqual(lines.slice(0, -1).map(() => 0))
    expect(reveal?.kind).toBe('reveal')
    expect(reveal?.cards).toBe(7)
    expect(reveal?.text).toContain('"card":{"label":"13","value":13}')
  })

  test("the nth vote arrives with the table's nth frame, the reveal with its reveal", () => {
    const votes = lines.filter((line) => line.kind === 'vote')
    expect(votes.map((line) => line.at)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(lines.at(-1)?.at).toBe(ROUND_AT.revealed)
  })

  test('a line names the seat and never the card', () => {
    expect(lines[0]?.text).toBe(
      '{"frame":"evt","seq":8,"type":"poker.voted","payload":{"round":"01a2646e…","seat":1}}',
    )
  })
})
