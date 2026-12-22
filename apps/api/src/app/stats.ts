/**
 * What `GET /api/stats` and `GET /api/stats/history` do with Postgres and the live rooms (docs/v9/ARCHITECTURE.md, HTTP
 * API): the figures are read from the rollups, the open tables of the statistics from the running rooms, and each answer
 * is kept in the process for `STATS_MAX_AGE_SECONDS`, so a burst of requests reads Postgres once. While Postgres is away
 * the last answer is served as it was, its `computedAt` telling its age.
 */
import { Effect } from 'effect'
import { DbDefect, guarded, retryBriefly } from '../db/resilience.ts'
import type { DbServices, Run } from '../db/run.ts'
import { readHistory, readStats } from '../db/rollups.ts'
import { readTraffic } from '../db/traffic.ts'
import { utcDay } from '../core/visitor.ts'
import {
  type Answer,
  STATS_MAX_AGE_SECONDS,
  STATS_VERSION,
  type StatsApi,
  type StatsBody,
  type StatsHistoryBody,
  type TrafficBody,
  type TrafficDays,
} from '../http/stats.ts'

export type StatsDeps = {
  readonly run: Run
  readonly now: () => Date
  /**
   * Tables open right now: the rooms the answering process runs. A room has one owner at a time (invariant 12), so the
   * processes of a handoff never count one room twice; the room still on the old process is missed until it moves, and
   * the old process answers 503 on health, so the proxy sends the page to the new one.
   */
  readonly tablesOpen: () => number
  /** A bug below the route, reported once. */
  readonly failed: (error: unknown) => void
}

/**
 * Keeps one answer in the process for `STATS_MAX_AGE_SECONDS`: a call within the age gets the kept one, and calls that
 * arrive while a read runs share it. A failed read keeps the answer it had; with none, the answer is unavailable.
 */
function keepAnswer<T>(
  deps: StatsDeps,
  read: (now: Date) => Effect.Effect<T, never, DbServices>,
): () => Promise<Answer<T>> {
  let kept: { readonly at: number; readonly body: T } | undefined
  let loading: Promise<Answer<T>> | undefined

  const load = (): Promise<Answer<T>> => {
    const now = deps.now()
    return deps.run(
      retryBriefly(guarded(read(now))).pipe(
        Effect.match({
          onFailure: (error): Answer<T> => {
            if (error instanceof DbDefect) deps.failed(error.cause)
            return kept === undefined
              ? { ok: false, error: 'unavailable' }
              : { ok: true, body: kept.body }
          },
          onSuccess: (body): Answer<T> => {
            kept = { at: now.getTime(), body }
            return { ok: true, body }
          },
        }),
      ),
    )
  }

  return () => {
    if (kept !== undefined && deps.now().getTime() - kept.at < STATS_MAX_AGE_SECONDS * 1000)
      return Promise.resolve({ ok: true, body: kept.body })
    loading ??= load().finally(() => {
      loading = undefined
    })
    return loading
  }
}

export function postgresStats(deps: StatsDeps): StatsApi {
  const read = keepAnswer(deps, (now) =>
    readStats({ today: utcDay(now) }).pipe(
      Effect.map((rolled): StatsBody => ({
        version: STATS_VERSION,
        computedAt: now.toISOString(),
        ...rolled,
        tablesOpen: deps.tablesOpen(),
      })),
    ),
  )
  const history = keepAnswer(deps, (now) =>
    readHistory({ today: utcDay(now) }).pipe(
      Effect.map((series): StatsHistoryBody => ({
        version: STATS_VERSION,
        computedAt: now.toISOString(),
        ...series,
      })),
    ),
  )
  const windows = (['30', '90', '365', 'all'] as const).map(
    (days) =>
      [
        days,
        keepAnswer(deps, (now) =>
          readTraffic(days).pipe(
            Effect.map((figures): TrafficBody => ({
              version: STATS_VERSION,
              computedAt: now.toISOString(),
              ...figures,
            })),
          ),
        ),
      ] as const,
  )
  const kept = Object.fromEntries(windows) as Record<
    TrafficDays,
    () => Promise<Answer<TrafficBody>>
  >
  return { read, history, traffic: (days) => kept[days]() }
}
