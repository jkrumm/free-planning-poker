import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { startDb, type TestDb } from '../../test/db.ts'
import { upsertTopics } from '../../test/db/fixtures.ts'
import { METRIC } from '../core/stat-metrics.ts'
import { rollupTick } from '../jobs/rollup.ts'
import { readStats } from './rollups.ts'
import { createRoom } from './rooms.ts'
import { insertRound } from './rounds.ts'
import { rowsOf } from './sql.ts'

let client: TestDb

beforeAll(async () => {
  client = await startDb({ max: 4 })
}, 60_000)

afterAll(async () => {
  await client?.stop()
})

const room = (createdAt: string, origin: 'v9' | 'v1' = 'v9') =>
  client.run(createRoom({ origin, createdAt: new Date(createdAt) }))

/** One revealed round: `voters` cards in v9's distribution, or v1's summary of the same number. */
const reveal = async (roomId: number, at: string, voters: number, from: 'v9' | 'v1' = 'v9') => {
  const [topic] = await client.run(
    upsertTopics({ roomId, topics: [{ id: Bun.randomUUIDv7(), position: 1, title: '' }] }),
  )
  const revealedAt = new Date(at)
  await client.run(
    insertRound({
      round: {
        id: Bun.randomUUIDv7(),
        roomId,
        topicId: topic!.id,
        no: 1,
        attempt: 1,
        deck: { id: 'fibonacci' },
        startedAt: revealedAt,
        revealedAt,
        players: voters,
        spectators: 0,
        distribution: from === 'v1' ? [] : [{ label: '5', count: voters }],
        consensus: true,
        autoReveal: false,
        summary: from === 'v1' ? { average: 5, lowest: 5, highest: 5, count: voters } : null,
      },
      votes: [],
    }),
  )
}

const dayOne = async (metric: string) =>
  rowsOf<{ value: number }>(
    await client.db.execute(
      sql`SELECT value FROM fpp.stat_daily WHERE day = '2026-06-01' AND metric = ${metric}`,
    ),
  )[0]?.value

const tick = (iso: string) => client.run(rollupTick({ now: () => new Date(iso), record: () => {} }))

test('a room counts on the day it was created once two have voted in one of its rounds within seven days', async () => {
  const alone = await room('2026-06-01T08:00:00Z')
  const daySix = await room('2026-06-01T09:00:00Z')
  const dayEight = await room('2026-06-01T10:00:00Z')
  const imported = await room('2026-06-01T11:00:00Z', 'v1')
  await reveal(alone, '2026-06-01T08:30:00Z', 1)
  await reveal(imported, '2026-06-01T11:30:00Z', 2, 'v1')

  await tick('2026-06-01T12:00:00Z')
  expect(await dayOne(METRIC.roomsCreated)).toBe(4)
  expect(await dayOne(METRIC.roomsActivated)).toBe(1)

  await tick('2026-06-07T12:00:00Z')
  await reveal(daySix, '2026-06-07T23:30:00Z', 2)
  // Nothing ran on the day after the window's last: the first tick afterwards still counts it.
  await tick('2026-06-09T00:30:00Z')
  expect(await dayOne(METRIC.roomsActivated)).toBe(2)

  await reveal(dayEight, '2026-06-09T09:00:00Z', 2)
  await tick('2026-06-09T12:00:00Z')
  expect(await dayOne(METRIC.roomsActivated)).toBe(2)

  const { activationByDay } = await client.run(readStats({ today: '2026-06-09' }))
  expect(activationByDay[0]).toEqual({ day: '2026-06-01', created: 4, activated: 2 })
  expect(activationByDay).toHaveLength(9)
  // Eight weeks, today included: 2026-06-01 is the 56th day up to 2026-07-26 and out the day after.
  const last = await client.run(readStats({ today: '2026-07-26' }))
  expect(last.activationByDay[0]?.day).toBe('2026-06-01')
  const after = await client.run(readStats({ today: '2026-07-27' }))
  expect(after.activationByDay[0]?.day).toBe('2026-06-02')
})
