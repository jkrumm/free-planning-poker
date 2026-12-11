/**
 * The landing page's captured reveal, taken again from a live room: no frame before the reveal carries a card, and the
 * committed file (apps/site/src/data/reveal-capture.json) still has the shape the server sends.
 */
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { freePort } from 'basalt-server/test'
import { startServer, type Started } from './harness.ts'
import { captureReveal } from './reveal-capture.ts'

const COMMITTED = new URL('../../../site/src/data/reveal-capture.json', import.meta.url).pathname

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

/** The keys of a value, nested, without the values: what a protocol change moves. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape)
  if (typeof value !== 'object' || value === null) return typeof value
  return Object.fromEntries(Object.entries(value).map(([key, held]) => [key, shape(held)]))
}

test('a message before the reveal contains no vote value, and the committed capture still matches', async () => {
  const live = await captureReveal(room)
  expect(live.before.flatMap(cardsIn)).toEqual([])
  expect(cardsIn(live.reveal).length).toBeGreaterThanOrEqual(7)
  const committed: unknown = await Bun.file(COMMITTED).json()
  expect(shape(committed)).toEqual(shape(live))
})
