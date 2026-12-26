import { describe, expect, test } from 'bun:test'
import { DECKS, parseCard, parseDeck } from '../src/decks.ts'
import {
  ACCESS_CODE_ALPHABET,
  generateAccessCode,
  parseAccessCode,
  parseJoin,
  parseRoomName,
  parseSeatIndex,
  parseSlug,
  parseTopicRef,
  parseV1Address,
  sameAccessCode,
} from '../src/values.ts'

describe('Slug', () => {
  test.each(['482913', '48291377', 'team-alpha', 'a1b', 'TEAM-Alpha '])('%s is a slug', (input) => {
    expect(parseSlug(input)).toBe(input.trim().toLowerCase() as never)
  })
  test.each(['1234567890123456', '123-456', 'ab', 'a'.repeat(31), 'team alpha', 'tëam', 42])(
    '%p is no slug',
    (input) => {
      expect(parseSlug(input)).toBeUndefined()
    },
  )
})

test('a name follows the rule exactly as typed, and is never a number', () => {
  for (const name of ['team-alpha', 'abc', 'a1b', 'x'.repeat(30), 'sprint-42'])
    expect(parseRoomName(name)).toBe(name as never)
  for (const name of [
    'Team-Alpha',
    ' abc',
    'ab',
    'x'.repeat(31),
    '123456',
    '1234',
    'a b',
    'café',
    'new',
  ])
    expect(parseRoomName(name)).toBeUndefined()
})

describe('v1 address', () => {
  test.each([
    ['123456', '123456'],
    ['team-alpha', 'team-alpha'],
    ['my team', 'my-team'],
    ['my_team', 'my-team'],
    [' Team  Alpha! ', 'team-alpha'],
    ['müller', 'muller'],
    ["o'neil\\x", 'o-neil-x'],
    ['🚀 rockets', 'rockets'],
    ['a b', 'a-b'],
  ])('%s leads to %s', (input, slug) => {
    expect(parseV1Address(input)).toBe(slug as never)
  })
  test.each(['42', '48291', '4829137', '007'])(
    'the v1 number or digits-only name %s is an address nobody can book',
    (input) => {
      expect(parseV1Address(input)).toBe(input as never)
      expect(parseSlug(input)).toBe(input as never)
      expect(parseRoomName(input)).toBeUndefined()
    },
  )
  test.each(['ab', '!!!', '12 34', '1234567890123456', 'new', 'NEW', 'New!'])(
    '%p leads nowhere',
    (input) => {
      expect(parseV1Address(input)).toBeUndefined()
    },
  )
})

describe('the join field', () => {
  test.each([
    ['482913', '482913', ''],
    [' 482 913 ', '482913', ''],
    ['4829 1357', '48291357', ''],
    // A v1 room's number of another length.
    ['12 34', '1234', ''],
    ['12345', '12345', ''],
    ['team-alpha', 'team-alpha', ''],
    ['Team-Alpha', 'team-alpha', ''],
    ['https://free-planning-poker.com/room/team-alpha', 'team-alpha', ''],
    ['https://free-planning-poker.com/room/team-alpha#p%26ss', 'team-alpha', 'p%26ss'],
    ['https://free-planning-poker.com/room/1234567', '1234567', ''],
    ['http://localhost/room/482913/?embed=1#Gr%C3%BCn%20%237', '482913', 'Gr%C3%BCn%20%237'],
    ['free-planning-poker.com/room/482913', '482913', ''],
    ['free-planning-poker.com/room/482913#abc', '482913', 'abc'],
    ['/room/482913', '482913', ''],
    ['/room/Design-Crit/', 'design-crit', ''],
    // A v1 room's link, whose name the app maps as the importer does.
    ['https://free-planning-poker.com/room/team_alpha', 'team-alpha', ''],
  ])('%s opens %s', (input, slug, fragment) => {
    const target = parseJoin(input)
    expect([String(target?.slug), target?.fragment]).toEqual([slug, fragment])
  })

  test.each([
    '',
    '---',
    '12-34',
    'ab',
    'new',
    'team alpha',
    '/room/new',
    'https://example.com/about',
    'https://free-planning-poker.com/',
    'https://free-planning-poker.com/room/new',
    'https://free-planning-poker.com/room/482913/summary',
    'https://free-planning-poker.com/room/%',
  ])('%s opens nothing', (input) => {
    expect(parseJoin(input)).toBeUndefined()
  })
})

describe('SeatIndex', () => {
  test('a non-negative safe integer', () => {
    expect(parseSeatIndex(0)).toBe(0 as never)
    expect(parseSeatIndex(-1)).toBeUndefined()
    expect(parseSeatIndex(1.5)).toBeUndefined()
    expect(parseSeatIndex('1')).toBeUndefined()
  })
})

describe('AccessCode', () => {
  test('trimmed, 2 to 32 characters, no control characters', () => {
    expect(parseAccessCode('  café au lait ')).toBe('café au lait' as never)
    expect(parseAccessCode('a')).toBeUndefined()
    expect(parseAccessCode('a'.repeat(33))).toBeUndefined()
    expect(parseAccessCode('ab\u0007')).toBeUndefined()
    // An unpaired surrogate, which Postgres cannot store; a pair is a character.
    for (const lone of ['ab\uD83D', '\uDE00ab']) expect(parseAccessCode(lone)).toBeUndefined()
    expect(parseAccessCode('ab😀')).toBe('ab😀' as never)
  })
  test('compared after NFKC and case folding', () => {
    expect(sameAccessCode(parseAccessCode('K7M2QX')!, parseAccessCode('k7m2qx')!)).toBe(true)
    expect(sameAccessCode(parseAccessCode('ﬁne')!, parseAccessCode('FINE')!)).toBe(true)
    expect(sameAccessCode(parseAccessCode('abc')!, parseAccessCode('abd')!)).toBe(false)
  })
  test('stored trimmed, refused below 2 and above 32 characters, opened in any case or width', () => {
    expect(String(parseAccessCode('  ab  '))).toBe('ab')
    for (const refused of ['a', 'a'.repeat(33)]) expect(parseAccessCode(refused)).toBeUndefined()
    for (const typed of ['ABC', 'ＡＢＣ'])
      expect(sameAccessCode(parseAccessCode('abc')!, parseAccessCode(typed)!)).toBe(true)
  })
})

describe('TopicRef', () => {
  test('needs an id or a key, and a known source or none', () => {
    expect(
      parseTopicRef({ source: 'jira', id: null, key: 'A-1', site: 'x.atlassian.net' }),
    ).toBeDefined()
    expect(parseTopicRef({ source: null, id: null, key: null, site: 'x' })).toBeUndefined()
    expect(parseTopicRef({ source: 'trello', id: '1', key: null, site: null })).toBeUndefined()
    expect(parseTopicRef({ source: null, id: '', key: 'A-1', site: null })).toBeUndefined()
  })
})

const card = (label: string, value: number | null) => ({ label, value })

describe('Card and Deck', () => {
  test('a card has a short label and a finite number or none', () => {
    expect(parseCard({ label: '5', value: 5 })).toEqual({ label: '5', value: 5 } as never)
    expect(parseCard({ label: '', value: 5 })).toBeUndefined()
    expect(parseCard({ label: '123456789', value: 5 })).toBeUndefined()
    expect(parseCard({ label: '5', value: Number.NaN })).toBeUndefined()
  })
  test('a built-in deck parses only as defined', () => {
    for (const deck of Object.values(DECKS))
      expect(parseDeck(JSON.parse(JSON.stringify(deck)))).toEqual(deck)
    expect(parseDeck({ id: 'fibonacci', cards: [{ label: '1', value: 1 }] })).toBeUndefined()
  })
  test('a custom deck: ascending numbered cards, unique labels, no special card', () => {
    expect(parseDeck({ id: 'custom', cards: [card('S', 1), card('L', 3)] })).toBeDefined()
    expect(parseDeck({ id: 'custom', cards: [card('L', 3), card('S', 1)] })).toBeUndefined()
    expect(parseDeck({ id: 'custom', cards: [card('S', 1), card('S', 2)] })).toBeUndefined()
    expect(parseDeck({ id: 'custom', cards: [card('?', 1)] })).toBeUndefined()
    expect(parseDeck({ id: 'custom', cards: [card('X', null)] })).toBeUndefined()
    expect(parseDeck({ id: 'custom', cards: [] })).toBeUndefined()
    expect(parseDeck({ id: 'other', cards: [card('S', 1)] })).toBeUndefined()
  })
})

describe('generated AccessCode', () => {
  test('1,000 passwords have six characters of the alphabet each', () => {
    const six = new RegExp(`^[${ACCESS_CODE_ALPHABET}]{6}$`)
    for (let i = 0; i < 1000; i += 1)
      expect(generateAccessCode((n) => crypto.getRandomValues(new Uint8Array(n)))).toMatch(six)
  })

  test('the alphabet holds 31 characters, none of 0, 1, i, l, o', () => {
    expect(new Set(ACCESS_CODE_ALPHABET).size).toBe(31)
    for (const confusable of '01ilo') expect(ACCESS_CODE_ALPHABET).not.toContain(confusable)
  })

  test('six characters of the alphabet, and a byte past the last full cycle is drawn again', () => {
    // 248 and above would favour the first eight characters; they are skipped.
    const batches = [
      [255, 248, 0, 1, 2, 3],
      [30, 31, 0, 0, 0, 0],
    ]
    const code = generateAccessCode(() => new Uint8Array(batches.shift() ?? []))
    expect(String(code)).toBe('2345z2')
    expect(parseAccessCode(code)).toBe(code)
  })
})
