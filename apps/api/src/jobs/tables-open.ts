/**
 * The sampler behind the open tables over time (docs/v9/ARCHITECTURE.md, Server: the jobs). The number of open tables
 * is only in the running processes, so every five minutes this one raises today's peak in `stat_daily` to what it runs.
 * A sample that finds Postgres away is dropped: a count taken now says nothing about a later minute.
 */
import { SPAN } from '@fpp/telemetry/names'
import * as Effect from 'effect/Effect'
import * as Schedule from 'effect/Schedule'
import { DbDefect, guarded } from '../db/resilience.ts'
import { recordOpenTables } from '../db/rollups.ts'
import { utcDay } from '../core/visitor.ts'

const SAMPLE_EVERY = '5 minutes'

export type TablesOpenDeps = {
  readonly now: () => Date
  /** The rooms this process runs right now. */
  readonly tablesOpen: () => number
  readonly failed: (error: unknown) => void
}

/** One sample; a bug is reported and the next sample runs anyway. */
const sampleTablesOpen = (deps: TablesOpenDeps) =>
  guarded(recordOpenTables({ day: utcDay(deps.now()), open: deps.tablesOpen() })).pipe(
    Effect.withSpan(SPAN.JOB_TABLES_OPEN, { root: true }),
    Effect.catch((error) =>
      Effect.sync(() => {
        if (error instanceof DbDefect) deps.failed(error.cause)
      }),
    ),
  )

/** Samples at once, then every five minutes, until its scope closes. */
export const tablesOpenJob = (deps: TablesOpenDeps) =>
  sampleTablesOpen(deps).pipe(Effect.repeat(Schedule.spaced(SAMPLE_EVERY)), Effect.asVoid)
