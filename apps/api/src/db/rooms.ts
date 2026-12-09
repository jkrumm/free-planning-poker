import { eq, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Db } from './client.ts'
import { SNAPSHOT_TTL_MS } from '../core/holds.ts'
import { room } from './schema.ts'
import { at, jsonb, rowsOf } from './sql.ts'
import { loadOpenTopics } from './topics.ts'
import { after } from '../core/time.ts'

export type RoomRow = typeof room.$inferSelect
export type RoomInput = Partial<
  Pick<
    typeof room.$inferInsert,
    'name' | 'settings' | 'access' | 'accessCode' | 'origin' | 'createdAt'
  >
>

export const createRoom = (input: RoomInput = {}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [row] = yield* db.insert(room).values(input).returning({ id: room.id })
    if (!row) return yield* Effect.die(new Error('room insert returned no row'))
    return row.id
  }).pipe(Effect.orDie)

/** A room as a cold start sees it: the row and its open topics (queued or active), without a live snapshot. */
export const loadRoom = (roomId: number) =>
  Effect.gen(function* () {
    const row = yield* findRoom(roomId)
    if (!row) return null
    return { room: row, openTopics: yield* loadOpenTopics({ roomId }) }
  })

/** A room's row, or null. */
export const findRoom = (roomId: number) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [row] = yield* db.select().from(room).where(eq(room.id, roomId))
    return row ?? null
  }).pipe(Effect.orDie)

/** Sets a room's display name. */
export const setRoomName = (args: { readonly roomId: number; readonly name: string }) =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* db.update(room).set({ name: args.name }).where(eq(room.id, args.roomId))
  }).pipe(Effect.orDie)

/** What the live room writes through to its row, so a cold start begins from it. */
export type RoomUpdate = Pick<
  RoomRow,
  'name' | 'settings' | 'access' | 'accessCode' | 'accessEpoch'
>

export const updateRoom = (args: {
  readonly roomId: number
  readonly row: RoomUpdate
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* db
      .update(room)
      .set({ ...args.row, lastActiveAt: args.now })
      .where(eq(room.id, args.roomId))
  }).pipe(Effect.orDie)

export type RoomClaim = {
  readonly epoch: number
  readonly seq: number
  /** The live state to restore; null for a room with no snapshot or an expired one. */
  readonly state: unknown
}

const expiry = (now: Date) => at(after(now, SNAPSHOT_TTL_MS))

/**
 * Takes ownership of a room: the epoch goes up by one and `owner` is set, in one statement, so two claims never
 * share an epoch (invariant 12). An expired snapshot is not restored, but its epoch is kept until the sweep deletes the row: after that a claim
 * starts at epoch 1 again, and a stale writer is kept out by the owner match alone, so an owner id is unique per process.
 * A live owner whose room was idle past the sweep also gets `lost` on its next write, with nobody else owning the room.
 */
export const claimRoom = (args: {
  readonly roomId: number
  readonly owner: string
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const result = yield* db.execute(sql`
      INSERT INTO fpp.room_snapshot (room_id, state, seq, epoch, owner, updated_at, expires_at)
      VALUES (${args.roomId}, NULL, 0, 1, ${args.owner}, ${at(args.now)}, ${expiry(args.now)})
      ON CONFLICT (room_id) DO UPDATE
        SET epoch = fpp.room_snapshot.epoch + 1,
            owner = EXCLUDED.owner,
            state = CASE WHEN fpp.room_snapshot.expires_at < ${at(args.now)} THEN NULL ELSE fpp.room_snapshot.state END,
            seq = CASE WHEN fpp.room_snapshot.expires_at < ${at(args.now)} THEN 0 ELSE fpp.room_snapshot.seq END,
            updated_at = EXCLUDED.updated_at,
            expires_at = EXCLUDED.expires_at
      RETURNING epoch, seq, state`)
    const [row] = rowsOf<{ epoch: string | number; seq: string | number; state: unknown }>(result)
    if (!row) return yield* Effect.die(new Error('room claim returned no row'))
    return { epoch: Number(row.epoch), seq: Number(row.seq), state: row.state } satisfies RoomClaim
  }).pipe(Effect.orDie)

export type Ownership = 'owned' | 'lost'

/**
 * Writes the live snapshot only where this process still owns the room: the epoch and the owner match. `lost` means
 * another process has claimed it and nothing was written; the caller closes the room's sockets with 4002.
 */
export const writeSnapshot = (args: {
  readonly roomId: number
  readonly epoch: number
  readonly owner: string
  readonly state: unknown
  readonly seq: number
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const result = yield* db.execute(sql`
      UPDATE fpp.room_snapshot
      SET state = ${jsonb(args.state)}, seq = ${args.seq},
          updated_at = ${at(args.now)}, expires_at = ${expiry(args.now)}
      WHERE room_id = ${args.roomId} AND epoch = ${args.epoch} AND owner = ${args.owner}
      RETURNING room_id`)
    return rowsOf(result).length > 0 ? ('owned' as const) : ('lost' as const)
  }).pipe(Effect.orDie)

/** Gives the room up (on drain): the snapshot stays for the next claim, the owner is cleared. */
export const releaseRoom = (args: {
  readonly roomId: number
  readonly epoch: number
  readonly owner: string
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const result = yield* db.execute(sql`
      UPDATE fpp.room_snapshot SET owner = NULL
      WHERE room_id = ${args.roomId} AND epoch = ${args.epoch} AND owner = ${args.owner}
      RETURNING room_id`)
    return rowsOf(result).length > 0 ? ('owned' as const) : ('lost' as const)
  }).pipe(Effect.orDie)

/** Deletes the snapshots whose lifetime has passed, and nothing else; returns how many. */
export const sweepSnapshots = (args: { readonly now: Date }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const result = yield* db.execute(
      sql`DELETE FROM fpp.room_snapshot WHERE expires_at < ${at(args.now)} RETURNING room_id`,
    )
    return rowsOf(result).length
  }).pipe(Effect.orDie)
