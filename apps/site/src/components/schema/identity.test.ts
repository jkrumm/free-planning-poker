import { expect, test } from 'bun:test'
import { identity } from './identity.ts'

test('the other name of the site is its lowercase domain', () => {
  expect(identity.alternateName).toBe('free-planning-poker.com')
})
