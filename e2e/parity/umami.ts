/**
 * Reads one session out of Umami's API: the scripted session of funnel.e2e.ts is found by the screen size it made up,
 * and its activity is counted per funnel step (docs/v9/ARCHITECTURE.md, Measurement). The key comes from the caller's
 * environment and is only ever sent as the request's header.
 */

/** The steps of the funnel in order: the landing page view, then the events the clients send. */
export const STEPS = [
  'page view /',
  'landing_cta',
  'room_created',
  'room_joined',
  'invite_copied',
  'table_filled',
  'vote_cast',
  'round_finished',
] as const

export type Step = (typeof STEPS)[number]

export type Activity = {
  readonly hostname?: string | null
  readonly urlPath?: string
  readonly eventName?: string | null
}

export function countSteps(activity: readonly Activity[]): Record<Step, number> {
  const names = activity.map((entry) =>
    entry.eventName ? entry.eventName : `page view ${entry.urlPath ?? ''}`,
  )
  return Object.fromEntries(
    STEPS.map((step) => [step, names.filter((name) => name === step).length]),
  ) as Record<Step, number>
}

/** Umami's address as an origin: 1Password holds it as a bare host. */
export const originOf = (address: string): string =>
  (/^https?:\/\//.test(address) ? address : `https://${address}`).replace(/\/$/, '')

/** The host and tag the funnel's visits carry: `visits.ts` reads by host and the traffic job by tag `v9`, so both leave them out. */
export const PARITY_HOST = 'parity.test'
export const PARITY_TAG = 'parity'

/** A tracker request of the funnel with its host and tag replaced; the event, page and website stay as sent. */
export function markParityRequest(body: string): string {
  const request = JSON.parse(body) as { readonly payload: Record<string, unknown> }
  return JSON.stringify({
    ...request,
    payload: { ...request.payload, hostname: PARITY_HOST, tag: PARITY_TAG },
  })
}

export type Umami = { readonly url: string; readonly apiKey: string; readonly websiteId: string }

type Sessions = { readonly data: readonly { readonly id: string; readonly screen?: string }[] }

/** The activity of the session that reported `screen` since `startAt`; empty while Umami has not stored it. */
export async function sessionActivity(
  umami: Umami,
  screen: string,
  startAt: number,
  fetcher: (url: string, init: RequestInit) => Promise<Response> = fetch,
): Promise<readonly Activity[]> {
  const get = async <T>(path: string, params: Record<string, string> = {}): Promise<T> => {
    const url = new URL(`${originOf(umami.url)}/api/websites/${umami.websiteId}/${path}`)
    url.search = new URLSearchParams({
      startAt: String(startAt),
      endAt: String(startAt + 3_600_000),
      ...params,
    }).toString()
    const response = await fetcher(url.toString(), {
      headers: { Authorization: `Bearer ${umami.apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20_000),
    })
    // The status alone: the address and the headers are the credential's.
    if (!response.ok) throw new Error(`Umami's API answered ${response.status}`)
    return (await response.json()) as T
  }
  const sessions = await get<Sessions>('sessions', { pageSize: '200' })
  const session = sessions.data.find((candidate) => candidate.screen === screen)
  return session ? get<Activity[]>(`sessions/${session.id}/activity`) : []
}
