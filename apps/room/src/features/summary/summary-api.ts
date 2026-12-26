import type { SummaryBody, SummaryTopic as TopicLine, Unread } from '@fpp/room-core/http'
import { isRecord } from '@fpp/room-core/types'
import type { AppEnv } from '../../app-env.tsx'

/** The query value of `GET /api/rooms/:slug/summary?format=` (docs/v9/ARCHITECTURE.md, HTTP API). */
export type SummaryFormat = 'json' | 'csv' | 'markdown'

/** What the panel reads of one topic of the JSON summary. */
export type SummaryTopic = Readonly<
  Pick<
    TopicLine,
    'id' | 'title' | 'url' | 'open' | 'final' | 'leading' | 'spread' | 'rounds' | 'durationSeconds'
  >
>

export type Summary = {
  readonly topics: readonly SummaryTopic[]
}

export type SummaryOutcome<Body> =
  | { readonly ok: true; readonly body: Body }
  | { readonly ok: false }

const isTopic = (value: unknown): value is SummaryTopic => {
  if (!isRecord(value)) return false
  const topic: Unread<TopicLine> = value
  return (
    typeof topic.id === 'string' &&
    typeof topic.open === 'boolean' &&
    typeof topic.rounds === 'number' &&
    typeof topic.durationSeconds === 'number'
  )
}

/** Whether the body has the shape the panel draws; anything else is an unavailable summary, never a crash. */
function isSummary(value: unknown): value is Summary {
  if (!isRecord(value)) return false
  const body: Unread<SummaryBody> = value
  return Array.isArray(body.topics) && body.topics.every(isTopic)
}

type Reading = { readonly opened: string; readonly slug: string }

/**
 * `GET /api/rooms/:slug/summary` with the seat's secret in the Authorization header and never in the address
 * (invariant 15); the format is the query parameter, not a header.
 */
async function readSummary(env: AppEnv, room: Reading, format: SummaryFormat) {
  const token = env.store.seat.get(room.opened)
  if (token === null) return { status: 403 as const }
  try {
    const response = await env.fetch(
      `${env.origin}/api/rooms/${room.slug}/summary?format=${format}`,
      {
        method: 'GET',
        headers: { authorization: `Bearer ${token}` },
      },
    )
    return { status: response.status, response }
  } catch {
    return { status: 0 as const }
  }
}

const FAILED = { ok: false } as const

/** The summary as the panel draws it. */
export async function getSummary(env: AppEnv, room: Reading): Promise<SummaryOutcome<Summary>> {
  const result = await readSummary(env, room, 'json')
  if (!('response' in result) || result.status !== 200) return FAILED
  try {
    const body: unknown = await result.response.json()
    return isSummary(body) ? { ok: true, body } : FAILED
  } catch {
    return FAILED
  }
}

/** The summary as the route formats it, for the clipboard or a file: the text is the route's, never rebuilt here. */
export async function getSummaryText(
  env: AppEnv,
  room: Reading,
  format: 'csv' | 'markdown',
): Promise<SummaryOutcome<string>> {
  const result = await readSummary(env, room, format)
  if (!('response' in result) || result.status !== 200) return FAILED
  try {
    return { ok: true, body: await result.response.text() }
  } catch {
    return FAILED
  }
}
