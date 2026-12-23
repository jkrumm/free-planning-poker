/**
 * Every v1 room link opens its room after the switch: the importer's fixture dump plus the addresses v9 does not make
 * itself (a five- and a seven-digit number; its room 13 is named by four digits) and a name nobody used for two years,
 * imported and then asked for over the API.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { freePort, startTestDatabase, type TestDatabase } from 'basalt-server/test'
import { V1_NAME_HOLD } from '../../src/core/holds.ts'
import { formatReport, type ImportReport, runImport } from '../../src/jobs/import-v1/command.ts'
import { at, interval } from '../../src/db/sql.ts'
import type { DbClient } from '../db.ts'
import { prepare, query, startApi } from '../api.ts'
import { join } from '../contract/client.ts'
import { ENV } from '../support.ts'

const FIXTURE = new URL('./v1-fixture.sql', import.meta.url).pathname
const ROOMS = [
  "(14,54321,'54321','2024-01-05 10:00:00','2024-02-01 10:00:00')",
  "(15,1234567,'1234567','2024-01-05 10:00:00','2024-02-01 10:00:00')",
  "(16,445566,'old-team','2024-01-05 10:00:00','2024-11-01 10:00:00')",
]

let cluster: TestDatabase
let db: DbClient
let api: Awaited<ReturnType<typeof startApi>>
let report: ImportReport
const importedAt = new Date()

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  const dump = (await Bun.file(FIXTURE).text()).replace(
    '-- Dump completed',
    () => `INSERT INTO \`fpp_rooms\` VALUES ${ROOMS.join(',')};\n-- Dump completed`,
  )
  report = await runImport({
    dump: new Blob([dump]),
    databaseUrl: cluster.url,
    visitorKey: ENV.VISITOR_KEY,
    apply: true,
    allowOtherOrigins: false,
    replace: false,
    beta: false,
    now: importedAt,
  })
  api = await startApi(cluster.url, await freePort())
}, 60_000)

afterAll(async () => {
  await api?.stop()
  await db?.close()
  await cluster?.stop()
})

const roomAt = async (slug: string) =>
  (
    await query<{ id: number }>(
      db,
      sql`SELECT room_id::int AS id FROM fpp.room_slug WHERE slug = ${slug}`,
    )
  )[0]?.id

test('a short or long v1 number and a digits-only name open their rooms, and nobody can book them', async () => {
  for (const [slug, room] of [
    ['54321', 14],
    ['1234567', 15],
    ['1234', 13],
  ] as const) {
    expect(await roomAt(slug)).toBe(room)
    const found = await api.http(`/rooms/${slug}`)
    expect([found.status, await found.json()]).toEqual([
      200,
      expect.objectContaining({ createdAt: expect.any(String) }),
    ])
    const booked = await api.http('/rooms', {
      method: 'POST',
      body: JSON.stringify({ name: slug }),
    })
    expect([booked.status, await booked.json()]).toEqual([400, { error: 'invalid_name' }])
  }
})

const heldUntilTheFloor = async (slug = 'old-team') =>
  (
    await query<{ held: boolean }>(
      db,
      sql`SELECT release_at = ${at(importedAt)} + ${interval(V1_NAME_HOLD)} AS held
          FROM fpp.room_slug WHERE slug = ${slug}`,
    )
  )[0]?.held

test('a name unused for two years is held after the import and cannot be booked', async () => {
  expect(await heldUntilTheFloor()).toBe(true)
  expect(await (await api.http('/rooms/old-team')).json()).toMatchObject({ state: 'held' })
  const booked = await api.http('/rooms', {
    method: 'POST',
    body: JSON.stringify({ name: 'old-team' }),
  })
  expect([booked.status, await booked.json()]).toEqual([409, { error: 'name_held' }])
})

test('a name of digits only is held as a name is, a number keeps the number rule', async () => {
  expect(await heldUntilTheFloor('1234')).toBe(true)
  expect(await heldUntilTheFloor('54321')).toBe(false)
})

test("the team booking its own name again does not shorten the v1 name's hold", async () => {
  const { client, welcome } = await join(api.ws('old-team'), { name: 'Alice' })
  const booked = await api.http('/rooms/old-team/name', {
    method: 'PUT',
    headers: { authorization: `Bearer ${welcome.seatToken}` },
    body: JSON.stringify({ name: 'old-team' }),
  })
  expect(booked.status).toBe(200)
  client.close()
  expect(await heldUntilTheFloor()).toBe(true)
})

test('the report gives the figure of v1 addresses without a v9 room, each by its v1 id and reason', () => {
  const without = report.skips.filter((skip) => skip.table === 'fpp_rooms' && skip.part !== 'room')
  expect(without.map((skip) => skip.id)).not.toContain(13)
  expect(without.map((skip) => skip.id)).not.toContain(14)
  const printed = formatReport(report)
  expect(printed).toContain(`v1 addresses without a v9 room: ${without.length}`)
  for (const skip of without)
    expect(printed).toContain(`fpp_rooms ${skip.id} ${skip.part}: ${skip.reason}`)
})
