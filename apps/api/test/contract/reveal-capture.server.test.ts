/**
 * A reveal taken from a live room: no frame before the reveal carries a card.
 */
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { freePort } from 'basalt-server/test'
import { startServer, type Started } from './harness.ts'
import { captureReveal } from './reveal-capture.ts'

let room: Started
beforeEach(async () => {
  room = await startServer('bun', await freePort())
})
afterEach(async () => {
  await room.stop()
})

/** Every non-null `card` anywhere in a frame. */
function cardsIn(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.flatMap(cardsIn)
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, held]) =>
    key === 'card' && held !== null ? [held] : cardsIn(held),
  )
}

test('a message before the reveal contains no vote value', async () => {
  const live = await captureReveal(room)
  expect(live.before.flatMap(cardsIn)).toEqual([])
  expect(cardsIn(live.reveal).length).toBeGreaterThanOrEqual(7)
})
