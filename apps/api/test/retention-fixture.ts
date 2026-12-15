/**
 * Seventy days (2026-03-30, a Monday, to 2026-06-07, a Sunday) of estimating days and rounds for the retention
 * metrics, with what the rollup must write on sixteen of them, counted by hand. Ten devices and six rooms; the edges
 * are on purpose:
 * - `h` was last seen 2025-03-10, more than 13 months before it came back on 2026-04-20: the deletion job has dropped
 *   that row, so the device counts as new on its return and as returned on 2026-05-02.
 * - `z` came back after 2025-05-20 (inside the memory): returned, though its cohort month (2025-05) is more than 12
 *   months before June 2026 and so has no cohort row. `y`'s cohort month, 2025-06, is exactly 12 months before and has.
 * - `r2` has two rounds on 2026-04-06, the second at 23:59:59: one day. `r6` is a room imported from v1.
 * - a window of 30 days ends on the day: a latest day 29 days back is in, 30 back is out.
 */
import { addDays, daysFrom } from '../src/core/stat-calendar.ts'
import { hashVisitor } from '../src/core/visitor.ts'
import { createRoom } from '../src/db/rooms.ts'
import { insertRound } from '../src/db/rounds.ts'
import { deleteEstimatingDaysBefore, recordEstimatingDays } from '../src/db/visitors.ts'
import type { DbClient } from './db.ts'
import { upsertTopics } from './db/fixtures.ts'

export const RETENTION_FIRST_DAY = '2026-03-30'
export const RETENTION_DAYS = daysFrom(RETENTION_FIRST_DAY, addDays(RETENTION_FIRST_DAY, 69))

/** Estimating days per device; `h`'s 2025-03-10 is written and then deleted by the job's own retention. */
const DEVICES: Record<string, readonly string[]> = {
  a: ['2026-03-30', '2026-04-02', '2026-05-15'],
  b: ['2026-03-31'],
  c: ['2026-04-06', '2026-04-07', '2026-04-08'],
  d: ['2026-04-20', '2026-06-03'],
  e: ['2026-05-04', '2026-05-06', '2026-06-01'],
  f: ['2026-05-31', '2026-06-01'],
  g: ['2026-06-02'],
  h: ['2025-03-10', '2026-04-20', '2026-05-02'],
  y: ['2025-06-10', '2026-06-05'],
  z: ['2025-05-20', '2026-06-03'],
}

/** The time the retention job runs at: 2025-03-10 is older than 13 months by then, 2025-05-20 is not. */
const RETENTION_RUN = new Date('2026-04-20T12:00:00Z')

/** Rounds per room: the day, and the time of day where it is not 10:00. */
const ROOMS: readonly { readonly origin: 'v9' | 'v1'; readonly rounds: readonly string[] }[] = [
  { origin: 'v9', rounds: ['2026-03-30', '2026-04-02', '2026-05-20'] },
  { origin: 'v9', rounds: ['2026-04-06', '2026-04-06T23:59:59', '2026-04-07'] },
  { origin: 'v9', rounds: ['2026-05-04', '2026-06-03'] },
  { origin: 'v9', rounds: ['2026-05-31', '2026-06-01'] },
  { origin: 'v9', rounds: ['2026-06-02T00:00:00'] },
  { origin: 'v1', rounds: ['2026-04-20', '2026-05-02'] },
]

export type RetentionFigures = {
  readonly returned: number
  readonly roomsReturned: number
  readonly returning30d: number
  readonly roomsReturning30d: number
  readonly wtd: number
  readonly wtdReturning: number
  /** Devices per cohort month; a month with none has no row. */
  readonly cohorts: Record<string, number>
}

/** Counted by hand, day by day, from the devices and rooms above. */
export const RETENTION_EXPECTED: Record<string, RetentionFigures> = {
  // Monday: a. Nothing before it.
  '2026-03-30': fig([0, 0, 0, 0, 1, 0], { '2026-03': 1 }),
  // a and b; b stays alone for ever.
  '2026-03-31': fig([0, 0, 0, 0, 2, 0], { '2026-03': 2 }),
  // a's and r1's second day. A new month: only a is active in it, from the cohort of March.
  '2026-04-02': fig([1, 1, 1, 1, 2, 0], { '2026-03': 1 }),
  // c's second day, r2's second day (its two rounds of the 6th are one day); c is of April.
  '2026-04-07': fig([1, 1, 2, 2, 1, 0], { '2026-03': 1, '2026-04': 1 }),
  // Nobody this week; the levels stay (c and a are within 30 days), the month-to-date stays.
  '2026-04-13': fig([0, 0, 2, 2, 0, 0], { '2026-03': 1, '2026-04': 1 }),
  // d and h are new; h's row of 2025 is gone, so h is of April.
  '2026-04-20': fig([0, 0, 2, 2, 2, 0], { '2026-03': 1, '2026-04': 3 }),
  // h returns (its second day in the memory); r6's second day. wtd: h, who has a row before the Monday (04-27).
  '2026-05-02': fig([1, 1, 2, 2, 1, 1], { '2026-04': 1 }),
  // e's second day; r3's first of May is its only one so far.
  '2026-05-06': fig([1, 0, 3, 2, 1, 0], { '2026-04': 1, '2026-05': 1 }),
  // The window is 04-08..05-07 for devices (a's 04-02 is out, c's 04-08 still in), r2's 04-07 is out.
  '2026-05-07': fig([0, 0, 3, 1, 1, 0], { '2026-04': 1, '2026-05': 1 }),
  // c's 04-08 is 30 days back: out of the window of 04-09..05-08.
  '2026-05-08': fig([0, 0, 2, 1, 1, 0], { '2026-04': 1, '2026-05': 1 }),
  // a's third day; a is of March and active in May.
  '2026-05-15': fig([0, 0, 3, 1, 1, 1], { '2026-03': 1, '2026-04': 1, '2026-05': 1 }),
  // r1's third day brings it back into the window.
  '2026-05-20': fig([0, 0, 3, 2, 0, 0], { '2026-03': 1, '2026-04': 1, '2026-05': 1 }),
  // A Sunday: f's first day, of May, and a second device of May.
  '2026-05-31': fig([0, 0, 3, 2, 1, 0], { '2026-03': 1, '2026-04': 1, '2026-05': 2 }),
  // f's second day, r4's second; e is back. Week-to-date: e and f, both seen before the Monday.
  '2026-06-01': fig([1, 1, 3, 2, 2, 2], { '2026-05': 2 }),
  // d and z return (z after 2025-05-20), r3's second day. Its 2025-05 cohort has no row, d's is April.
  '2026-06-03': fig([2, 1, 5, 3, 5, 4], { '2026-04': 1, '2026-05': 2, '2026-06': 1 }),
  // y returns after 2025-06-10: the cohort of exactly 12 months before is written.
  '2026-06-05': fig([1, 0, 6, 3, 6, 5], { '2025-06': 1, '2026-04': 1, '2026-05': 2, '2026-06': 1 }),
  // The last day: nothing new, the same levels.
  '2026-06-07': fig([0, 0, 6, 3, 6, 5], { '2025-06': 1, '2026-04': 1, '2026-05': 2, '2026-06': 1 }),
}

/** Over all seventy days: a device or a room returns once, on its second day. */
export const RETENTION_RETURNED_TOTALS = { estimators: 8, rooms: 5 } as const

function fig(
  n: readonly [number, number, number, number, number, number],
  cohorts: Record<string, number>,
): RetentionFigures {
  const [returned, roomsReturned, returning30d, roomsReturning30d, wtd, wtdReturning] = n
  return { returned, roomsReturned, returning30d, roomsReturning30d, wtd, wtdReturning, cohorts }
}

const VISITOR_KEY = 'a-test-key-that-is-long-enough-zzzzzz'

/** Writes the devices, runs the job's 13-month deletion, and writes the rooms and their rounds. */
export async function seedRetention(client: DbClient): Promise<{ readonly deleted: number }> {
  const days = Object.entries(DEVICES).flatMap(([device, list]) =>
    list.map((day) => ({ day, visitor: hashVisitor({ key: VISITOR_KEY, deviceId: device }) })),
  )
  await client.run(recordEstimatingDays(days))
  const deleted = await client.run(deleteEstimatingDaysBefore({ now: RETENTION_RUN }))

  for (const spec of ROOMS) {
    const roomId = await client.run(
      createRoom({
        origin: spec.origin,
        createdAt: new Date(`${spec.rounds[0]!.slice(0, 10)}T08:00:00Z`),
      }),
    )
    let no = 0
    for (const at of spec.rounds) {
      no += 1
      const revealedAt = new Date(at.includes('T') ? `${at}Z` : `${at}T10:00:00Z`)
      const [topic] = await client.run(
        upsertTopics({
          roomId,
          topics: [{ id: Bun.randomUUIDv7(), position: no, title: 'x' }],
        }),
      )
      const imported = spec.origin === 'v1'
      await client.run(
        insertRound({
          round: {
            id: Bun.randomUUIDv7(),
            roomId,
            topicId: topic!.id,
            no,
            attempt: 1,
            deck: { id: 'fibonacci' },
            startedAt: new Date(revealedAt.getTime() - 60_000),
            revealedAt,
            players: 2,
            spectators: 0,
            distribution: imported ? [] : [{ label: '5', count: 2, value: 5 }],
            consensus: true,
            autoReveal: false,
            summary: imported ? { average: 5, lowest: 5, highest: 5, count: 2 } : null,
          },
          votes: imported
            ? []
            : [
                { seat: 0, label: '5', value: 5 },
                { seat: 1, label: '5', value: 5 },
              ],
        }),
      )
    }
  }
  return { deleted }
}
