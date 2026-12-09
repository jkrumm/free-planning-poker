import { describe, expect, test } from 'bun:test'
import { imprintBlock, ownerAddress, ownerEmail } from './owner.ts'

const address = ['Musterstr. 1', '80000 München', 'Deutschland']
const responsible =
  'Verantwortlich für den Inhalt gemäß § 18 Abs. 1 MStV: Johannes Krumm (Anschrift wie oben)'

describe('imprintBlock', () => {
  test('both set: name and address, the e-mail address, the responsible person', () => {
    expect(imprintBlock(address, 'kontakt@example.com')).toEqual({
      lines: ['Johannes Krumm', ...address],
      email: 'kontakt@example.com',
      complete: true,
      responsible,
    })
  })

  test('both empty: name and town only, no e-mail address, no responsible line', () => {
    expect(imprintBlock([], '')).toEqual({
      lines: ['Johannes Krumm', 'Munich, Germany'],
      email: undefined,
      complete: false,
      responsible: undefined,
    })
  })

  test('one of the two set is not complete', () => {
    expect(imprintBlock(address, '')).toMatchObject({ complete: false, responsible })
    expect(imprintBlock([], 'kontakt@example.com')).toMatchObject({
      complete: false,
      email: 'kontakt@example.com',
      responsible: undefined,
    })
  })

  test("the owner's constants are address lines and an e-mail address, or empty", () => {
    expect(ownerAddress.every((line) => line.trim() !== '')).toBe(true)
    expect(ownerEmail).toMatch(/^$|^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i)
  })
})
