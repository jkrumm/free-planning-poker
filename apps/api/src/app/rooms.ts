/**
 * What the room routes and the socket's directory do with Postgres and the live rooms (docs/v9/ARCHITECTURE.md,
 * Room model and HTTP API): numbers drawn and claimed, names booked, addresses resolved and held by seats, the lock
 * and the name changed for a seat in the room, a spectator's included. Business errors come back as values (`RoomsApi`).
 */
import type { IdSource, RoomKey, RoomRuntime } from '@fpp/room-core/server'
import {
  generateAccessCode,
  parseAccessCode,
  parseRoomName,
  parseSlug,
  type AccessCode,
  type SeatIndex,
  type Slug,
} from '@fpp/room-core/types'
import { sql } from 'drizzle-orm'
import { Data, Effect, Result, type Scope } from 'effect'
import { Db } from '../db/client.ts'
import {
  bookName,
  claimAddress,
  findClaimable,
  type ResolvedAddress,
  resolveAddress,
  touchAddress,
} from '../db/addresses.ts'
import { summaryBody, topicsBody } from './history.ts'
import { NUMBER_CANDIDATES, NUMBER_DIGITS, NUMBER_DRAWS } from '../core/holds.ts'
import { DbDefect, guarded, retryBriefly } from '../db/resilience.ts'
import { createRoom, setRoomName } from '../db/rooms.ts'
import { listHistory } from '../db/rounds.ts'
import { type DbServices, type Run, transact } from '../db/run.ts'
import type { Health } from '../http/app.ts'
import type { Failure, Limited, RoomsApi, SeatError } from '../http/rooms.ts'
import { createAddressLimit, createRateLimit } from './rate-limit.ts'
import type { RoomDirectory } from '../ws/edge.ts'

/** `count` numbers of `NUMBER_DIGITS` digits, each uniformly drawn from `bytes`. */
export function drawNumbers(bytes: IdSource['bytes'], count: number): string[] {
  const low = 10 ** (NUMBER_DIGITS - 1)
  const range = 9 * low
  const limit = Math.floor(2 ** 32 / range) * range
  const numbers: string[] = []
  while (numbers.length < count) {
    const [a = 0, b = 0, c = 0, d = 0] = bytes(4)
    const value = ((a << 24) | (b << 16) | (c << 8) | d) >>> 0
    if (value < limit) numbers.push(String(low + (value % range)))
  }
  return numbers
}

/** A failure inside a transaction that rolls it back and is an answer, not a bug. */
class Refusal extends Data.TaggedError('Refusal')<{
  readonly reason: 'name_held' | 'numbers_exhausted'
}> {}

const STATE_OF_HEALTH_PROBE = '1 second'

/** Past this many remembered addresses, the oldest whose room is not in memory are forgotten. */
export const REMEMBERED_ADDRESSES = 1024

/** Rooms made or named within 10 minutes. An office shares one address. */
const ROOMS_PER_CLIENT = 20
const ROOMS_OVERALL = 600

/** History reads of one seat within a minute: each reads every topic and round of the room. */
const READS_PER_SEAT = 30

const limited = (retryAfter: number): Limited => ({ ok: false, error: 'rate_limited', retryAfter })

export type RoomsDeps = {
  readonly run: Run
  /** Owns the address touches in flight: closing it, at drain and before the pool closes, interrupts them. */
  readonly scope: Scope.Scope
  readonly ids: IdSource
  readonly now: () => Date
  /** The live rooms; set once the server has started its runtime. */
  readonly runtime: () => RoomRuntime | undefined
  /** No number could be drawn in `NUMBER_DRAWS` draws: the pool is running out. */
  readonly exhausted: () => void
  /** A bug below a route, reported once. */
  readonly failed: (error: unknown) => void
}

export function postgresRooms(deps: RoomsDeps): {
  readonly api: RoomsApi
  readonly directory: RoomDirectory
  readonly health: () => Promise<Health>
  /** How many addresses are held in memory, of both kinds. */
  readonly remembered: () => { readonly known: number; readonly touched: number }
} {
  const { run, now } = deps
  /** One allowance for making and naming rooms: each takes an address out of the pool for months. */
  const allowance = createRateLimit({
    now: () => now().getTime(),
    perClient: ROOMS_PER_CLIENT,
    overall: ROOMS_OVERALL,
  })
  /** One count for lookups and upgrades: both say whether an address leads to a room. */
  const addresses = createAddressLimit({ now: () => now().getTime() })
  const reads = createRateLimit({
    now: () => now().getTime(),
    perClient: READS_PER_SEAT,
    overall: Number.POSITIVE_INFINITY,
    windowMs: 60_000,
  })
  /** Addresses resolved before, so a room in play is still reached while Postgres is away. */
  const known = new Map<Slug, RoomKey>()
  /** The addresses a seat held again on the UTC day `touchedDay`: one write per address and day. */
  const touched = new Set<Slug>()
  let touchedDay = ''

  /** Remembers an address as the newest one. A room in memory keeps its addresses past the bound. */
  const remember = (slug: Slug, key: RoomKey) => {
    known.delete(slug)
    known.set(slug, key)
    for (const [oldest, room] of known) {
      if (known.size <= REMEMBERED_ADDRESSES) return
      if (oldest !== slug && deps.runtime()?.inspect(room) === undefined) known.delete(oldest)
    }
  }

  /** The work as a result: an outage is waited out for a moment, then it is the answer. */
  const attempt = <A, E>(work: Effect.Effect<A, E, DbServices>) =>
    Effect.result(retryBriefly(guarded(work)))

  /** Unavailable while Postgres is away; a bug is reported and answered the same way. */
  const unavailable = <E extends string = never>(
    error: unknown,
    refused?: E,
  ): Failure<E | 'unavailable'> => {
    if (refused !== undefined && error instanceof Refusal && error.reason === refused)
      return { ok: false, error: refused }
    if (error instanceof DbDefect) deps.failed(error)
    return { ok: false, error: 'unavailable' }
  }

  /** The room an address leads to, and what Postgres said of it: nothing while it is away and the key is remembered. */
  const addressOf = (slug: Slug) =>
    Effect.gen(function* () {
      const resolved = yield* attempt(resolveAddress({ slug, now: now() }))
      if (Result.isFailure(resolved)) {
        if (resolved.failure instanceof DbDefect) deps.failed(resolved.failure)
        const remembered = known.get(slug)
        return remembered === undefined
          ? ('unavailable' as const)
          : { key: remembered, stored: undefined as ResolvedAddress | undefined }
      }
      if (resolved.success === null) {
        known.delete(slug)
        return null
      }
      const key = String(resolved.success.roomId)
      remember(slug, key)
      return { key, stored: resolved.success }
    })

  const keyOf = (slug: Slug) =>
    Effect.map(addressOf(slug), (found) =>
      found === 'unavailable' || found === null ? found : found.key,
    )

  /** The seat a token proves in the live room, whatever its role. */
  function proven(
    key: RoomKey,
    token: string | undefined,
  ): { ok: true; seat: SeatIndex } | Failure<SeatError> {
    const runtime = deps.runtime()
    const seat =
      token === undefined || runtime === undefined ? undefined : runtime.seatOf(key, token)
    return seat === undefined ? { ok: false, error: 'not_seated' } : { ok: true, seat }
  }

  const seatIn = (slug: string, token: string | undefined) =>
    Effect.gen(function* () {
      const address = parseSlug(slug)
      if (address === undefined || address !== slug)
        return { ok: false as const, error: 'unknown_room' as const }
      const key = yield* keyOf(address)
      if (key === 'unavailable') return { ok: false as const, error: 'unavailable' as const }
      if (key === null) return { ok: false as const, error: 'unknown_room' as const }
      const seat = proven(key, token)
      return seat.ok ? { ok: true as const, key, seat: seat.seat } : seat
    })

  /** A room's history for a seat of that room: any role, proven by the token the live room knows. */
  const readHistory = (slug: string, token: string | undefined) =>
    Effect.gen(function* () {
      const address = parseSlug(slug)
      if (address === undefined || address !== slug)
        return { ok: false as const, error: 'invalid_slug' as const }
      const found = yield* addressOf(address)
      if (found === 'unavailable') return { ok: false as const, error: 'unavailable' as const }
      if (found === null) return { ok: false as const, error: 'unknown_room' as const }
      const { key, stored } = found
      const runtime = deps.runtime()
      const seat = token === undefined ? undefined : runtime?.seatOf(key, token)
      if (runtime === undefined || seat === undefined)
        return { ok: false as const, error: 'not_seated' as const }
      const wait = reads.take(`${key}:${seat}`)
      if (wait !== undefined) return limited(wait)
      const read = yield* attempt(listHistory({ roomId: Number(key) }))
      if (Result.isFailure(read)) return unavailable(read.failure)
      const live = runtime.inspect(key)?.state.room
      const name = live?.name ?? stored?.name
      // The address was remembered through an outage and the room has left memory since: no name to answer with.
      if (name === undefined) return { ok: false as const, error: 'unavailable' as const }
      const shown = parseSlug(live?.slug ?? stored?.primarySlug ?? address) ?? address
      return {
        ok: true as const,
        body: topicsBody({ room: { slug: shown, name }, topics: read.success }),
      }
    })

  const create: RoomsApi['create'] = (input) => {
    const name = input.name === undefined ? undefined : parseRoomName(input.name)
    if (input.name !== undefined && name === undefined)
      return Promise.resolve({ ok: false, error: 'invalid_name' })
    const wait = allowance.take(input.client)
    if (wait !== undefined) return Promise.resolve(limited(wait))
    return run(
      Effect.gen(function* () {
        const created = yield* attempt(
          transact(
            Effect.gen(function* () {
              const at = now()
              const roomId = yield* createRoom({ createdAt: at })
              let number: string | null = null
              for (let draw = 0; draw < NUMBER_DRAWS && number === null; draw += 1) {
                const candidates = drawNumbers(deps.ids.bytes, NUMBER_CANDIDATES)
                const free = yield* findClaimable({ candidates, now: at })
                if (free !== null)
                  number = yield* claimAddress({ roomId, slug: free, kind: 'number', now: at })
              }
              if (number === null) return yield* new Refusal({ reason: 'numbers_exhausted' })
              if (name !== undefined && (yield* bookName({ roomId, name, now: at })) === null)
                return yield* new Refusal({ reason: 'name_held' })
              yield* setRoomName({ roomId, name: name ?? number })
              return { roomId, number, createdAt: at }
            }),
          ),
        )
        if (Result.isFailure(created)) {
          const refusal = created.failure
          if (refusal instanceof Refusal && refusal.reason === 'numbers_exhausted') {
            deps.exhausted()
            return { ok: false as const, error: 'unavailable' as const }
          }
          return unavailable(refusal, 'name_held')
        }
        const { roomId, number, createdAt } = created.success
        const slug = (name ?? number) as Slug
        remember(slug, String(roomId))
        return {
          ok: true as const,
          room: { slug, number, name: name ?? null, createdAt: createdAt.toISOString() },
        }
      }),
    )
  }

  const lookup: RoomsApi['lookup'] = (input) => {
    const slug = parseSlug(input.slug)
    if (slug === undefined || slug !== input.slug)
      return Promise.resolve({ ok: false, error: 'invalid_slug' })
    const wait = addresses.ask(input.client, slug)
    if (wait !== undefined) return Promise.resolve(limited(wait))
    return run(
      Effect.gen(function* () {
        const found = yield* attempt(resolveAddress({ slug, now: now() }))
        if (Result.isFailure(found)) {
          // Typed here, as in `setName`.
          const away: Failure<'unavailable'> = unavailable(found.failure)
          return away
        }
        const resolved = found.success
        if (resolved === null) return { ok: true as const, room: { state: 'free' as const } }
        const live = deps.runtime()?.inspect(String(resolved.roomId))?.state
        const access = live?.room.access ?? resolved.access
        const base = {
          state: resolved.released ? ('released' as const) : ('held' as const),
          access,
          createdAt: resolved.roomCreatedAt.toISOString(),
        }
        // The primary address may be the booked name, which a locked room keeps to itself.
        if (access === 'locked') return { ok: true as const, room: base }
        const seated = (live?.seats ?? []).filter((seat) => seat.presence !== 'gone')
        return {
          ok: true as const,
          room: {
            ...base,
            ...(resolved.primarySlug === null || resolved.primarySlug === slug
              ? {}
              : { primary: resolved.primarySlug }),
            name: live?.room.name ?? resolved.name,
            ...(live === undefined ? {} : { settings: live.room.settings }),
            seats: {
              players: seated.filter((seat) => seat.role === 'player').length,
              spectators: seated.filter((seat) => seat.role === 'spectator').length,
            },
          },
        }
      }),
    )
  }

  const setAccess: RoomsApi['setAccess'] = (input) =>
    run(
      Effect.gen(function* () {
        const seated = yield* seatIn(input.slug, input.token)
        if (!seated.ok) return seated
        let code: AccessCode | null = null
        if (input.access === 'locked') {
          const typed =
            input.code === undefined
              ? generateAccessCode(deps.ids.bytes)
              : parseAccessCode(input.code)
          if (typed === undefined) return { ok: false as const, error: 'invalid_code' as const }
          code = typed
        }
        const changed = deps.runtime()?.setAccess(seated.key, {
          access: input.access,
          code,
          by: seated.seat,
          reseat: input.signOut,
        })
        if (changed === undefined || !changed.ok)
          return { ok: false as const, error: 'not_seated' as const }
        return { ok: true as const, access: input.access, code }
      }),
    )

  const setName: RoomsApi['setName'] = (input) => {
    const name = parseRoomName(input.name)
    if (name === undefined) return Promise.resolve({ ok: false, error: 'invalid_name' })
    return run(
      Effect.gen(function* () {
        const seated = yield* seatIn(input.slug, input.token)
        if (!seated.ok) return seated
        // Counted once the seat is proven: a stranger's requests spend nobody's allowance.
        const wait = allowance.take(input.client)
        if (wait !== undefined) return limited(wait)
        const booked = yield* attempt(bookName({ roomId: Number(seated.key), name, now: now() }))
        if (Result.isFailure(booked)) {
          // Typed here: left to the return type, `unavailable` would claim the limit's refusal too.
          const away: Failure<'unavailable'> = unavailable(booked.failure)
          return away
        }
        if (booked.success === null) return { ok: false as const, error: 'name_held' as const }
        remember(name, seated.key)
        deps.runtime()?.setSlug(seated.key, name)
        return { ok: true as const, slug: name }
      }),
    )
  }

  const api: RoomsApi = {
    topics: (input) => run(readHistory(input.slug, input.token)),
    summary: (input) =>
      run(
        readHistory(input.slug, input.token).pipe(
          Effect.map((read) =>
            read.ok ? { ok: true as const, body: summaryBody(read.body) } : read,
          ),
        ),
      ),
    create,
    lookup,
    setAccess,
    setName,
  }

  const directory: RoomDirectory = {
    resolve: (slug, client) => {
      const wait = addresses.ask(client, slug)
      return wait === undefined ? run(keyOf(slug)) : Promise.resolve(limited(wait))
    },
    seated: (slug, key) => {
      const day = now().toISOString().slice(0, 10)
      if (day !== touchedDay) {
        touched.clear()
        touchedDay = day
      }
      if (touched.has(slug)) return
      touched.add(slug)
      // A failed touch is retried by the next seat of another day. A bug in it is reported, an outage is not, and the
      // drain interrupts a touch still running: the next seat repeats it.
      void run(
        Effect.forkIn(
          attempt(touchAddress({ roomId: Number(key), slug, now: now() })).pipe(
            Effect.tap((touch) =>
              Result.isFailure(touch) && touch.failure instanceof DbDefect
                ? Effect.sync(() => deps.failed(touch.failure))
                : Effect.void,
            ),
          ),
          deps.scope,
        ),
      )
    },
  }

  const health = () =>
    run(
      Effect.gen(function* () {
        const probe = yield* Effect.result(
          guarded(
            Effect.gen(function* () {
              const db = yield* Db
              return yield* Effect.orDie(db.execute(sql`SELECT 1`))
            }),
          ).pipe(
            Effect.timeoutOrElse({
              duration: STATE_OF_HEALTH_PROBE,
              orElse: () => Effect.fail('timeout' as const),
            }),
          ),
        )
        return Result.isSuccess(probe) ? ('ok' as const) : ('degraded' as const)
      }).pipe(
        // The probe runs about every 4.5 s and made 82.6 % of the service's spans: its SQL exports none.
        Effect.withTracerEnabled(false),
      ),
    )

  const remembered = () => ({ known: known.size, touched: touched.size })

  return { api, directory, health, remembered }
}
