/** `POST /api/rooms`: the one way this app creates a room, from `/room` and from `/room/new`. */
import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import type { AppEnv } from '../../app-env.tsx'

export type CreateFailure = 'invalid' | 'taken' | 'failed'

/** A room under a drawn number, or under `name`, booked with it; its address, or why there is none. */
export async function createRoom(
  env: AppEnv,
  name?: string,
): Promise<{ readonly slug: string } | CreateFailure> {
  try {
    const response = await env.fetch(`${env.origin}/api/rooms`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(name === undefined ? {} : { name }),
    })
    // 400 is the rule of the value, 422 the route's own length limit.
    if (response.status === 400 || response.status === 422) return 'invalid'
    if (response.status === 409) return 'taken'
    if (response.status !== 201) return 'failed'
    const body = (await response.json()) as { slug?: unknown }
    if (typeof body.slug !== 'string') return 'failed'
    track(UMAMI_EVENT.roomCreated, { activity: 'poker' })
    return { slug: body.slug }
  } catch {
    return 'failed'
  }
}
