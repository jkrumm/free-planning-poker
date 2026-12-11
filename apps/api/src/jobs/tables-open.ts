/**
 * The sampler behind the open tables over time (docs/v9/ARCHITECTURE.md, Server: the jobs). The number of open tables
 * is only in the running processes, so every five minutes this one raises today's peak in `stat_daily` to what it runs.
 * A sample that finds Postgres away is dropped: a count taken now says nothing about a later minute.
 */
import { JOB } from '@fpp/telemetry/names'
import * as Effect from 'effect/Effect'
import { DbDefect, guarded } from '../db/resilience.ts'
import { recordOpenTables } from '../db/rollups.ts'
import { utcDay } from '../core/visitor.ts'
import { scheduledJob } from './job.ts'

const SAMPLE_EVERY = '5 minutes'

export type TablesOpenDeps = {
  readonly now: () => Date
  /** The rooms this process runs right now. */
  readonly tablesOpen: () => number
  readonly failed: (error: unknown) => void
}

/** One sample. */
export const sampleTablesOpen = (deps: TablesOpenDeps) =>
  guarded(
    Effect.suspend(() => recordOpenTables({ day: utcDay(deps.now()), open: deps.tablesOpen() })),
  )

/** Samples at once, then every five minutes, until its scope closes. A bug is reported, an outage is not. */
export const tablesOpenJob = (deps: TablesOpenDeps) =>
  scheduledJob({
    name: JOB.TABLES_OPEN,
    every: SAMPLE_EVERY,
    run: sampleTablesOpen(deps),
    failed: (error) => {
      if (error instanceof DbDefect) deps.failed(error.cause)
    },
  })
