/**
 * The name a team books (docs/v9/ARCHITECTURE.md, Room model: Address): the rule a value is held against while it is
 * typed, the question `GET /api/rooms/:slug` answers about it, and `PUT /api/rooms/:slug/name`.
 */
import { httpLookup } from '@fpp/room-client'
import { parseRoomName } from '@fpp/room-core/types'
import type { AppEnv } from '../../app-env.tsx'

/** Whether a team may book this value: the rule the API holds the same request against. */
export const isName = (value: string): boolean => parseRoomName(value) !== undefined

/**
 * What the address of a name is to this room: `free` to book (never held, or released), `mine` (it leads here
 * already), `taken` by another room, or `unknown` while the server cannot say.
 */
export type Availability = 'free' | 'mine' | 'taken' | 'unknown'

export async function lookupName(
  env: AppEnv,
  /** `primary` is the room's address now: a held address that answers with it is a former one of this room. */
  /** `locked` is whether this room is: a locked room's addresses answer with no primary. */
  asked: { readonly name: string; readonly primary: string; readonly locked: boolean },
): Promise<Availability> {
  const lookup = httpLookup({ origin: env.origin, fetch: (url) => env.fetch(url) })
  try {
    const found = await lookup(asked.name)
    if (found.kind === 'free' || found.released === true) return 'free'
    if (found.primary === asked.primary) return 'mine'
    // A held locked address may be a former one of this locked room: only the booking can say.
    return asked.locked && found.access === 'locked' && found.primary === null ? 'unknown' : 'taken'
  } catch {
    return 'unknown'
  }
}

export type BookingOutcome =
  | 'saved'
  | 'invalid-name'
  | 'taken'
  | 'limited'
  | 'refused'
  | 'unavailable'

/** Books the name with the seat's secret. The room's events bring every seat the result; nothing here edits the view. */
export async function putName(
  env: AppEnv,
  /** `opened` is the address the page holds the seat under; `slug` the room's address now. */
  room: { readonly opened: string; readonly slug: string },
  name: string,
): Promise<BookingOutcome> {
  const token = env.store.seat.get(room.opened)
  if (token === null) return 'refused'
  try {
    const response = await env.fetch(`${env.origin}/api/rooms/${room.slug}/name`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ name }),
    })
    if (response.status === 200) return 'saved'
    // 400 is the rule of the value, 422 the route's own length limit: both are the same answer to a person.
    if (response.status === 400 || response.status === 422) return 'invalid-name'
    if (response.status === 409) return 'taken'
    if (response.status === 429) return 'limited'
    if (response.status === 403 || response.status === 404) return 'refused'
    return 'unavailable'
  } catch {
    return 'unavailable'
  }
}
