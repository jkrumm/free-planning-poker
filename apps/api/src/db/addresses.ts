import { sql } from 'drizzle-orm'
import * as DateTime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import type { AddressKind } from '../core/address.ts'
import { Db } from './client.ts'
import { HOLD_RENEWAL_STEP, NAME_HOLD, NUMBER_HOLD, REPLACED_ADDRESS_GRACE } from '../core/holds.ts'
import { at, interval, rowsOf } from './sql.ts'

const holdOf = (kind: AddressKind) => interval(kind === 'number' ? NUMBER_HOLD : NAME_HOLD)

/**
 * Which of the drawn candidates can be taken right now: one never used first, else the one released longest ago.
 * One query, one round trip (Room model, "A room is reached by a number").
 */
export const findClaimable = (args: {
  readonly candidates: readonly string[]
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    if (args.candidates.length === 0) return null
    const list = sql.join(
      args.candidates.map((slug) => sql`${slug}`),
      sql`, `,
    )
    const rows = rowsOf<{ slug: string }>(
      yield* db.execute(sql`
      SELECT c.slug
      FROM unnest(ARRAY[${list}]::text[]) AS c(slug)
      LEFT JOIN fpp.room_slug s ON s.slug = c.slug
      WHERE s.slug IS NULL OR s.release_at < ${at(args.now)}
      ORDER BY s.release_at NULLS FIRST, c.slug
      LIMIT 1`),
    )
    return rows[0]?.slug ?? null
  }).pipe(Effect.orDie)

/**
 * Takes an address as the room's primary one, for a room that has none yet. A free address is inserted, a released
 * one changes hands (the room that held it keeps its rows), a held one returns null. One statement, so two rooms
 * never get the same address. A room that already holds the address may claim it again, which renews the hold.
 * To change a room that has a primary address, use `bookName`.
 */
export const claimAddress = (args: {
  readonly roomId: number
  readonly slug: string
  readonly kind: AddressKind
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = rowsOf<{ slug: string }>(
      yield* db.execute(sql`
      INSERT INTO fpp.room_slug (slug, room_id, kind, is_primary, release_at)
      VALUES (${args.slug}, ${args.roomId}, ${args.kind}, true, ${at(args.now)} + ${holdOf(args.kind)})
      ON CONFLICT (slug) DO UPDATE
        SET room_id = EXCLUDED.room_id, kind = EXCLUDED.kind,
            is_primary = true, release_at = EXCLUDED.release_at
        WHERE fpp.room_slug.release_at < ${at(args.now)} OR fpp.room_slug.room_id = EXCLUDED.room_id
      RETURNING slug`),
    )
    return rows[0]?.slug ?? null
  }).pipe(Effect.orDie)

/**
 * Books a name for the room or changes it: the name becomes the primary address and the one it replaces stays valid
 * for 30 days. Returns null, and changes nothing, when another room holds the name.
 */
export const bookName = (args: {
  readonly roomId: number
  readonly name: string
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        // One rename of a room at a time: the demote and the promote below are two statements.
        const locked = rowsOf<{ id: unknown }>(
          yield* db.execute(sql`SELECT id FROM fpp.room WHERE id = ${args.roomId} FOR UPDATE`),
        )
        if (locked.length === 0)
          return yield* Effect.die(new Error(`room ${args.roomId} does not exist`))

        const taken = rowsOf<{ slug: string }>(
          yield* db.execute(sql`
        INSERT INTO fpp.room_slug (slug, room_id, kind, is_primary, release_at)
        VALUES (${args.name}, ${args.roomId}, 'name', false, ${at(args.now)} + ${holdOf('name')})
        ON CONFLICT (slug) DO UPDATE
          SET room_id = EXCLUDED.room_id, kind = 'name', is_primary = false,
              -- Booking a name the room already holds never shortens its hold (a v1 name is held longer).
              release_at = GREATEST(fpp.room_slug.release_at, EXCLUDED.release_at)
          WHERE fpp.room_slug.release_at < ${at(args.now)} OR fpp.room_slug.room_id = EXCLUDED.room_id
        RETURNING slug`),
        )
        if (taken.length === 0) return null

        yield* db.execute(sql`
      UPDATE fpp.room_slug
      SET is_primary = false,
          release_at = LEAST(release_at, ${at(args.now)} + ${interval(REPLACED_ADDRESS_GRACE)})
      WHERE room_id = ${args.roomId} AND is_primary AND slug <> ${args.name}`)
        yield* db.execute(sql`UPDATE fpp.room_slug SET is_primary = true WHERE slug = ${args.name}`)
        return args.name
      }),
    )
  }).pipe(Effect.orDie)

export type ResolvedAddress = {
  readonly roomId: number
  readonly kind: AddressKind
  /** The address the room shows; any other address of the room redirects to it. */
  readonly primarySlug: string | null
  /** Its release date has passed: it still leads to the room until another room is given it. */
  readonly released: boolean
  /** The room's stored name and lock; a live room's own come first. */
  readonly name: string
  readonly access: 'open' | 'locked'
  /** A device that remembers the room compares this, to notice an address that now leads to a stranger's table. */
  readonly roomCreatedAt: Date
}

/** Which room an address leads to, with the room's primary address and row; null for an address nobody ever held. */
export const resolveAddress = (args: { readonly slug: string; readonly now: Date }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = rowsOf<{
      room_id: string | number
      kind: AddressKind
      released: boolean
      primary_slug: string | null
      name: string
      access: ResolvedAddress['access']
      created_at: Date
    }>(
      yield* db.execute(sql`
      SELECT s.room_id, s.kind, s.release_at < ${at(args.now)} AS released,
             p.slug AS primary_slug, r.name, r.access, r.created_at
      FROM fpp.room_slug s
      JOIN fpp.room r ON r.id = s.room_id
      LEFT JOIN fpp.room_slug p ON p.room_id = s.room_id AND p.is_primary
      WHERE s.slug = ${args.slug}`),
    )
    const row = rows[0]
    if (!row) return null
    return {
      roomId: Number(row.room_id),
      kind: row.kind,
      primarySlug: row.primary_slug,
      released: row.released,
      name: row.name,
      access: row.access,
      roomCreatedAt: DateTime.toDate(DateTime.makeUnsafe(row.created_at)),
    } satisfies ResolvedAddress
  }).pipe(Effect.orDie)

/** The address a room shows, or null for a room that has none. */
export const primaryAddress = (roomId: number) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = rowsOf<{ slug: string }>(
      yield* db.execute(
        sql`SELECT slug FROM fpp.room_slug WHERE room_id = ${roomId} AND is_primary`,
      ),
    )
    return rows[0]?.slug ?? null
  }).pipe(Effect.orDie)

/**
 * A visit holds the room's primary address again: its release date moves forward, at most once a day. Returns
 * whether it wrote. The room id is part of the match, so a visit through an address another room has since taken
 * extends nothing.
 */
export const touchAddress = (args: {
  readonly roomId: number
  readonly slug: string
  readonly now: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const renewed = sql`${at(args.now)} + CASE kind WHEN 'number' THEN ${interval(NUMBER_HOLD)} ELSE ${interval(NAME_HOLD)} END`
    const rows = rowsOf<{ slug: string }>(
      yield* db.execute(sql`
      UPDATE fpp.room_slug
      SET release_at = ${renewed}
      WHERE slug = ${args.slug} AND room_id = ${args.roomId} AND is_primary
        AND release_at < ${renewed} - ${interval(HOLD_RENEWAL_STEP)}
      RETURNING slug`),
    )
    return rows.length > 0
  }).pipe(Effect.orDie)
