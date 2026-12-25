import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import type { RoomSnapshot } from '@fpp/room-core/server'
import { Effect, Tracer } from 'effect'
import { sql } from 'drizzle-orm'
import {
  bookName,
  claimAddress,
  findClaimable,
  resolveAddress,
  touchAddress,
} from '../../src/db/addresses.ts'
import { Db, migrateOnStart } from '../../src/db/client.ts'
import { SNAPSHOT_TTL_MS } from '../../src/core/holds.ts'
import { claimRoom, createRoom, sweepSnapshots, writeSnapshot } from '../../src/db/rooms.ts'
import { insertRound, roundCounters } from '../../src/db/rounds.ts'
import { loadOpenTopics, type QueueTopic, recordDecision, writeQueue } from '../../src/db/topics.ts'
import { transact } from '../../src/db/run.ts'
import { hashVisitor, utcDay } from '../../src/core/visitor.ts'
import { deleteEstimatingDaysBefore, recordEstimatingDay } from '../../src/db/visitors.ts'
import { listTopics, loadRoom, upsertDailyStat, upsertTopics } from './fixtures.ts'
import { rowsOf } from '../../src/db/sql.ts'
import { postgresStore } from '../../src/db/store.ts'
import { type TestDb, startDb } from '../db.ts'

const MIGRATIONS = new URL('../../drizzle', import.meta.url).pathname
const SRC_DB = new URL('../../src/db', import.meta.url).pathname
const T0 = new Date('2026-06-01T10:00:00Z')
const plus = (when: Date, ms: number) => new Date(when.getTime() + ms)
const DAY = 24 * 60 * 60 * 1000

let db: TestDb

beforeAll(async () => {
  db = await startDb()
}, 60_000)

afterAll(async () => {
  await db?.stop()
})

const query = async <Row>(statement: ReturnType<typeof sql>) =>
  db.run(
    Effect.gen(function* () {
      const client = yield* Db
      return rowsOf<Row>(yield* client.execute(statement))
    }),
  )

describe('migrations', () => {
  test('create the schema fpp with its journal, room_snapshot unlogged and every other table logged', async () => {
    const tables = await query<{ relname: string; relpersistence: string }>(sql`
      SELECT c.relname, c.relpersistence FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'fpp' AND c.relkind = 'r' ORDER BY c.relname`)
    expect(tables).toEqual([
      { relname: '__drizzle_migrations', relpersistence: 'p' },
      { relname: 'room', relpersistence: 'p' },
      { relname: 'room_slug', relpersistence: 'p' },
      { relname: 'room_snapshot', relpersistence: 'u' },
      { relname: 'round', relpersistence: 'p' },
      { relname: 'round_vote', relpersistence: 'p' },
      { relname: 'stat_daily', relpersistence: 'p' },
      { relname: 'topic', relpersistence: 'p' },
      { relname: 'visitor_day', relpersistence: 'p' },
    ])
  })

  test('run again change nothing', async () => {
    await Effect.runPromise(migrateOnStart({ url: db.url, migrationsFolder: MIGRATIONS }))
    const [row] = await query<{ n: string }>(
      sql`SELECT count(*) AS n FROM fpp.__drizzle_migrations`,
    )
    const folders = (await readdir(MIGRATIONS, { withFileTypes: true })).filter((entry) =>
      entry.isDirectory(),
    )
    expect(Number(row?.n)).toBe(folders.length)
  })

  test('no table holds a display name, an IP address or a user agent', async () => {
    const columns = await query<{ table_name: string; column_name: string }>(sql`
      SELECT table_name, column_name FROM information_schema.columns
      WHERE table_schema = 'fpp' AND (column_name ~ '(^|_)(ip|agent|nickname|username|display_name)($|_)')`)
    expect(columns).toEqual([])
  })

  test('no statement of the store deletes a room, a round or a vote, and a topic only while open and unplayed', async () => {
    const files = (await readdir(SRC_DB)).filter((f) => f.endsWith('.ts') && !f.includes('.test.'))
    for (const file of files) {
      const code = await readFile(`${SRC_DB}/${file}`, 'utf8')
      expect(code).not.toMatch(/DELETE\s+FROM\s+fpp\.(room|round|round_vote)\b/i)
      expect(code).not.toMatch(/\.delete\(\s*(room|round|roundVote|topic)\b/)
      // A room removes an open topic no round names, a queued one or an untitled one nobody revealed: the one topic
      // deletion (writeQueue). A closed topic it let go of keeps its row.
      for (const [statement] of code.matchAll(/DELETE\s+FROM\s+fpp\.topic\b[^`]*/gi)) {
        expect(statement).toContain("state IN ('queued', 'active')")
        expect(statement).toContain('NOT EXISTS (SELECT 1 FROM fpp.round')
      }
    }
  })
})

/** What the hourly sweep, or an unclean restart of Postgres, does to a room a process still holds. */
const dropSnapshot = (roomId: number) =>
  query(sql`DELETE FROM fpp.room_snapshot WHERE room_id = ${roomId}`)

describe('room ownership', () => {
  test('two claims get different epochs and the stale one writes nothing', async () => {
    const roomId = await db.run(createRoom())
    const first = await db.run(claimRoom({ roomId, owner: 'proc-a', now: T0 }))
    expect(first).toEqual({ epoch: 1, seq: 0, state: null })
    expect(
      await db.run(
        writeSnapshot({
          roomId,
          epoch: 1,
          owner: 'proc-a',
          state: { v: 1 },
          seq: 5,
          now: T0,
        }),
      ),
    ).toBe('owned')

    const second = await db.run(claimRoom({ roomId, owner: 'proc-b', now: plus(T0, 1000) }))
    expect(second.epoch).toBe(2)
    expect(second.state).toEqual({ v: 1 })
    expect(second.seq).toBe(5)

    const stale = await db.run(
      writeSnapshot({
        roomId,
        epoch: first.epoch,
        owner: 'proc-a',
        state: { v: 'stale' },
        seq: 9,
        now: plus(T0, 2000),
      }),
    )
    expect(stale).toBe('lost')
    const [row] = await query<{ state: unknown; seq: string; owner: string }>(
      sql`SELECT state::text AS state, seq::text AS seq, owner FROM fpp.room_snapshot WHERE room_id = ${roomId}`,
    )
    expect(row).toEqual({ state: '{"v": 1}', seq: '5', owner: 'proc-b' })
  })

  test('concurrent claims of one room each get their own epoch', async () => {
    const roomId = await db.run(createRoom())
    const claims = await Promise.all(
      Array.from({ length: 20 }, (_, i) => db.run(claimRoom({ roomId, owner: `p${i}`, now: T0 }))),
    )
    expect(claims.map((c) => c.epoch).toSorted((a, b) => a - b)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1),
    )
  })

  test('release clears the owner for the owner only and keeps the snapshot', async () => {
    const roomId = await db.run(createRoom())
    const a = await db.run(claimRoom({ roomId, owner: 'a', now: T0 }))
    await db.run(
      writeSnapshot({
        roomId,
        epoch: a.epoch,
        owner: 'a',
        state: { k: 1 },
        seq: 1,
        now: T0,
      }),
    )
    const release = { roomId, epoch: a.epoch, state: { k: 1 }, seq: 1, now: T0, release: true }
    expect(await db.run(writeSnapshot({ ...release, owner: 'b' }))).toBe('lost')
    expect(await db.run(writeSnapshot({ ...release, owner: 'a' }))).toBe('owned')
    expect(
      await db.run(
        writeSnapshot({ roomId, epoch: a.epoch, owner: 'a', state: {}, seq: 2, now: T0 }),
      ),
    ).toBe('lost')
    const next = await db.run(claimRoom({ roomId, owner: 'b', now: plus(T0, 1) }))
    expect(next).toEqual({ epoch: 2, seq: 1, state: { k: 1 } })
  })

  test('a held room whose row is gone writes it back, and a reload restores the state', async () => {
    const roomId = await db.run(createRoom())
    await db.run(claimRoom({ roomId, owner: 'a', now: T0 }))
    const held = await db.run(claimRoom({ roomId, owner: 'b', now: T0 }))
    await dropSnapshot(roomId)
    const write = { roomId, epoch: held.epoch, owner: 'b', now: T0 }
    expect(await db.run(writeSnapshot({ ...write, state: { k: 1 }, seq: 7 }))).toBe('owned')
    expect(await db.run(writeSnapshot({ ...write, state: { k: 2 }, seq: 8 }))).toBe('owned')
    expect(await db.run(claimRoom({ roomId, owner: 'c', now: plus(T0, 1) }))).toEqual({
      epoch: held.epoch + 1,
      seq: 8,
      state: { k: 2 },
    })
  })

  test('a release whose row is gone leaves the snapshot with no owner', async () => {
    const roomId = await db.run(createRoom())
    const { epoch } = await db.run(claimRoom({ roomId, owner: 'a', now: T0 }))
    await dropSnapshot(roomId)
    const write = { roomId, epoch, owner: 'a', state: { k: 1 }, seq: 7, now: T0 }
    expect(await db.run(writeSnapshot({ ...write, release: true }))).toBe('owned')
    expect(await db.run(writeSnapshot({ ...write, seq: 8 }))).toBe('lost')
    expect(await db.run(claimRoom({ roomId, owner: 'b', now: plus(T0, 1) }))).toEqual({
      epoch: epoch + 1,
      seq: 7,
      state: { k: 1 },
    })
  })

  test('a row gone and claimed by another process, or claimed again at a newer epoch, answers lost', async () => {
    const roomId = await db.run(createRoom())
    const old = await db.run(claimRoom({ roomId, owner: 'a', now: T0 }))
    await dropSnapshot(roomId)
    const taken = await db.run(claimRoom({ roomId, owner: 'b', now: T0 }))
    // The sweep reset the epoch, so the owner alone tells the two apart.
    expect(taken.epoch).toBe(old.epoch)
    const stale = { roomId, state: { v: 'stale' }, seq: 9, now: T0 }
    expect(await db.run(writeSnapshot({ ...stale, epoch: old.epoch, owner: 'a' }))).toBe('lost')

    await db.run(claimRoom({ roomId, owner: 'b', now: T0 }))
    expect(await db.run(writeSnapshot({ ...stale, epoch: taken.epoch, owner: 'b' }))).toBe('lost')
    expect(await db.run(claimRoom({ roomId, owner: 'c', now: T0 }))).toEqual({
      epoch: taken.epoch + 2,
      seq: 0,
      state: null,
    })
  })

  test('a room that no longer exists answers lost', async () => {
    const write = { roomId: 2_000_000_000, epoch: 1, owner: 'a', state: {}, seq: 1, now: T0 }
    expect(await db.run(writeSnapshot(write))).toBe('lost')
  })

  test('an expired snapshot is not restored, but the epoch keeps counting', async () => {
    const roomId = await db.run(createRoom())
    const a = await db.run(claimRoom({ roomId, owner: 'a', now: T0 }))
    await db.run(
      writeSnapshot({
        roomId,
        epoch: a.epoch,
        owner: 'a',
        state: { k: 1 },
        seq: 4,
        now: T0,
      }),
    )
    const later = plus(T0, SNAPSHOT_TTL_MS + 1000)
    expect(await db.run(claimRoom({ roomId, owner: 'b', now: later }))).toEqual({
      epoch: 2,
      seq: 0,
      state: null,
    })
  })

  test('the sweep deletes expired snapshots only', async () => {
    const [expired, live] = [await db.run(createRoom()), await db.run(createRoom())]
    await db.run(claimRoom({ roomId: expired, owner: 'a', now: T0 }))
    await db.run(claimRoom({ roomId: live, owner: 'a', now: plus(T0, SNAPSHOT_TTL_MS) }))
    const before = await query<{ n: string }>(sql`SELECT count(*) AS n FROM fpp.room_snapshot`)
    const removed = await db.run(sweepSnapshots({ now: plus(T0, SNAPSHOT_TTL_MS + 1000) }))
    expect(removed).toBeGreaterThanOrEqual(1)
    const left = await query<{ room_id: string }>(
      sql`SELECT room_id FROM fpp.room_snapshot WHERE room_id IN (${expired}, ${live})`,
    )
    expect(left.map((r) => Number(r.room_id))).toEqual([live])
    const [rooms] = await query<{ n: string }>(
      sql`SELECT count(*) AS n FROM fpp.room WHERE id IN (${expired}, ${live})`,
    )
    expect(Number(rooms?.n)).toBe(2)
    expect(Number(before[0]?.n)).toBeGreaterThanOrEqual(2)
  })
})

const roundOf = (roomId: number, topicId: string, no: number, attempt = 1) => ({
  id: Bun.randomUUIDv7(),
  roomId,
  topicId,
  no,
  attempt,
  deck: { id: 'fibonacci' },
  startedAt: T0,
  revealedAt: plus(T0, 60_000),
  players: 3,
  spectators: 1,
  distribution: [{ label: '5', value: 5, count: 3 }],
  consensus: true,
  autoReveal: false,
})

const paste = (site: string | null) => ({
  id: Bun.randomUUIDv7(),
  position: 1,
  title: 'x',
  externalKey: 'SHOP-1',
  externalSite: site,
})

describe('what a snapshot write sends', () => {
  /** A store whose every span is recorded: `effect/sql` opens one per statement, BEGIN and COMMIT included. */
  async function recordedStore(slug: string) {
    const roomId = await db.run(createRoom())
    await db.run(claimAddress({ roomId, slug, kind: 'number', now: T0 }))
    const spans: Tracer.NativeSpan[] = []
    const tracer = Tracer.make({
      span: (options) => {
        const span = new Tracer.NativeSpan(options)
        spans.push(span)
        return span
      },
    })
    const store = postgresStore({
      run: (effect) => db.run(Effect.provideService(effect, Tracer.Tracer, tracer)),
      owner: 'proc-a',
      now: () => T0,
    })
    const key = String(roomId)
    await store.claim(key)
    spans.length = 0
    const sent = () =>
      spans.flatMap((span) => {
        const text = span.attributes.get('db.query.text')
        if (typeof text === 'string') return [text.trim().split(/\s/)[0]]
        return /^(BEGIN|COMMIT|ROLLBACK|SAVEPOINT)/.test(span.name) ? [span.name.split(' ')[0]] : []
      })
    return { store, key, sent }
  }

  const snapshot = { seq: 3 } as RoomSnapshot

  test('a plain write is one UPDATE, outside a transaction', async () => {
    const { store, key, sent } = await recordedStore('600001')
    expect(await store.write(key, snapshot)).toBe('owned')
    expect(sent()).toEqual(['UPDATE'])
  })

  test('a write whose row is gone is an UPDATE and an INSERT, outside a transaction', async () => {
    const { store, key, sent } = await recordedStore('600003')
    await dropSnapshot(Number(key))
    expect(await store.write(key, snapshot)).toBe('owned')
    expect(sent()).toEqual(['UPDATE', 'INSERT'])
  })

  test('a release writes the snapshot and clears the owner in one UPDATE', async () => {
    const { store, key, sent } = await recordedStore('600002')
    expect(await store.release(key, snapshot)).toBe('owned')
    expect(sent()).toEqual(['UPDATE'])
  })
})

describe('topics and rounds', () => {
  test('a round and its votes are inserted together or not at all', async () => {
    const roomId = await db.run(createRoom())
    const [stored] = await db.run(
      upsertTopics({
        roomId,
        topics: [{ id: Bun.randomUUIDv7(), position: 0, title: 'Checkout' }],
      }),
    )
    const topicId = stored!.id

    const bad = roundOf(roomId, topicId, 1)
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(
      db.run(
        insertRound({
          round: bad,
          votes: [
            { seat: 0, label: '5', value: 5 },
            { seat: 0, label: '8', value: 8 },
          ],
        }),
      ),
    ).rejects.toThrow()
    expect(await query(sql`SELECT 1 FROM fpp.round WHERE id = ${bad.id}`)).toEqual([])
    expect(await query(sql`SELECT 1 FROM fpp.round_vote WHERE round_id = ${bad.id}`)).toEqual([])

    const good = roundOf(roomId, topicId, 1)
    await db.run(
      insertRound({
        round: good,
        votes: [
          { seat: 1, label: '?', value: null },
          { seat: 0, label: '5', value: 5 },
        ],
      }),
    )
    const topics = await db.run(listTopics({ roomId }))
    expect(topics).toHaveLength(1)
    expect(topics[0]?.rounds).toHaveLength(1)
    expect(topics[0]?.rounds[0]?.votes.map((v) => [v.seat, v.label, v.value])).toEqual([
      [0, '5', 5],
      [1, '?', null],
    ])
  })

  test('importing one tracker reference twice leaves one topic', async () => {
    const roomId = await db.run(createRoom())
    const ref = {
      source: 'jira',
      externalId: '10042',
      externalKey: 'SHOP-123',
      externalSite: 'site-1',
    }
    const [first] = await db.run(
      upsertTopics({
        roomId,
        topics: [{ id: Bun.randomUUIDv7(), position: 0, title: 'Checkout redesign', ...ref }],
      }),
    )
    // The issue moved: a new key, the same stable id.
    const [second] = await db.run(
      upsertTopics({
        roomId,
        topics: [
          {
            id: Bun.randomUUIDv7(),
            position: 7,
            title: 'Checkout redesign',
            ...ref,
            externalKey: 'PAY-9',
          },
        ],
      }),
    )
    expect(second?.id).toBe(first?.id)
    const topics = await db.run(listTopics({ roomId }))
    expect(topics).toHaveLength(1)
    expect(topics[0]).toMatchObject({ position: 0, externalKey: 'PAY-9', externalId: '10042' })

    // A pasted line has a key and no id; the same key in another site is another topic.
    await db.run(upsertTopics({ roomId, topics: [paste(null), paste(null), paste('other')] }))
    expect(await db.run(listTopics({ roomId }))).toHaveLength(3)
  })

  test('a topic without a tracker reference is never merged, and its id updates it', async () => {
    const roomId = await db.run(createRoom())
    const id = Bun.randomUUIDv7()
    await db.run(
      upsertTopics({
        roomId,
        topics: [
          { id, position: 0, title: 'a' },
          { id: Bun.randomUUIDv7(), position: 1, title: 'a' },
        ],
      }),
    )
    await db.run(upsertTopics({ roomId, topics: [{ id, position: 5, state: 'active' }] }))
    const topics = await db.run(listTopics({ roomId }))
    expect(topics.map((t) => [t.title, t.position, t.state])).toEqual([
      ['a', 1, 'queued'],
      ['a', 5, 'active'],
    ])
  })

  test('a decision and the open topics', async () => {
    const roomId = await db.run(createRoom())
    const [a, b, c] = [Bun.randomUUIDv7(), Bun.randomUUIDv7(), Bun.randomUUIDv7()]
    await db.run(
      upsertTopics({
        roomId,
        topics: [
          { id: a, position: 0, title: 'done one', state: 'done' },
          { id: b, position: 2, title: 'second' },
          { id: c, position: 1, title: 'first', state: 'active' },
        ],
      }),
    )
    const decidedAt = plus(T0, 5000)
    expect(
      await db.run(
        recordDecision({
          roomId,
          topicId: c,
          finalLabel: '8',
          finalValue: 8,
          decidedBy: 'agreed',
          decidedAt,
        }),
      ),
    ).toBe(true)
    expect(
      await db.run(
        recordDecision({
          roomId: roomId + 1,
          topicId: c,
          finalLabel: '1',
          finalValue: 1,
          decidedBy: 'agreed',
          decidedAt,
        }),
      ),
    ).toBe(false)
    const open = await db.run(loadOpenTopics({ roomId }))
    expect(open.map((t) => t.title)).toEqual(['first', 'second'])
    expect(open[0]).toMatchObject({
      finalLabel: '8',
      finalValue: 8,
      decidedBy: 'agreed',
      decidedAt,
    })
    const cold = await db.run(loadRoom(roomId))
    expect(cold?.openTopics).toHaveLength(2)
  })
})

describe('addresses', () => {
  test('fifty concurrent claims of one free address yield exactly one owner', async () => {
    const rooms = await Promise.all(Array.from({ length: 50 }, () => db.run(createRoom())))
    const results = await Promise.all(
      rooms.map((roomId) =>
        db.run(claimAddress({ roomId, slug: '482913', kind: 'number', now: T0 })),
      ),
    )
    expect(results.filter((slug) => slug !== null)).toEqual(['482913'])
    const [row] = await query<{ n: string }>(
      sql`SELECT count(*) AS n FROM fpp.room_slug WHERE slug = '482913'`,
    )
    expect(Number(row?.n)).toBe(1)
  })

  test('a held address is refused, a released one changes hands and the previous room keeps its rounds', async () => {
    const [a, b] = [await db.run(createRoom()), await db.run(createRoom())]
    const slug = '100001'
    expect(await db.run(claimAddress({ roomId: a, slug, kind: 'number', now: T0 }))).toBe(slug)

    // Held: three months from T0.
    expect(
      await db.run(claimAddress({ roomId: b, slug, kind: 'number', now: plus(T0, 89 * DAY) })),
    ).toBeNull()
    expect((await db.run(resolveAddress({ slug, now: plus(T0, 89 * DAY) })))?.roomId).toBe(a)

    const [stored] = await db.run(
      upsertTopics({
        roomId: a,
        topics: [{ id: Bun.randomUUIDv7(), position: 0 }],
      }),
    )
    await db.run(
      insertRound({
        round: {
          id: Bun.randomUUIDv7(),
          roomId: a,
          topicId: stored!.id,
          no: 1,
          attempt: 1,
          deck: {},
          startedAt: T0,
          revealedAt: T0,
          players: 2,
          spectators: 0,
          distribution: [],
          consensus: false,
          autoReveal: false,
        },
        votes: [{ seat: 0, label: '3', value: 3 }],
      }),
    )

    // Released but not taken: it still leads to room a, flagged as released.
    const late = plus(T0, 100 * DAY)
    expect(await db.run(resolveAddress({ slug, now: late }))).toMatchObject({
      roomId: a,
      released: true,
    })

    expect(await db.run(claimAddress({ roomId: b, slug, kind: 'number', now: late }))).toBe(slug)
    expect(await db.run(resolveAddress({ slug, now: late }))).toMatchObject({
      roomId: b,
      released: false,
      primarySlug: slug,
    })
    const kept = await db.run(listTopics({ roomId: a }))
    expect(kept).toHaveLength(1)
    expect(kept[0]?.rounds).toHaveLength(1)
    expect(kept[0]?.rounds[0]?.votes).toHaveLength(1)
  })

  test('the claimable candidate is a never used one first, then the one released longest ago', async () => {
    const [a, b] = [await db.run(createRoom()), await db.run(createRoom())]
    await db.run(claimAddress({ roomId: a, slug: '200001', kind: 'number', now: T0 }))
    await db.run(
      claimAddress({ roomId: b, slug: '200002', kind: 'number', now: plus(T0, 10 * DAY) }),
    )
    await db
      .run(
        claimAddress({
          roomId: b,
          slug: '200003',
          kind: 'number',
          now: plus(T0, 20 * DAY),
        }),
      )
      .catch(() => null)
    const now = plus(T0, 200 * DAY)
    const candidates = ['200002', '200001', '200009']
    expect(await db.run(findClaimable({ candidates, now }))).toBe('200009')
    expect(await db.run(findClaimable({ candidates: ['200002', '200001'], now }))).toBe('200001')
    // 200001 is still held at day 50.
    expect(
      await db.run(findClaimable({ candidates: ['200001'], now: plus(T0, 50 * DAY) })),
    ).toBeNull()
    expect(await db.run(findClaimable({ candidates: [], now }))).toBeNull()
  })

  test('booking a name moves the primary address, the replaced one stays valid for 30 days', async () => {
    const [a, b] = [await db.run(createRoom()), await db.run(createRoom())]
    await db.run(claimAddress({ roomId: a, slug: '300001', kind: 'number', now: T0 }))
    const bookedAt = plus(T0, 10 * DAY)
    expect(await db.run(bookName({ roomId: a, name: 'team-alpha', now: bookedAt }))).toBe(
      'team-alpha',
    )
    expect(
      await db.run(resolveAddress({ slug: '300001', now: plus(bookedAt, 29 * DAY) })),
    ).toMatchObject({
      roomId: a,
      primarySlug: 'team-alpha',
      released: false,
    })
    expect(
      await db.run(resolveAddress({ slug: '300001', now: plus(bookedAt, 31 * DAY) })),
    ).toMatchObject({
      roomId: a,
      released: true,
    })

    // Held by a: b cannot book it; a booking its own name again is fine.
    expect(
      await db.run(bookName({ roomId: b, name: 'team-alpha', now: plus(bookedAt, DAY) })),
    ).toBeNull()
    expect(
      await db.run(bookName({ roomId: a, name: 'team-alpha', now: plus(bookedAt, DAY) })),
    ).toBe('team-alpha')

    // A change of name: the previous name stays valid for 30 days.
    const changedAt = plus(bookedAt, 40 * DAY)
    expect(await db.run(bookName({ roomId: a, name: 'team-beta', now: changedAt }))).toBe(
      'team-beta',
    )
    expect(
      await db.run(resolveAddress({ slug: 'team-alpha', now: plus(changedAt, 29 * DAY) })),
    ).toMatchObject({
      roomId: a,
      primarySlug: 'team-beta',
      released: false,
    })
    const primaries = await query<{ n: string }>(
      sql`SELECT count(*) AS n FROM fpp.room_slug WHERE room_id = ${a} AND is_primary`,
    )
    expect(Number(primaries[0]?.n)).toBe(1)

    // After the grace, b can book the old name.
    expect(
      await db.run(bookName({ roomId: b, name: 'team-alpha', now: plus(changedAt, 31 * DAY) })),
    ).toBe('team-alpha')
  })

  test('one primary address per room', async () => {
    const a = await db.run(createRoom())
    await db.run(claimAddress({ roomId: a, slug: '400001', kind: 'number', now: T0 }))
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(
      db.run(claimAddress({ roomId: a, slug: '400002', kind: 'number', now: T0 })),
    ).rejects.toThrow()
  })

  test('a visit pushes the release date forward at most once a day, and only for the room that holds it', async () => {
    const [a, b] = [await db.run(createRoom()), await db.run(createRoom())]
    await db.run(claimAddress({ roomId: a, slug: '500001', kind: 'number', now: T0 }))
    expect(await db.run(touchAddress({ roomId: a, slug: '500001', now: plus(T0, 1000) }))).toBe(
      false,
    )
    expect(await db.run(touchAddress({ roomId: a, slug: '500001', now: plus(T0, 2 * DAY) }))).toBe(
      true,
    )
    expect(
      await db.run(touchAddress({ roomId: a, slug: '500001', now: plus(T0, 2 * DAY + 1000) })),
    ).toBe(false)
    expect(await db.run(touchAddress({ roomId: b, slug: '500001', now: plus(T0, 9 * DAY) }))).toBe(
      false,
    )
    const [row] = await query<{ release_at: Date }>(
      sql`SELECT release_at FROM fpp.room_slug WHERE slug = '500001'`,
    )
    // Three months after the second day of the visit (2026-06-03 + 3 months).
    expect(new Date(row!.release_at).toISOString()).toBe('2026-09-03T10:00:00.000Z')
  })
})

describe('estimating days and rollups', () => {
  test('two estimating days of one device on one day leave one row', async () => {
    const visitor = hashVisitor({ key: 'server-secret', deviceId: 'device-1' })
    expect(visitor).toHaveLength(16)
    expect(hashVisitor({ key: 'server-secret', deviceId: 'device-1' })).toEqual(visitor)
    expect(hashVisitor({ key: 'other-secret', deviceId: 'device-1' })).not.toEqual(visitor)
    const day = utcDay(T0)
    expect(await db.run(recordEstimatingDay({ day, visitor }))).toBe(true)
    expect(await db.run(recordEstimatingDay({ day, visitor }))).toBe(false)
    const rows = await query<{ visitor: Uint8Array }>(
      sql`SELECT visitor FROM fpp.visitor_day WHERE day = ${day}`,
    )
    expect(rows).toHaveLength(1)
    expect(Uint8Array.from(rows[0]!.visitor)).toEqual(Uint8Array.from(visitor))
  })

  test('a visitor that is not 16 bytes is refused', async () => {
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(
      db.run(recordEstimatingDay({ day: '2026-01-01', visitor: new Uint8Array(8) })),
    ).rejects.toThrow()
  })

  test('estimating days older than 13 months are deleted, newer ones are kept', async () => {
    const visitor = hashVisitor({ key: 'k', deviceId: 'retention' })
    const now = new Date('2026-11-22T00:00:00Z')
    await db.run(recordEstimatingDay({ day: '2025-10-21', visitor }))
    await db.run(recordEstimatingDay({ day: '2025-10-22', visitor }))
    await db.run(recordEstimatingDay({ day: '2026-11-21', visitor }))
    await db.run(deleteEstimatingDaysBefore({ now }))
    const days = await query<{ day: string }>(
      sql`SELECT day::text AS day FROM fpp.visitor_day WHERE visitor = ${visitor} ORDER BY day`,
    )
    expect(days.map((d) => d.day)).toEqual(['2025-10-22', '2026-11-21'])
  })

  test('a daily statistic is replaced by a rerun', async () => {
    await db.run(upsertDailyStat({ day: '2026-01-01', metric: 'rounds', value: 3 }))
    await db.run(upsertDailyStat({ day: '2026-01-01', metric: 'rounds', value: 5 }))
    await db.run(
      upsertDailyStat({
        day: '2026-01-01',
        metric: 'rounds',
        dimension: 'fibonacci',
        value: 2,
      }),
    )
    const rows = await query<{ dimension: string; value: number }>(
      sql`SELECT dimension, value FROM fpp.stat_daily WHERE metric = 'rounds' ORDER BY dimension`,
    )
    expect(rows).toEqual([
      { dimension: '', value: 5 },
      { dimension: 'fibonacci', value: 2 },
    ])
  })
})

const queued = (id: string, position: number, extra: Partial<QueueTopic> = {}): QueueTopic => ({
  id,
  position,
  title: `Topic ${position}`,
  url: null,
  source: null,
  externalId: null,
  externalKey: null,
  externalSite: null,
  state: 'queued',
  ...extra,
})

describe('the live queue written through', () => {
  test('topics are written by id, a removed queued one is deleted, a played one is kept', async () => {
    const roomId = await db.run(createRoom())
    const [a, b, c] = [Bun.randomUUIDv7(), Bun.randomUUIDv7(), Bun.randomUUIDv7()]
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [queued(a, 0, { state: 'active' }), queued(b, 1), queued(c, 2)],
          removed: [],
        }),
      ),
    )
    await db.run(insertRound({ round: roundOf(roomId, a, 1), votes: [] }))
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [queued(c, 1, { title: 'Renamed' })],
          removed: [a, b],
          queue: [c],
        }),
      ),
    )
    const rows = await query<{ id: string; position: number; title: string }>(
      sql`SELECT id, position, title FROM fpp.topic WHERE room_id = ${roomId} ORDER BY position`,
    )
    expect(rows).toEqual([
      { id: a, position: 0, title: 'Topic 0' },
      { id: c, position: 1, title: 'Renamed' },
    ])
  })

  test('a second topic with a tracker reference the room holds is stored without it', async () => {
    const roomId = await db.run(createRoom())
    const ref = { source: 'jira', externalKey: 'SHOP-1', externalSite: 'acme' }
    const [first, second] = [Bun.randomUUIDv7(), Bun.randomUUIDv7()]
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [queued(first, 0, ref), queued(second, 1, ref)],
          removed: [],
        }),
      ),
    )
    const rows = await query<{ id: string; external_key: string | null }>(
      sql`SELECT id, external_key FROM fpp.topic WHERE room_id = ${roomId} ORDER BY position`,
    )
    expect(rows).toEqual([
      { id: first, external_key: 'SHOP-1' },
      { id: second, external_key: null },
    ])
  })

  test("the round counters name the highest number and each topic's latest round; a repeated round is stored once", async () => {
    const roomId = await db.run(createRoom())
    const topicId = Bun.randomUUIDv7()
    await db.run(
      transact(
        writeQueue({
          roomId,
          topics: [queued(topicId, 0, { state: 'active' })],
          removed: [],
        }),
      ),
    )
    const first = { ...roundOf(roomId, topicId, 1), attempt: 1 }
    const second = { ...roundOf(roomId, topicId, 2), attempt: 2 }
    await db.run(insertRound({ round: first, votes: [{ seat: 0, label: '5', value: 5 }] }))
    await db.run(insertRound({ round: second, votes: [] }))
    await db.run(insertRound({ round: first, votes: [{ seat: 0, label: '5', value: 5 }] }))
    const counters = await db.run(roundCounters({ roomId, topicIds: [topicId] }))
    expect(counters.no).toBe(2)
    expect(counters.latest.get(topicId)).toEqual({ id: second.id, attempt: 2 })
    expect(
      await query(sql`SELECT 1 FROM fpp.round_vote WHERE round_id = ${first.id}`),
    ).toHaveLength(1)
  })
})
