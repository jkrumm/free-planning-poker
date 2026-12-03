import type { AppEnv } from '../../app-env.tsx'

export type LockOutcome = 'saved' | 'invalid-code' | 'refused' | 'unavailable'

/** What changes: the lock with a typed or a generated password (no `code`), or no lock. */
export type AccessChange =
  | { readonly access: 'locked'; readonly signOut: boolean; readonly code?: string }
  | { readonly access: 'open'; readonly signOut: false }

/**
 * `PUT /api/rooms/:slug/access` with the seat's secret (docs/v9/ARCHITECTURE.md, HTTP API). The room's events bring
 * every seat the result; nothing here edits the view.
 */
export async function putAccess(
  env: AppEnv,
  /** `opened` is the address the page holds the seat under; `slug` the room's address now. */
  room: { readonly opened: string; readonly slug: string },
  change: AccessChange,
): Promise<LockOutcome> {
  const token = env.store.seat.get(room.opened)
  if (token === null) return 'refused'
  try {
    const response = await env.fetch(`${env.origin}/api/rooms/${room.slug}/access`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(change),
    })
    if (response.status === 200) return 'saved'
    // 400 is the rule of the value, 422 the route's own length limit: both are the same answer to a person.
    if (response.status === 400 || response.status === 422) return 'invalid-code'
    if (response.status === 403 || response.status === 404) return 'refused'
    return 'unavailable'
  } catch {
    return 'unavailable'
  }
}
