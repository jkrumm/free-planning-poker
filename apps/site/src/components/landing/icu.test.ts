import { describe, expect, test } from 'bun:test'
import { formatMessage } from './icu.ts'

describe('formatMessage', () => {
  test('puts values in', () => {
    expect(formatMessage('{name} (you), {state}', { name: 'Mara', state: 'voted' }, 'en')).toBe(
      'Mara (you), voted',
    )
  })

  test('picks the plural branch and writes the count for #', () => {
    const progress =
      '{players, plural, one {{voted} of # player voted} other {{voted} of # players voted}}'
    expect(formatMessage(progress, { players: 1, voted: 0 }, 'en')).toBe('0 of 1 player voted')
    expect(formatMessage(progress, { players: 6, voted: 4 }, 'en')).toBe('4 of 6 players voted')
  })

  test('formats a number value in the locale', () => {
    expect(formatMessage('{count} × {label}', { count: 1200, label: '5' }, 'de')).toBe('1.200 × 5')
  })

  test('an exact branch wins over the category', () => {
    expect(formatMessage('{n, plural, =0 {none} one {one} other {#}}', { n: 0 }, 'en')).toBe('none')
  })

  test('a missing value is a bug', () => {
    expect(() => formatMessage('Vote {label}', {}, 'en')).toThrow('no value')
  })
})
