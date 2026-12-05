import { expect, test } from 'bun:test'
import { bypassPatterns } from './edge-routes.ts'

test('the room, its assets and the API stay past the Worker', () => {
  expect(bypassPatterns('next.free-planning-poker.com')).toEqual([
    'next.free-planning-poker.com/room*',
    'next.free-planning-poker.com/_room/*',
    'next.free-planning-poker.com/api/*',
  ])
})
