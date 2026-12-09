import { describe, expect, test } from 'bun:test'
import {
  cleanSeatName,
  displayNameProblem,
  NAME_LIMITS,
  normaliseDisplayName,
  normaliseSeatName,
  parseDisplayName,
  parseSeatName,
  seatNameProblem,
} from '../src/names.ts'

// What breaks rendering: control characters, zero-width characters, and bidirectional overrides and isolates.
const BREAKS = {
  nul: 'a\u0000b',
  newline: 'a\nb',
  tab: 'a\tb',
  'zero-width space': 'a\u200Bb',
  'zero-width joiner': 'a\u200Db',
  'byte order mark inside': 'a\uFEFFb',
  'right-to-left override': 'a\u202Eb',
  'left-to-right isolate': '\u2066ab',
  'line separator': 'a\u2028b',
} as const

describe('a seat name (v1: 3 to 15 letters A-Z; v9: letters of any script, digits, spaces, apostrophe, hyphen, dot)', () => {
  test.each([
    'Ada',
    'Zoë',
    'José María',
    'Müller',
    '李雷',
    'Анна',
    'Jean-Luc',
    "O'Neil",
    'O’Neil',
    'J. R.',
    'Guest 42',
    '7',
    'Priya',
  ])('%s is a name', (input) => {
    expect(parseSeatName(input)).toBe(input.charAt(0).toUpperCase() + input.slice(1))
  })

  test.each([
    ['  alice   smith ', 'Alice smith'],
    ['élodie', 'Élodie'],
    ["o'neil", "O'neil"],
    ['mcDonald', 'McDonald'],
    ['ßeta', 'ßeta'],
    ['李雷', '李雷'],
    ['anna\u00A0\u3000maria', 'Anna maria'],
  ])(
    '%p is tidied to %p: trimmed, inner whitespace collapsed, first letter capital',
    (input, name) => {
      expect(parseSeatName(input)).toBe(name)
    },
  )

  test.each(Object.entries(BREAKS))('a name with a %s is refused', (_, input) => {
    expect(parseSeatName(input)).toBeUndefined()
    expect(seatNameProblem(input)).toBe('characters')
  })

  test.each(['', ' ', '   \u00A0 ', '\t\n'])(
    'only whitespace (%p) is refused as empty',
    (input) => {
      expect(parseSeatName(input)).toBeUndefined()
      expect(seatNameProblem(input)).toBe('empty')
    },
  )

  test.each(['Jo_hn', 'a<b>', 'Ann 🙂', 'a/b', '-ann', '.ann', "'ann", '...'])(
    '%p holds a character v9 does not allow',
    (input) => {
      expect(parseSeatName(input)).toBeUndefined()
      expect(seatNameProblem(input)).toBe('characters')
    },
  )

  test('the cap is 24 characters, counted as people count them', () => {
    expect(NAME_LIMITS.seat).toBe(24)
    expect(parseSeatName('A'.repeat(24))).toBe('A'.repeat(24))
    expect(parseSeatName('A'.repeat(25))).toBeUndefined()
    expect(seatNameProblem('A'.repeat(25))).toBe('long')
    expect(parseSeatName('\u{20BB7}'.repeat(24))).toBe('\u{20BB7}'.repeat(24))
    expect(parseSeatName('\u{20BB7}'.repeat(25))).toBeUndefined()
  })

  test('a name that is no string is refused', () => {
    for (const input of [undefined, null, 42, {}, ['Ada']])
      expect(parseSeatName(input)).toBeUndefined()
  })

  test('a valid name has no problem', () => {
    expect(seatNameProblem('Ada')).toBeUndefined()
  })
})

describe("a room display name (v9 took 1 to 60 of anything; the characters are the person's now)", () => {
  test.each([
    'Team Alpha Planning',
    'Sprint 42',
    'Backend - Q4',
    'Café Düsseldorf',
    '开发团队',
    "Ann's room",
    'v1.2',
  ])('%s is a display name, kept as typed', (input) => {
    expect(parseDisplayName(input)).toBe(input)
  })

  test('no capital is added; space is trimmed and collapsed', () => {
    expect(parseDisplayName('  team   alpha ')).toBe('team alpha')
  })

  test.each(Object.entries(BREAKS))('a display name with a %s is refused', (_, input) => {
    expect(parseDisplayName(input)).toBeUndefined()
    expect(displayNameProblem(input)).toBe('characters')
  })

  test.each(['', '  ', '\t'])('only whitespace (%p) is refused as empty', (input) => {
    expect(parseDisplayName(input)).toBeUndefined()
    expect(displayNameProblem(input)).toBe('empty')
  })

  test('the cap is 60 characters', () => {
    expect(NAME_LIMITS.display).toBe(60)
    expect(parseDisplayName('a'.repeat(60))).toBe('a'.repeat(60))
    expect(parseDisplayName('a'.repeat(61))).toBeUndefined()
    expect(displayNameProblem('a'.repeat(61))).toBe('long')
  })

  test.each(['Team_Alpha', 'a<b>', '🚀 Launch'])(
    '%p holds a character v9 does not allow',
    (input) => {
      expect(parseDisplayName(input)).toBeUndefined()
    },
  )
})

describe('names already stored are read, never refused', () => {
  test('a stored seat name is tidied and loses what breaks rendering, nothing else', () => {
    expect(normaliseSeatName('  alice ')).toBe('Alice')
    expect(normaliseSeatName('a\u202Eb\u200Bc')).toBe('Abc')
    expect(normaliseSeatName('jo_hn')).toBe('Jo_hn')
    expect(normaliseSeatName('x'.repeat(32))).toBe('X'.repeat(1) + 'x'.repeat(31))
  })

  test('a stored display name is tidied the same way and keeps its case', () => {
    expect(normaliseDisplayName('  team \u202E alpha ')).toBe('team alpha')
  })

  test("a name from this device's older profile is cleaned to one the server takes", () => {
    expect(cleanSeatName('jo_hn<b>')).toBe('Johnb')
    expect(cleanSeatName('--ann')).toBe('Ann')
    expect(cleanSeatName('A'.repeat(40))).toBe('A'.repeat(24))
    expect(cleanSeatName('a\u202Eb')).toBe('Ab')
    expect(cleanSeatName('🙂')).toBe('')
  })
})
