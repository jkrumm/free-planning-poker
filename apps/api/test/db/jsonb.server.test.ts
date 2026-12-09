import { afterAll, beforeAll, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import { Effect } from 'effect'
import { sql } from 'drizzle-orm'
import { Db } from '../../src/db/client.ts'
import { createRoom, findRoom, updateRoom } from '../../src/db/rooms.ts'
import { insertRound, listTopics } from '../../src/db/rounds.ts'
import { rowsOf } from '../../src/db/sql.ts'
import { upsertTopics } from '../../src/db/topics.ts'
import { type TestDb, startDb } from '../db.ts'

let db: TestDb

beforeAll(async () => {
  db = await startDb()
}, 60_000)

afterAll(async () => {
  await db?.stop()
})

const query = <Row>(statement: ReturnType<typeof sql>) =>
  db.run(
    Effect.gen(function* () {
      const client = yield* Db
      return rowsOf<Row>(yield* client.execute(statement))
    }),
  )

const DECK = { id: 'fibonacci' }
const DISTRIBUTION = [
  { label: '3', value: 3, count: 1 },
  { label: '5', value: 5, count: 2 },
]
const SETTINGS = { revealCountdown: 0, autoReveal: true }

/** What the old writer stored: the value's JSON text, as a JSON string. */
const asString = (value: unknown) => JSON.stringify(JSON.stringify(value))

type Types = { settings: string; deck: string; distribution: string }

const typesOf = async (roomId: number): Promise<Types> => {
  const [row] = await query<Types>(sql`
      SELECT jsonb_typeof(o.settings) AS settings, jsonb_typeof(r.deck) AS deck,
             jsonb_typeof(r.distribution) AS distribution
      FROM fpp.room o JOIN fpp.round r ON r.room_id = o.id WHERE o.id = ${roomId}`)
  if (!row) throw new Error('no row')
  return row
}

async function seedRound(roomId: number, no: number): Promise<string> {
  const [topic] = await db.run(
    upsertTopics({
      roomId,
      topics: [{ id: Bun.randomUUIDv7(), position: no, title: 'x' }],
    }),
  )
  const id = Bun.randomUUIDv7()
  const revealedAt = new Date('2026-06-01T09:00:00Z')
  await db.run(
    insertRound({
      round: {
        id,
        roomId,
        topicId: topic!.id,
        no,
        attempt: 1,
        deck: DECK,
        startedAt: new Date(revealedAt.getTime() - 60_000),
        revealedAt,
        players: 3,
        spectators: 0,
        distribution: DISTRIBUTION,
        consensus: false,
        autoReveal: false,
      },
      votes: [],
    }),
  )
  return id
}

test('a round and a room are stored as the object and array they hold, and read back equal', async () => {
  const roomId = await db.run(createRoom())
  await db.run(
    updateRoom({
      roomId,
      row: { name: 'x', settings: SETTINGS, access: 'open', accessCode: null, accessEpoch: 0 },
      now: new Date('2026-06-01T09:00:00Z'),
    }),
  )
  await seedRound(roomId, 1)
  expect(await typesOf(roomId)).toEqual({
    settings: 'object',
    deck: 'object',
    distribution: 'array',
  })
  expect((await db.run(findRoom(roomId)))?.settings).toEqual(SETTINGS)
  const [topic] = await db.run(listTopics({ roomId }))
  expect(topic?.rounds[0]?.deck).toEqual(DECK)
  expect(topic?.rounds[0]?.distribution).toEqual(DISTRIBUTION)
})

test('the migration rewrites string-typed rows and leaves the others as they are', async () => {
  const legacy = await db.run(createRoom())
  const current = await db.run(createRoom())
  await seedRound(legacy, 1)
  await seedRound(current, 1)
  await query(sql`
    UPDATE fpp.room SET settings = ${asString(SETTINGS)}::jsonb WHERE id = ${legacy}`)
  await query(sql`
    UPDATE fpp.round SET deck = ${asString(DECK)}::jsonb, distribution = ${asString(DISTRIBUTION)}::jsonb
    WHERE room_id = ${legacy}`)
  expect(await typesOf(legacy)).toEqual({
    settings: 'string',
    deck: 'string',
    distribution: 'string',
  })

  const file = await readFile(
    new URL('../../drizzle/20261122170514_jsonb_unwrap_strings/migration.sql', import.meta.url),
    'utf8',
  )
  for (const statement of file.split('--> statement-breakpoint')) await query(sql.raw(statement))

  expect(await typesOf(legacy)).toEqual({
    settings: 'object',
    deck: 'object',
    distribution: 'array',
  })
  expect(await typesOf(current)).toEqual({
    settings: 'object',
    deck: 'object',
    distribution: 'array',
  })
  expect((await db.run(findRoom(legacy)))?.settings).toEqual(SETTINGS)
  const [topic] = await db.run(listTopics({ roomId: legacy }))
  expect(topic?.rounds[0]?.deck).toEqual(DECK)
  expect(topic?.rounds[0]?.distribution).toEqual(DISTRIBUTION)
})
