/**
 * The room routes (docs/v9/ARCHITECTURE.md, HTTP API): create a room, look an address up, lock it, name it. What they
 * do lives behind `RoomsApi`, which the composition root implements; a business error comes back as a value and
 * leaves as a typed response, so nothing here throws for a user mistake. A seat proves itself with its token in the
 * `Authorization` header (`Bearer <token>`), never in the query string.
 */
import type { RoomCreatedBody, RoomLookupBody } from '@fpp/room-core/http'
import type { Settings } from '@fpp/room-core/types'
import { Elysia, t } from 'elysia'
import type { Static } from 'typebox'
import type { SummaryBody, TopicsBody } from './history.ts'

export type Failure<E extends string> = { readonly ok: false; readonly error: E }
export type Outcome<T, E extends string> = ({ readonly ok: true } & T) | Failure<E>

/** Who may change a room: a seat in it, a spectator's included. */
export type SeatError = 'unknown_room' | 'not_seated'

/** Who may read a room's history: any seat of that room, a spectator's included. */
export type ReadError = 'invalid_slug' | 'unknown_room' | 'not_seated' | 'unavailable'

/** Too many rooms made or named, or too many addresses asked for: the seconds until the client may try again. */
export type Limited = {
  readonly ok: false
  readonly error: 'rate_limited'
  readonly retryAfter: number
}

export type RoomsApi = {
  readonly create: (input: {
    readonly name?: string
    /** The key of the allowance, null where there is none (`clientIp` in `ws/edge.ts`). */
    readonly client: string | null
  }) => Promise<
    Outcome<{ room: RoomCreatedBody }, 'invalid_name' | 'name_held' | 'unavailable'> | Limited
  >
  readonly lookup: (input: {
    readonly slug: string
    readonly client: string | null
  }) => Promise<Outcome<{ room: RoomLookupBody }, 'invalid_slug' | 'unavailable'> | Limited>
  readonly setAccess: (input: {
    readonly slug: string
    readonly token: string | undefined
    readonly access: 'open' | 'locked'
    readonly code?: string
    readonly signOut: boolean
  }) => Promise<
    Outcome<
      { access: 'open' | 'locked'; code: string | null },
      SeatError | 'invalid_code' | 'unavailable'
    >
  >
  readonly topics: (input: {
    readonly slug: string
    readonly token: string | undefined
  }) => Promise<Outcome<{ body: TopicsBody }, ReadError> | Limited>
  readonly summary: (input: {
    readonly slug: string
    readonly token: string | undefined
  }) => Promise<Outcome<{ body: SummaryBody }, ReadError> | Limited>
  readonly setName: (input: {
    readonly slug: string
    readonly token: string | undefined
    readonly name: string
    readonly client: string | null
  }) => Promise<
    Outcome<{ slug: string }, SeatError | 'invalid_name' | 'name_held' | 'unavailable'> | Limited
  >
}

export const Err = <const E extends string>(error: E) => t.Object({ error: t.Literal(error) })

const NotSeated = t.Object({ error: t.Literal('not_seated') })

const SettingsBody = t.Unsafe<Settings>(t.Object({}, { additionalProperties: true }))

const Lookup = t.Union([
  t.Object({ state: t.Literal('free') }),
  t.Object({
    state: t.Union([t.Literal('held'), t.Literal('released')]),
    access: t.Union([t.Literal('open'), t.Literal('locked')]),
    createdAt: t.String(),
    primary: t.Optional(t.String()),
    name: t.Optional(t.String()),
    settings: t.Optional(SettingsBody),
    seats: t.Optional(t.Object({ players: t.Integer(), spectators: t.Integer() })),
  }),
])

const Created = t.Object({
  slug: t.String(),
  number: t.String(),
  name: t.Union([t.String(), t.Null()]),
  createdAt: t.String(),
})

export type LookupShape = Static<typeof Lookup>
export type CreatedShape = Static<typeof Created>

const Access = t.Object({
  access: t.Union([t.Literal('open'), t.Literal('locked')]),
  code: t.Union([t.String(), t.Null()]),
})

/** The token of `Authorization: Bearer <token>`, or undefined. */
export function bearer(header: string | undefined): string | undefined {
  const match = /^Bearer ([A-Za-z0-9_-]{1,128})$/.exec(header?.trim() ?? '')
  return match?.[1]
}

export function roomRoutes(api: RoomsApi, client: (request: Request) => string | null) {
  return new Elysia()
    .post(
      '/rooms',
      {
        body: t.Object({ name: t.Optional(t.String({ maxLength: 256 })) }),
        response: {
          201: Created,
          400: Err('invalid_name'),
          409: Err('name_held'),
          429: Err('rate_limited'),
          503: Err('unavailable'),
        },
      },
      async ({ body, request, set, status }) => {
        const result = await api.create({
          ...(body.name === undefined ? {} : { name: body.name }),
          client: client(request),
        })
        if (result.ok) return status(201, result.room)
        if (result.error === 'rate_limited') {
          set.headers['retry-after'] = String(result.retryAfter)
          return status(429, { error: result.error })
        }
        if (result.error === 'invalid_name') return status(400, { error: result.error })
        if (result.error === 'name_held') return status(409, { error: result.error })
        return status(503, { error: result.error })
      },
    )
    .get(
      '/rooms/:slug',
      {
        params: t.Object({ slug: t.String({ maxLength: 64 }) }),
        response: {
          200: Lookup,
          400: Err('invalid_slug'),
          429: Err('rate_limited'),
          503: Err('unavailable'),
        },
      },
      async ({ params, request, set, status }) => {
        const result = await api.lookup({ slug: params.slug, client: client(request) })
        if (result.ok) return status(200, result.room)
        if (result.error === 'rate_limited') {
          set.headers['retry-after'] = String(result.retryAfter)
          return status(429, { error: result.error })
        }
        if (result.error === 'invalid_slug') return status(400, { error: result.error })
        return status(503, { error: result.error })
      },
    )
    .put(
      '/rooms/:slug/access',
      {
        params: t.Object({ slug: t.String({ maxLength: 64 }) }),
        body: t.Object({
          access: t.Union([t.Literal('open'), t.Literal('locked')]),
          code: t.Optional(t.String({ maxLength: 256 })),
          signOut: t.Optional(t.Boolean()),
        }),
        response: {
          200: Access,
          400: Err('invalid_code'),
          403: NotSeated,
          404: Err('unknown_room'),
          503: Err('unavailable'),
        },
      },
      async ({ params, body, headers, status }) => {
        const result = await api.setAccess({
          slug: params.slug,
          token: bearer(headers['authorization']),
          access: body.access,
          ...(body.code === undefined ? {} : { code: body.code }),
          signOut: body.signOut ?? false,
        })
        if (result.ok) return status(200, { access: result.access, code: result.code })
        switch (result.error) {
          case 'invalid_code':
            return status(400, { error: result.error })
          case 'not_seated':
            return status(403, { error: result.error })
          case 'unknown_room':
            return status(404, { error: result.error })
          case 'unavailable':
            return status(503, { error: result.error })
        }
      },
    )
    .put(
      '/rooms/:slug/name',
      {
        params: t.Object({ slug: t.String({ maxLength: 64 }) }),
        body: t.Object({ name: t.String({ maxLength: 256 }) }),
        response: {
          200: t.Object({ slug: t.String() }),
          400: Err('invalid_name'),
          403: NotSeated,
          404: Err('unknown_room'),
          409: Err('name_held'),
          429: Err('rate_limited'),
          503: Err('unavailable'),
        },
      },
      async ({ params, body, headers, request, set, status }) => {
        const result = await api.setName({
          slug: params.slug,
          token: bearer(headers['authorization']),
          name: body.name,
          client: client(request),
        })
        if (result.ok) return status(200, { slug: result.slug })
        switch (result.error) {
          case 'rate_limited':
            set.headers['retry-after'] = String(result.retryAfter)
            return status(429, { error: result.error })
          case 'invalid_name':
            return status(400, { error: result.error })
          case 'not_seated':
            return status(403, { error: result.error })
          case 'unknown_room':
            return status(404, { error: result.error })
          case 'name_held':
            return status(409, { error: result.error })
          case 'unavailable':
            return status(503, { error: result.error })
        }
      },
    )
}
