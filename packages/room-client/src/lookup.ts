/**
 * `GET /api/rooms/:slug` as a lookup port. This is the one place that knows the route's JSON: `state` (`free`,
 * `held` or `released`), `access`, `name`, `primary`, `createdAt` (milliseconds or an ISO 8601 string) and an
 * open room's `seats`.
 */
import type { RoomLookupBody, Unread } from '@fpp/room-core/http'
import { isRecord } from '@fpp/room-core/types'
import type { RoomLookup } from './ports.ts'

type Held = Extract<RoomLookupBody, { createdAt: string }>

export type FetchLike = (url: string) => Promise<{
  readonly status: number
  readonly json: () => Promise<unknown>
}>

function toMillis(input: unknown): number | undefined {
  if (typeof input === 'number' && Number.isFinite(input)) return input
  if (typeof input !== 'string') return undefined
  const parsed = Date.parse(input)
  return Number.isNaN(parsed) ? undefined : parsed
}

const count = (input: unknown): number => (typeof input === 'number' ? input : 0)

export function httpLookup(options: { readonly origin: string; readonly fetch: FetchLike }) {
  return async (slug: string): Promise<RoomLookup> => {
    const response = await options.fetch(`${options.origin}/api/rooms/${encodeURIComponent(slug)}`)
    if (response.status < 200 || response.status > 299)
      throw new Error(`lookup answered ${response.status}`)
    const body = await response.json()
    if (!isRecord(body)) throw new Error('lookup answered no object')
    const answer: Unread<RoomLookupBody> = body
    if (answer.state === 'free') return { kind: 'free' }
    const createdAt = toMillis(answer.createdAt)
    if (createdAt === undefined) throw new Error('lookup answered no creation time')
    const seats: Unread<Held['seats']> | undefined = isRecord(answer.seats)
      ? answer.seats
      : undefined
    return {
      ...(seats ? { people: count(seats.players) + count(seats.spectators) } : {}),
      kind: 'room',
      createdAt,
      name: typeof answer.name === 'string' ? answer.name : null,
      access: answer.access === 'locked' ? 'locked' : 'open',
      primary: typeof answer.primary === 'string' ? answer.primary : null,
      released: answer.state === 'released',
    }
  }
}
