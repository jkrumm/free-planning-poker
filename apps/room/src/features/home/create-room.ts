/** `POST /api/rooms`: the one way this app creates a room, from `/room` and from `/room/new`. */
import type { RoomCreatedBody, Unread } from '@fpp/room-core/http'
import { isRecord } from '@fpp/room-core/types'
import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import type { AppEnv } from '../../app-env.tsx'
import { forgetAddress } from './created.ts'

export type CreateFailure = 'invalid' | 'taken' | 'limited' | 'failed'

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
    if (response.status === 429) return 'limited'
    if (response.status !== 201) return 'failed'
    const body = await response.json()
    if (!isRecord(body)) return 'failed'
    const room: Unread<RoomCreatedBody> = body
    if (typeof room.slug !== 'string') return 'failed'
    forgetAddress(env, room.slug)
    track(UMAMI_EVENT.roomCreated, { activity: 'poker' })
    return { slug: room.slug }
  } catch {
    return 'failed'
  }
}
