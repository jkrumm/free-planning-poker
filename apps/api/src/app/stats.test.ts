import { expect, test } from 'bun:test'
import { Effect } from 'effect'
import { Transactions } from 'basalt-server/effect'
import type { Database } from 'basalt-server/effect/db'
import { Db } from '../db/client.ts'
import type { Run } from '../db/run.ts'
import { postgresStats } from './stats.ts'

/** A statement failure that is no connection: a bug, which the read reports once and never retries. */
const sqlFailure = {
  _tag: 'SqlError',
  message: 'relation "fpp.stat_daily" does not exist',
  reason: { _tag: 'SqlSyntaxError', message: 'relation does not exist' },
}

function setup() {
  const reported: unknown[] = []
  const state = { reads: 0, down: false, now: Date.parse('2026-06-08T12:00:00Z'), open: 3 }
  // The read reaches the database only through `execute`; an empty answer is a quiet week, and these tests read
  // the answer's own fields (the tables open, the cache), not the figures.
  const database = {
    execute: () => (state.down ? Effect.die(sqlFailure) : Effect.succeed({ rows: [] })),
  } as unknown as Database
  const run: Run = (effect) => {
    state.reads += 1
    return Effect.runPromise(
      effect.pipe(
        Effect.provideService(Db, database),
        Effect.provideService(Transactions, { run: (work) => work }),
      ),
    )
  }
  const stats = postgresStats({
    run,
    now: () => new Date(state.now),
    tablesOpen: () => state.open,
    failed: (error) => reported.push(error),
  })
  return { state, stats, reported }
}

test('a second call within the age is answered from the cache; the first after it reads again', async () => {
  const { state, stats } = setup()
  const first = await stats.read()
  state.open = 9
  state.now += 59_000
  const second = await stats.read()
  expect(state.reads).toBe(1)
  expect(second).toEqual(first)
  expect(first.ok && first.stats.tablesOpen).toBe(3)
  state.now += 2_000
  const third = await stats.read()
  expect(state.reads).toBe(2)
  expect(third.ok && third.stats.tablesOpen).toBe(9)
})

test('calls that arrive together share one read', async () => {
  const { state, stats } = setup()
  await Promise.all([stats.read(), stats.read(), stats.read()])
  expect(state.reads).toBe(1)
})

// A failing read is a bug here, which is not retried, so the test waits on no clock.
test('when the read fails the last answer is served as it was; with none, 503; the failure is reported', async () => {
  const { state, stats, reported } = setup()
  state.down = true
  expect(await stats.read()).toEqual({ ok: false, error: 'unavailable' })
  state.down = false
  const good = await stats.read()
  state.down = true
  state.now += 3_600_000
  expect(await stats.read()).toEqual(good)
  expect(reported).toHaveLength(2)
})
