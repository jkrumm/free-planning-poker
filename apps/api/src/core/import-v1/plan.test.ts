import { expect, test } from 'bun:test'
import { METRIC } from '../stat-metrics.ts'
import { planImport } from './plan.ts'
import type { V1Data, V1Room, V1Vote } from './v1-reader.ts'

const at = (day: string) => new Date(`${day}T12:00:00Z`)

const room = (id: number): V1Room => ({
  id,
  number: 100_000 + id,
  name: String(100_000 + id),
  firstUsedAt: at('2026-06-01'),
  lastUsedAt: at('2026-06-09'),
})

const vote = (roomId: number, day: string, count: number): V1Vote => ({
  id: roomId,
  roomId,
  average: 5,
  highest: 5,
  lowest: 5,
  count,
  spectators: 0,
  durationSeconds: 60,
  autoFlip: false,
  votedAt: at(day),
})

test("v1's rooms activated: two voters in a round on the day of creation or one of the six after", () => {
  const data: V1Data = {
    rooms: [room(1), room(2), room(3), room(4)],
    // One voter; two on day six; two on day eight; two on the day itself.
    votes: [
      vote(1, '2026-06-01', 1),
      vote(2, '2026-06-07', 2),
      vote(3, '2026-06-09', 2),
      vote(4, '2026-06-01', 3),
    ],
    cards: new Map(),
    voters: new Map(),
    pageViews: new Map(),
    events: new Map(),
    users: new Map(),
    views: new Map(),
    read: {},
    notVotes: 0,
  }
  const { stats } = planImport(data, { retainedFrom: '2025-01-01', visitorKey: 'k'.repeat(32) })
  const activated = stats.filter((row) => row.metric === METRIC.roomsActivated && row.value > 0)
  expect(activated).toEqual([
    { day: '2026-06-01', metric: METRIC.roomsActivated, dimension: '', value: 2 },
  ])
})
