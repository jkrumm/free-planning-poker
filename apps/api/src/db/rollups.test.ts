import { expect, test } from 'bun:test'
import * as Effect from 'effect/Effect'
import { Db } from './client.ts'
import { readStats } from './rollups.ts'

test('readStats sends its statements four at a time, so a cold read is not the sum of all of them', async () => {
  let sent = 0
  let open = 0
  let most = 0
  const db = {
    execute: () =>
      Effect.gen(function* () {
        sent += 1
        open += 1
        most = Math.max(most, open)
        yield* Effect.yieldNow
        open -= 1
        return { rows: [] }
      }),
  }

  await Effect.runPromise(
    readStats({ today: '2026-06-10' }).pipe(
      Effect.provideService(Db, db as unknown as typeof Db.Service),
    ),
  )

  expect({ sent, most }).toEqual({ sent: 9, most: 4 })
})
