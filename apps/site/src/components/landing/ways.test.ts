import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'bun:test'
import { joinHref, parseJoin, recentRooms } from './ways.ts'

describe('the join field', () => {
  const open = (input: string) => {
    const target = parseJoin(input)
    return target === undefined ? undefined : joinHref(target)
  }

  test('a link opens its room and keeps its fragment as written', () => {
    expect(open('https://free-planning-poker.com/room/team-alpha#p%26ss')).toBe(
      '/room/team-alpha#p%26ss',
    )
    expect(open('free-planning-poker.com/room/482913')).toBe('/room/482913')
    expect(open('/room/Design-Crit/')).toBe('/room/design-crit')
  })

  test('a number opens its room, with or without spaces', () => {
    expect(open('482913')).toBe('/room/482913')
    expect(open(' 482 913 ')).toBe('/room/482913')
  })

  test('a name opens its room', () => {
    expect(open('team-alpha')).toBe('/room/team-alpha')
    expect(open('Team-Alpha')).toBe('/room/team-alpha')
  })

  test("a v1 room's number of another length opens its room", () => {
    expect(open('12345')).toBe('/room/12345')
    expect(open('https://free-planning-poker.com/room/1234567')).toBe('/room/1234567')
  })

  test('anything else opens nothing', () => {
    for (const input of [
      '',
      'ab',
      'new',
      'team alpha',
      '---',
      'https://example.com/about',
      '/room/new',
    ])
      expect(open(input)).toBeUndefined()
  })
})

describe('Back to', () => {
  // A value written by the room client's own createLocalStore (packages/room-client/test/landing-recent.test.ts).
  const stored = readFileSync(join(import.meta.dirname, 'recent.fixture.json'), 'utf8')
  const NOW = 1_800_000_000_000

  test('shows the top three in the order of the room list, a password percent-encoded in the fragment', () => {
    expect(recentRooms(stored, NOW)).toEqual([
      { href: '/room/771204', name: '771204' },
      { href: '/room/482913', name: 'Team Alpha' },
      { href: `/room/design-crit#${encodeURIComponent('p&ss w#rd/ü')}`, name: 'Design crit' },
    ])
  })

  test('an unknown schema version, a broken value or no value shows no room', () => {
    const value = JSON.parse(stored) as { v: number }
    expect(recentRooms(JSON.stringify({ ...value, v: 2 }), NOW)).toEqual([])
    expect(recentRooms('{"v":1', NOW)).toEqual([])
    expect(recentRooms(null, NOW)).toEqual([])
  })

  test('an unpinned room nobody visited for six months is gone, as in the room list', () => {
    const later = NOW + 182 * 86_400_000
    expect(recentRooms(stored, later).map((room) => room.name)).toEqual(['771204'])
  })
})
