/**
 * The landing page's "Back to" reads `fpp:v9:recent` with a parser of its own, because the site may not import this
 * package (boundaries.toml). Its fixture, `apps/site/src/components/landing/recent.fixture.json`, must be what this
 * store writes, so a change of the stored shape fails here before the landing page reads it wrong.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'bun:test'
import { parseSlug } from '@fpp/room-core/types'
import { createLocalStore } from '../src/index.ts'
import { memoryStorage } from '@fpp/test-kit/storage'

const NOW = 1_800_000_000_000
const DAY = 86_400_000
const FIXTURE = join(
  import.meta.dirname,
  '../../../apps/site/src/components/landing/recent.fixture.json',
)

test('the landing page fixture is the value this store writes', () => {
  const storage = memoryStorage()
  const store = createLocalStore({ storage, now: () => NOW, random: () => 0.5 })
  const room = (slug: string, change: Partial<Parameters<typeof store.recent.upsert>[0]>) =>
    store.recent.upsert({
      slug: parseSlug(slug)!,
      name: null,
      createdAt: null,
      code: null,
      pinned: false,
      visitedAt: NOW,
      ...change,
    })
  room('old-retro', { name: 'Old retro', visitedAt: NOW - 5 * DAY })
  room('771204', { pinned: true, visitedAt: NOW - 9 * DAY })
  room('design-crit', { name: 'Design crit', code: 'p&ss w#rd/ü', visitedAt: NOW - 2 * DAY })
  room('482913', { name: 'Team Alpha', createdAt: NOW - 30 * DAY, visitedAt: NOW - DAY })
  expect(JSON.parse(storage.items.get('fpp:v9:recent')!)).toEqual(
    JSON.parse(readFileSync(FIXTURE, 'utf8')),
  )
})
