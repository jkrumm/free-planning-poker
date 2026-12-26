import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseJoin } from '@fpp/room-core/types'
import { describe, expect, test } from 'bun:test'
import { joinHref, recentRooms } from './ways.ts'

test('a join target opens its room, a fragment kept as written', () => {
  const open = (input: string) => joinHref(parseJoin(input)!)
  expect(open('https://free-planning-poker.com/room/team-alpha#p%26ss')).toBe(
    '/room/team-alpha#p%26ss',
  )
  expect(open(' 482 913 ')).toBe('/room/482913')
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
