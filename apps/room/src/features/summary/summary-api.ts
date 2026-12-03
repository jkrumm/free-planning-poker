import type { AppEnv } from '../../app-env.tsx'

/** The query value of `GET /api/rooms/:slug/summary?format=` (docs/v9/ARCHITECTURE.md, HTTP API). */
export type SummaryFormat = 'json' | 'csv' | 'markdown'

/** What the panel reads of one topic of the JSON summary; the route's own type lives in apps/api. */
export type SummaryTopic = {
  readonly id: string
  readonly title: string | null
  readonly url: string | null
  /** No final value: `leading` is then the topic's most played card so far. */
  readonly open: boolean
  readonly final: { readonly label: string } | null
  readonly leading: { readonly label: string } | null
  readonly spread: { readonly lowest: number; readonly highest: number } | null
  readonly rounds: number
  readonly durationSeconds: number
}

export type Summary = {
  readonly topics: readonly SummaryTopic[]
  readonly totals: { readonly decided: number; readonly rounds: number }
}

export type SummaryOutcome<Body> =
  | { readonly ok: true; readonly body: Body }
  | { readonly ok: false; readonly reason: 'refused' | 'unavailable' }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isTopic = (value: unknown): value is SummaryTopic =>
  isRecord(value) &&
  typeof value['id'] === 'string' &&
  typeof value['open'] === 'boolean' &&
  typeof value['rounds'] === 'number' &&
  typeof value['durationSeconds'] === 'number'

/** Whether the body has the shape the panel draws; anything else is an unavailable summary, never a crash. */
function isSummary(value: unknown): value is Summary {
  if (!isRecord(value) || !Array.isArray(value['topics']) || !isRecord(value['totals']))
    return false
  return value['topics'].every(isTopic)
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

const failure = (
  status: number,
): { readonly ok: false; readonly reason: 'refused' | 'unavailable' } => ({
  ok: false,
  reason: status === 403 || status === 404 ? 'refused' : 'unavailable',
})

/** The summary as the panel draws it. */
export async function getSummary(env: AppEnv, room: Reading): Promise<SummaryOutcome<Summary>> {
  const result = await readSummary(env, room, 'json')
  if (!('response' in result) || result.status !== 200) return failure(result.status)
  try {
    const body: unknown = await result.response.json()
    return isSummary(body) ? { ok: true, body } : failure(0)
  } catch {
    return failure(0)
  }
}

/** The summary as the route formats it, for the clipboard or a file: the text is the route's, never rebuilt here. */
export async function getSummaryText(
  env: AppEnv,
  room: Reading,
  format: 'csv' | 'markdown',
): Promise<SummaryOutcome<string>> {
  const result = await readSummary(env, room, format)
  if (!('response' in result) || result.status !== 200) return failure(result.status)
  try {
    return { ok: true, body: await result.response.text() }
  } catch {
    return failure(0)
  }
}
