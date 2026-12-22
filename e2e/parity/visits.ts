/**
 * What Umami stored of the visits to one host in the last minutes: per visit its page views and events with the query
 * Umami kept. `make umami-visits` runs it with the read key. It prints no country, device or id, and drops every row of
 * another host, because v1's real visitors share the website id.
 */

import { originOf } from './umami.ts'

export type Row = {
  readonly hostname?: string | null
  readonly urlPath?: string
  readonly urlQuery?: string | null
  readonly eventName?: string | null
}

/** The lines of one visit on `host`, oldest first as given; none when the visit was elsewhere. */
export function visitLines(rows: readonly Row[], host: string): readonly string[] {
  return rows
    .filter((row) => row.hostname === host)
    .map(
      (row) =>
        `${row.eventName ? `event ${row.eventName}` : 'page view'} ${row.urlPath ?? ''}${row.urlQuery ? `?${row.urlQuery}` : ''}`,
    )
}

if (import.meta.main) {
  const env = (name: string): string => {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is unset: run make umami-visits`)
    return value
  }
  const base = `${originOf(env('UMAMI_URL'))}/api/websites/${env('UMAMI_WEBSITE_ID')}`
  const key = env('UMAMI_API_KEY')
  const host = env('UMAMI_HOST')
  const endAt = Date.now()
  const startAt = endAt - Number(env('MINUTES')) * 60_000
  const get = async (path: string, params: Record<string, string> = {}): Promise<unknown> => {
    const query = new URLSearchParams({ startAt: String(startAt), endAt: String(endAt), ...params })
    const response = await fetch(`${base}/${path}?${query.toString()}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) throw new Error(`Umami's API answered ${response.status}`)
    return response.json()
  }
  const { data } = (await get('sessions', { pageSize: '200', hostname: host })) as {
    data: readonly { readonly id: string }[]
  }
  let shown = 0
  for (const session of data) {
    const lines = visitLines((await get(`sessions/${session.id}/activity`)) as Row[], host)
    if (lines.length === 0) continue
    shown += 1
    console.log(`visit ${shown}`)
    for (const line of lines) console.log(`  ${line}`)
  }
  console.log(`${shown} visits on ${host} in the last ${process.env['MINUTES']} minutes`)
}
