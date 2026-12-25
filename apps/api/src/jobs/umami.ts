/**
 * Reads Umami's daily figures into `stat_daily` (docs/v9/ARCHITECTURE.md, Measurement): for every finished UTC day not
 * read yet, up to 30 back, the visits and page views that carry the tag `v9` (v1 and v9 share the website id), by page
 * group, country, device class and source group. Aggregates only: nothing here asks for a city, a session or an id.
 * The key leaves the process only as the request's bearer token, and no error carries the address.
 */
import { UMAMI_JOB } from '@fpp/telemetry/names'
import { ResilientHttpClient } from 'basalt-server/effect'
import * as Data from 'effect/Data'
import * as Effect from 'effect/Effect'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as HttpClientResponse from 'effect/http/HttpClientResponse'
import * as Schema from 'effect/Schema'
import { guarded, retryWhileDown } from '../db/resilience.ts'
import { lastUmamiDay, replaceUmamiDay } from '../db/traffic.ts'
import type { StatRow } from '../db/rollups.ts'
import { addDays, daysFrom } from '../core/stat-calendar.ts'
import { METRIC } from '../core/stat-metrics.ts'
import {
  countryCode,
  deviceClass,
  isChat,
  OTHER,
  pageGroup,
  type SourceGroup,
  UNKNOWN_COUNTRY,
} from '../core/traffic.ts'
import { utcDay } from '../core/visitor.ts'
import type { Umami } from '../env.ts'
import { scheduledJob } from './job.ts'

/** Each run reads only the days that are missing, so an hourly run reads a day within an hour of its end. */
const EVERY = '1 hour'
const BACKFILL_DAYS = 30
const TIMEOUT = '20 seconds'

/** Umami did not answer, not with success, or its answer broke off; the status is all it says. */
class UmamiUnavailable extends Data.TaggedError('UmamiUnavailable')<{
  readonly status?: number
}> {}

/** Umami answered, and not with what was asked: its API changed, or something else stands at its address. */
class UmamiUnreadable extends Data.TaggedError('UmamiUnreadable')<{
  readonly status: number
}> {}

// Umami sums on Postgres into a numeric, which its API writes as a string; a count of its own stays a number.
const Count = Schema.Union([Schema.Finite, Schema.FiniteFromString])

const Stats = Schema.Struct({ pageviews: Count, visits: Count })
const Breakdown = Schema.Array(
  Schema.Struct({ name: Schema.NullOr(Schema.String), pageviews: Count, visits: Count }),
)

const add = (counts: Map<string, number>, key: string, value: number) =>
  counts.set(key, (counts.get(key) ?? 0) + value)

const rowsOf = (metric: string, counts: ReadonlyMap<string, number>): StatRow[] =>
  [...counts]
    .filter(([, value]) => value > 0)
    .map(([dimension, value]) => ({ metric, dimension, value }))

/** One day of Umami as rows of `stat_daily`. */
const readDay = (umami: Umami, day: string) =>
  Effect.gen(function* () {
    const client = yield* ResilientHttpClient
    const start = Date.parse(`${day}T00:00:00Z`)
    const get = <S extends Schema.Constraint>(
      schema: S,
      path: string,
      params: Record<string, string> = {},
    ) =>
      client
        .execute(
          HttpClientRequest.get(`${umami.url}/api/websites/${umami.websiteId}/${path}`, {
            urlParams: {
              startAt: String(start),
              endAt: String(start + 86_400_000 - 1),
              timezone: 'UTC',
              tag: 'v9',
              ...params,
            },
          }).pipe(HttpClientRequest.bearerToken(umami.apiKey), HttpClientRequest.acceptJson),
        )
        .pipe(
          Effect.mapError(() => new UmamiUnavailable({})),
          Effect.filterOrFail(
            (response) => response.status === 200,
            (response) => new UmamiUnavailable({ status: response.status }),
          ),
          // The body is read first, so one that breaks off counts as no answer; decoding takes the same cached text.
          Effect.flatMap((response) =>
            response.text.pipe(
              Effect.mapError(() => new UmamiUnavailable({ status: response.status })),
              Effect.andThen(
                HttpClientResponse.schemaBodyJson(schema)(response).pipe(
                  Effect.mapError(() => new UmamiUnreadable({ status: response.status })),
                ),
              ),
            ),
          ),
          Effect.timeoutOrElse({
            duration: TIMEOUT,
            orElse: () => Effect.fail(new UmamiUnavailable({})),
          }),
        )
    const breakdown = (type: string) => get(Breakdown, 'metrics/expanded', { type, limit: '500' })

    const totals = yield* get(Stats, 'stats')
    const countries = new Map<string, number>()
    for (const row of yield* breakdown('country')) add(countries, countryCode(row.name), row.visits)
    const devices = new Map<string, number>()
    for (const row of yield* breakdown('device')) add(devices, deviceClass(row.name), row.visits)
    const pages = new Map<string, number>()
    for (const row of yield* breakdown('path')) add(pages, pageGroup(row.name ?? ''), row.pageviews)
    // A source is Umami's channel of the visit, which is one per visit; team and chat tools are told by their referrer.
    let ads = 0
    let search = 0
    let direct = 0
    for (const row of yield* breakdown('channel')) {
      const name = row.name ?? ''
      if (name.startsWith('paid')) ads += row.visits
      else if (name === 'organicSearch') search += row.visits
      else if (name === 'direct') direct += row.visits
    }
    let chat = 0
    for (const row of yield* breakdown('referrer'))
      if (row.name !== null && isChat(row.name)) chat += row.visits
    const rest = totals.visits - ads - search - direct
    chat = Math.min(chat, Math.max(0, rest))
    const sources = new Map<SourceGroup, number>([
      ['ads', ads],
      ['search', search],
      ['direct', direct],
      ['chat', chat],
      ['sites', Math.max(0, rest - chat)],
    ])
    // What a breakdown does not name is unknown, so each adds up to the visits.
    const unnamed = (counts: Map<string, number>, key: string) => {
      const named = [...counts.values()].reduce((sum, value) => sum + value, 0)
      add(counts, key, Math.max(0, totals.visits - named))
    }
    unnamed(countries, UNKNOWN_COUNTRY)
    unnamed(devices, OTHER)
    return [
      { metric: METRIC.umamiVisits, dimension: '', value: totals.visits },
      ...rowsOf(METRIC.umamiPageViews, pages),
      ...rowsOf(METRIC.umamiVisitsByCountry, countries),
      ...rowsOf(METRIC.umamiVisitsByDevice, devices),
      ...rowsOf(METRIC.umamiVisitsBySource, sources),
    ] satisfies StatRow[]
  })

export type UmamiDeps = { readonly now: () => Date; readonly umami: Umami }

/** One run: the missing days, oldest first. */
const umamiTick = (deps: UmamiDeps) =>
  Effect.gen(function* () {
    const today = utcDay(deps.now())
    const last = yield* retryWhileDown(guarded(lastUmamiDay))
    const oldest = addDays(today, -BACKFILL_DAYS)
    const next = last === undefined ? oldest : addDays(last, 1)
    for (const day of daysFrom(next < oldest ? oldest : next, addDays(today, -1))) {
      const rows = yield* readDay(deps.umami, day)
      if (!(yield* retryWhileDown(guarded(replaceUmamiDay(day, rows))))) return
    }
  })

export const umamiJob = (deps: UmamiDeps & { readonly failed: (error: unknown) => void }) =>
  scheduledJob({ name: UMAMI_JOB, every: EVERY, run: umamiTick(deps), failed: deps.failed })
