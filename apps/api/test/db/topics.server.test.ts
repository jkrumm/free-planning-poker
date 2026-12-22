/**
 * A queue change joins the transaction of its caller: the history writes a room's queue inside one `transact`, and
 * `writeQueue` must not open a transaction of its own, which Postgres runs as a SAVEPOINT pair under the caller's.
 * The transaction controls are read from the spans the SQL client opens for them.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Tracer from 'effect/Tracer'
import { DEFAULT_SETTINGS, type RoomKey } from '@fpp/room-core/server'
import type { Slug, Topic, TopicId } from '@fpp/room-core/types'
import { postgresHistory } from '../../src/db/history.ts'
import { listHistory } from '../../src/db/rounds.ts'
import { createRoom } from '../../src/db/rooms.ts'
import { transact } from '../../src/db/run.ts'
import { rowsOf } from '../../src/db/sql.ts'
import { type QueueTopic, writeQueue } from '../../src/db/topics.ts'
import { Db } from '../../src/db/client.ts'
import { type TestDb, startDb } from '../db.ts'

let db: TestDb

beforeAll(async () => {
  db = await startDb()
}, 60_000)

afterAll(async () => {
  await db?.stop()
})

/** The transaction controls the SQL client opens: `BEGIN`, `SAVEPOINT`, `RELEASE SAVEPOINT`, `COMMIT`, `ROLLBACK`. */
const CONTROLS = [
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'SAVEPOINT',
  'RELEASE SAVEPOINT',
  'ROLLBACK TO SAVEPOINT',
]

/** Records every span the program opens, with the attributes set on it. */
const recording = () => {
  const spans: Tracer.Span[] = []
  const tracer = Tracer.make({
    span: (options) => {
      const attributes = new Map<string, unknown>()
      const span: Tracer.Span = {
        _tag: 'Span',
        name: options.name,
        spanId: crypto.randomUUID(),
        traceId: crypto.randomUUID(),
        parent: options.parent,
        annotations: Context.empty(),
        status: { _tag: 'Started', startTime: options.startTime },
        attributes,
        links: [],
        sampled: options.sampled,
        kind: options.kind,
        end: () => {},
        attribute: (key, value) => {
          attributes.set(key, value)
        },
        event: () => {},
        addLinks: () => {},
      }
      spans.push(span)
      return span
    },
  })
  return { tracer, spans }
}

/** The transaction controls among the operations of `spans`, in the order they opened. */
const controlsOf = (spans: readonly Tracer.Span[]) =>
  spans
    .map((span) => span.attributes.get('db.operation.name'))
    .filter((operation): operation is string => CONTROLS.includes(operation as string))

const queued = (id: string, position: number): QueueTopic => ({
  id,
  position,
  title: `Topic ${id}`,
  url: null,
  source: null,
  externalId: null,
  externalKey: null,
  externalSite: null,
  state: 'queued',
})

const storedTopics = (roomId: number) =>
  db.run(
    Effect.gen(function* () {
      const client = yield* Db
      return rowsOf<{ id: string }>(
        yield* client.execute(
          sql`SELECT id FROM fpp.topic WHERE room_id = ${roomId} ORDER BY position`,
        ),
      )
    }),
  )

describe('a queue change', () => {
  test("runs inside its caller's transaction: one BEGIN and no SAVEPOINT", async () => {
    const roomId = await db.run(createRoom())
    const first = crypto.randomUUID()
    const { tracer, spans } = recording()
    const program = transact(writeQueue({ roomId, topics: [queued(first, 0)], removed: [] }))
    await db.run(Effect.withTracer(program, tracer))
    const controls = controlsOf(spans)
    expect(controls.filter((operation) => operation.includes('SAVEPOINT'))).toEqual([])
    expect(controls.filter((operation) => operation === 'BEGIN')).toHaveLength(1)
    expect((await storedTopics(roomId)).map((row) => row.id)).toEqual([first])
  })

  test('a shifted topic moves, and a whole queue sweeps the untitled open row it lacks', async () => {
    const roomId = await db.run(createRoom())
    const [kept, unseen, closed] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()]
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [
            { ...queued(closed, 0), title: '', state: 'skipped' },
            { ...queued(unseen, 1), title: '' },
            queued(kept, 2),
          ],
          removed: [],
        }),
      ),
    )
    await db.run(
      transact(writeQueue({ roomId, topics: [], removed: [], queue: [kept, closed, unseen] })),
    )
    // Ahead of the other two only if the move was written.
    expect((await storedTopics(roomId)).map((row) => row.id)).toEqual([kept, closed, unseen])
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [queued(kept, 0)],
          removed: [],
          queue: [kept],
          whole: true,
        }),
      ),
    )
    expect((await storedTopics(roomId)).map((row) => row.id)).toEqual([kept, closed])
  })

  test('a removal of an unplayed queued topic issues no SAVEPOINT either', async () => {
    const roomId = await db.run(createRoom())
    const [kept, removed] = [crypto.randomUUID(), crypto.randomUUID()]
    await db.run(
      transact(writeQueue({ roomId, topics: [queued(kept, 0), queued(removed, 1)], removed: [] })),
    )
    const { tracer, spans } = recording()
    const program = transact(writeQueue({ roomId, topics: [], removed: [removed] }))
    await db.run(Effect.withTracer(program, tracer))
    expect(controlsOf(spans).filter((operation) => operation.includes('SAVEPOINT'))).toEqual([])
    expect((await storedTopics(roomId)).map((row) => row.id)).toEqual([kept])
  })
})

describe("the order of a room's history", () => {
  const topic = (id: string, state: Topic['state']): Topic => ({
    id: id as TopicId,
    title: id,
    url: null,
    ref: null,
    state,
    final: null,
  })

  test('a removal ahead of a topic the room let go of leaves queue order', async () => {
    const roomId = await db.run(createRoom())
    const history = postgresHistory({ run: db.run, visitorKey: 'key', now: () => new Date() })
    const write = (topics: readonly Topic[]) =>
      history.room(String(roomId) as RoomKey, {
        room: {
          slug: '1' as Slug,
          name: '',
          settings: DEFAULT_SETTINGS,
          access: 'open',
          code: null,
        },
        accessEpoch: 0,
        topics,
      })
    const queuedOne = topic(crypto.randomUUID(), 'queued')
    const evicted = topic(crypto.randomUUID(), 'done')
    const later = topic(crypto.randomUUID(), 'done')
    await write([queuedOne, evicted, later])
    await write([queuedOne, later])
    await write([later])
    const added = topic(crypto.randomUUID(), 'queued')
    await write([later, added])
    await write([added, later])
    const rows = await db.run(listHistory({ roomId }))
    expect(rows.map((row) => row.id)).toEqual([evicted.id, added.id, later.id])
  })
})
