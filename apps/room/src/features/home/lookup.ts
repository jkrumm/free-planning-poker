/**
 * What the address of a remembered or typed room answers now, read by `@fpp/room-client`'s `httpLookup`, the one place
 * that knows the route's JSON.
 */
import { httpLookup, type RoomLookup } from '@fpp/room-client'
import type { AppEnv } from '../../app-env.tsx'

/** What a remembered room is now: `changed` is another room at the same address. */
export type Live =
  | { readonly kind: 'open'; readonly name: string | null; readonly people: number | null }
  | { readonly kind: 'locked' }
  | { readonly kind: 'free' }
  | { readonly kind: 'changed' }

/** `remembered` is the creation time this device stored for the address, `null` where it never learned one. */
export function liveOf(answer: RoomLookup, remembered: number | null): Live {
  if (answer.kind === 'free') return { kind: 'free' }
  if (remembered !== null && remembered !== answer.createdAt) return { kind: 'changed' }
  if (answer.access === 'locked') return { kind: 'locked' }
  return { kind: 'open', name: answer.name, people: answer.people ?? null }
}

/** `undefined` where there is no answer to go by (offline, the server away): nothing is claimed about the room then. */
export async function lookUp(env: AppEnv, slug: string): Promise<RoomLookup | undefined> {
  const lookup = httpLookup({ origin: env.origin, fetch: (url) => env.fetch(url) })
  try {
    return await lookup(slug)
  } catch {
    return undefined
  }
}
