/**
 * The one-time import of v1 (docs/v9/ARCHITECTURE.md, Data model: What comes over from v1; Cutover, step 2): reads a
 * `mariadb-dump` of v1, plans its rows for v9 (`plan.ts`) and writes them in batched transactions. A dry run by
 * default: it reads the target and writes nothing. A second apply finds every row and changes none. A target that
 * holds rooms of another origin is refused unless `allowOtherOrigins`. `replace` (the beta host, refused without `beta`)
 * empties every table of the schema and imports in one transaction, so a failure leaves the target as it was. Every statement runs through `guarded`
 * and waits out an outage with `retryWhileDown`; each batch is idempotent, so a retried one adds nothing twice.
 */
import { errorLine } from 'basalt-server/lifecycle'
import { Data, Duration, Effect, ManagedRuntime } from 'effect'
import { databaseLayer } from '../../db/client.ts'
import { type DbError, guarded, retryWhileDown } from '../../db/resilience.ts'
import { type DbServices, transact } from '../../db/run.ts'
import { dumpStream } from '../../core/import-v1/dump.ts'
import {
  type Plan,
  planImport,
  type PlannedRound,
  type PlannedSlug,
  type Skip,
} from '../../core/import-v1/plan.ts'
import {
  advanceRoomIds,
  countRows,
  foreignRoomIds,
  heldAddresses,
  insertAddresses,
  insertRooms,
  insertRounds,
  insertTopics,
  insertVisitorDays,
  otherOriginRooms,
  retainedFrom,
  TARGET_TABLES,
  type TargetTable,
  upsertStats,
  WIPE_ORDER,
  type WipedTable,
  wipeAll,
} from './target.ts'
import { readV1 } from '../../core/import-v1/v1-reader.ts'

/** Rows per transaction; each batch stays far below Postgres's 65,535 parameters and `STATEMENT_TIMEOUT`. */
const BATCH = { rooms: 1000, rounds: 1000, rows: 5000 } as const

/** The replace transaction holds the whole import, which `STATEMENT_TIMEOUT` of one statement would cut and retry for ever. */
const REPLACE_TIMEOUT = '10 minutes'

export type ImportOptions = {
  /** The dump file (`Bun.file`); a name ending in `.gz` is gunzipped. */
  readonly dump: {
    readonly name?: string | undefined
    readonly stream: () => ReadableStream<Uint8Array>
  }
  readonly databaseUrl: string
  /** The API's `VISITOR_KEY`. */
  readonly visitorKey: string
  readonly apply: boolean
  readonly allowOtherOrigins: boolean
  /** Empty every table of the schema and import in one transaction; implies no other origin is left. */
  readonly replace: boolean
  /** The caller runs on the beta host (`FPP_BETA=1`); `replace` is refused without it. The script reads the environment. */
  readonly beta: boolean
  /** The 13 months of `visitor_day` are counted back from this instant. */
  readonly now: Date
}

export type TableCount = {
  /** Rows the import holds for the table. */
  readonly planned: number
  /** Rows it added or, for `stat_daily`, changed: none in a dry run, none in a second apply. */
  readonly written: number
  readonly before: number
  readonly after: number
}

export type ImportReport = {
  readonly mode: 'dry-run' | 'apply'
  /** The run emptied the target first (`replace`). */
  readonly replace: boolean
  readonly dump: string
  readonly at: string
  /** The first day kept in `visitor_day`; earlier v1 days are in `stat_daily` only. */
  readonly retainedFrom: string
  /** The v1 days `stat_daily` covers. */
  readonly days: Plan['days']
  /** Rows read per v1 table; estimations that were no vote (a spectator's, or empty) are counted apart. */
  readonly source: Readonly<Record<string, number>>
  readonly estimationsNotVotes: number
  /** Votes with a value that is no card of v1's deck: in `votes`, never in `card_votes`. */
  readonly votesOffDeck: number
  readonly target: Readonly<Record<TargetTable, TableCount>>
  /** Replace only: rows deleted per table; zeros in a dry run and in an import that did not replace. */
  readonly deleted: Readonly<Record<WipedTable, number>>
  readonly skips: readonly Skip[]
  readonly phases: readonly { readonly phase: string; readonly ms: number }[]
}

/** The target holds rooms of another origin, and the caller did not allow it. */
export class ImportRefused extends Data.TaggedError('ImportRefused')<{ readonly rooms: number }> {}

/** `replace` was asked for where `FPP_BETA=1` is not set. */
export class ReplaceRefused extends Data.TaggedError('ReplaceRefused')<object> {}

/** The dump could not be read: not a v1 dump, not in UTC, or cut short. */
class DumpUnreadable extends Data.TaggedError('DumpUnreadable')<{
  readonly cause: unknown
  readonly message: string
}> {}

const batches = <T>(rows: readonly T[], size: number): T[][] => {
  const out: T[][] = []
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size))
  return out
}

/** A repository effect that waits out an outage: every batch is idempotent, so a retried one adds nothing twice. */
const run = <A, E>(work: Effect.Effect<A, E, DbServices>) => retryWhileDown(guarded(work))

/** The same for the one transaction of a replace. */
const runReplace = <A, E>(work: Effect.Effect<A, E, DbServices>) =>
  retryWhileDown(guarded(work, REPLACE_TIMEOUT))

/** Drops from the plan what the target already gives to someone else, and says why. */
const checkTarget = (plan: Plan, foreign: boolean, emptied: boolean) =>
  Effect.gen(function* () {
    // A replace empties the target first: nothing in it is held by anyone.
    if (emptied) return plan
    const skips: Skip[] = []
    const taken = new Set<number>()
    if (foreign)
      for (const batch of batches(plan.rooms, BATCH.rows)) {
        const ids = yield* run(foreignRoomIds(batch.map((room) => room.id)))
        for (const id of ids) {
          taken.add(id)
          skips.push({
            table: 'fpp_rooms',
            id,
            part: 'room',
            reason: 'its id is a v9 room of the target',
          })
        }
      }
    const slugs: PlannedSlug[] = []
    for (const batch of batches(plan.slugs, BATCH.rows)) {
      const held = yield* run(heldAddresses(batch.map((slug) => slug.slug)))
      for (const slug of batch) {
        if (taken.has(slug.roomId)) {
          skips.push({
            table: 'fpp_rooms',
            id: slug.v1Id,
            part: slug.kind,
            reason: `its room was not imported, so its ${slug.kind} leads nowhere new`,
          })
          continue
        }
        const holder = held.get(slug.slug)
        if (holder === undefined || holder === slug.roomId) slugs.push(slug)
        else
          skips.push({
            table: 'fpp_rooms',
            id: slug.v1Id,
            part: slug.kind,
            reason: `its ${slug.kind} is held in the target by room ${holder}`,
          })
      }
    }
    // A room whose name could not be carried shows its number.
    const primaries = new Set(slugs.filter((slug) => slug.primary).map((slug) => slug.roomId))
    for (const slug of slugs)
      if (slug.kind === 'number' && !primaries.has(slug.roomId)) {
        slug.primary = true
        primaries.add(slug.roomId)
      }
    const rounds: PlannedRound[] = plan.rounds.filter((round) => !taken.has(round.roomId))
    for (const round of plan.rounds)
      if (taken.has(round.roomId))
        skips.push({
          table: 'fpp_votes',
          id: round.v1Id,
          part: 'round',
          reason: `its room ${round.roomId} was not imported`,
        })
    return {
      ...plan,
      rooms: plan.rooms.filter((room) => !taken.has(room.id)),
      slugs,
      rounds,
      skips: [...plan.skips, ...skips],
    } satisfies Plan
  })

const importV1 = (options: ImportOptions) => {
  return Effect.gen(function* () {
    const phases: { phase: string; ms: number }[] = []
    const timed = <A, E, R>(phase: string, effect: Effect.Effect<A, E, R>) =>
      Effect.timed(effect).pipe(
        Effect.map(([duration, value]) => {
          phases.push({ phase, ms: Math.round(Duration.toMillis(duration)) })
          return value
        }),
      )

    if (options.replace && !options.beta) return yield* new ReplaceRefused()
    const before = yield* run(countRows)
    const foreign = options.replace ? 0 : yield* run(otherOriginRooms)
    if (foreign > 0 && !options.allowOtherOrigins)
      return yield* new ImportRefused({ rooms: foreign })
    const retained = yield* run(retainedFrom(options.now))

    const data = yield* timed(
      'read dump',
      Effect.tryPromise({
        try: () =>
          readV1(
            dumpStream({ name: options.dump.name ?? '', stream: () => options.dump.stream() }),
          ),
        catch: (cause) =>
          new DumpUnreadable({ cause, message: `the dump is unreadable: ${errorLine(cause)}` }),
      }),
    )
    const planned = yield* timed(
      'plan',
      Effect.sync(() =>
        planImport(data, { retainedFrom: retained, visitorKey: options.visitorKey }),
      ),
    )
    const plan = yield* timed('check target', checkTarget(planned, foreign > 0, options.replace))

    const written: Record<TargetTable, number> = {
      room: 0,
      room_slug: 0,
      topic: 0,
      round: 0,
      round_vote: 0,
      visitor_day: 0,
      stat_daily: 0,
    }
    const deleted = Object.fromEntries(WIPE_ORDER.map((table) => [table, 0])) as Record<
      WipedTable,
      number
    >
    // A replace writes inside one transaction that its caller retries as a whole; otherwise each batch is its own.
    const batch = <A, E>(
      work: Effect.Effect<A, E, DbServices>,
    ): Effect.Effect<A, E | DbError, DbServices> => (options.replace ? work : run(transact(work)))
    const single = <A, E>(
      work: Effect.Effect<A, E, DbServices>,
    ): Effect.Effect<A, E | DbError, DbServices> => (options.replace ? work : run(work))
    const writes = Effect.gen(function* () {
      yield* timed(
        'write rooms and addresses',
        Effect.gen(function* () {
          const slugsOf = Map.groupBy(plan.slugs, (slug) => slug.roomId)
          for (const part of batches(plan.rooms, BATCH.rooms)) {
            const slugs = part.flatMap((room) => slugsOf.get(room.id) ?? [])
            const [rooms, addresses] = yield* batch(
              Effect.gen(function* () {
                return [
                  yield* insertRooms(part),
                  yield* insertAddresses(slugs, options.now),
                ] as const
              }),
            )
            written.room += rooms
            written.room_slug += addresses
          }
          yield* single(advanceRoomIds)
        }),
      )
      yield* timed(
        'write topics and rounds',
        Effect.gen(function* () {
          for (const part of batches(plan.rounds, BATCH.rounds)) {
            const [topics, rounds] = yield* batch(
              Effect.gen(function* () {
                return [yield* insertTopics(part), yield* insertRounds(part)] as const
              }),
            )
            written.topic += topics
            written.round += rounds
          }
        }),
      )
      yield* timed(
        'write visitor days',
        Effect.gen(function* () {
          for (const part of batches(plan.visitorDays, BATCH.rows))
            written.visitor_day += yield* single(insertVisitorDays(part))
        }),
      )
      yield* timed(
        'write daily statistics',
        Effect.gen(function* () {
          for (const part of batches(plan.stats, BATCH.rows))
            written.stat_daily += yield* single(upsertStats(part))
        }),
      )
    })
    if (options.apply && options.replace)
      yield* runReplace(
        transact(
          Effect.gen(function* () {
            // A retry of the transaction starts the counts again.
            for (const table of TARGET_TABLES) written[table] = 0
            Object.assign(deleted, yield* timed('delete', wipeAll))
            yield* writes
          }),
        ),
      )
    else if (options.apply) yield* writes
    const after = yield* run(countRows)

    const planCount: Record<TargetTable, number> = {
      room: plan.rooms.length,
      room_slug: plan.slugs.length,
      topic: plan.rounds.length,
      round: plan.rounds.length,
      round_vote: 0,
      visitor_day: plan.visitorDays.length,
      stat_daily: plan.stats.length,
    }
    const target = Object.fromEntries(
      TARGET_TABLES.map((table) => [
        table,
        {
          planned: planCount[table],
          written: written[table],
          before: before[table],
          after: after[table],
        },
      ]),
    ) as Record<TargetTable, TableCount>
    return {
      mode: options.apply ? 'apply' : 'dry-run',
      replace: options.replace,
      dump: options.dump.name ?? '',
      at: options.now.toISOString(),
      retainedFrom: retained,
      days: plan.days,
      source: data.read,
      estimationsNotVotes: data.notVotes,
      votesOffDeck: plan.offDeckVotes,
      target,
      deleted,
      skips: plan.skips.toSorted(
        (a, b) => a.table.localeCompare(b.table) || a.id - b.id || a.part.localeCompare(b.part),
      ),
      phases,
    } satisfies ImportReport
  })
}

/** Runs the import on its own pool of two, closed when it ends. Rejects with `ImportRefused`, `ReplaceRefused`, `DumpUnreadable` or a defect. */
export function runImport(options: ImportOptions): Promise<ImportReport> {
  const runtime = ManagedRuntime.make(databaseLayer({ url: options.databaseUrl, max: 2 }))
  return runtime.runPromise(importV1(options)).finally(() => runtime.dispose())
}

const pad = (value: string | number, width: number) => String(value).padStart(width)

/** The report as the command prints it: counts per source and target table, every skip with its reason, the phases. */
export function formatReport(report: ImportReport): string {
  // A skip of an address, not of a whole room or a round: a v1 link that leads to no v9 room of its own.
  const addresses = report.skips.filter((skip) => skip.part === 'number' || skip.part === 'name')
  const others = report.skips.filter((skip) => !addresses.includes(skip))
  const skipLine = (skip: Skip) => `  ${skip.table} ${skip.id} ${skip.part}: ${skip.reason}`
  const lines = [
    report.mode === 'apply'
      ? `v1 import: applied ${report.dump}`
      : `v1 import: dry run of ${report.dump}, nothing written (--apply writes)`,
    `days ${report.days === null ? 'none' : `${report.days.from} to ${report.days.to}`}; visitor_day from ${report.retainedFrom}`,
    '',
    `${'source'.padEnd(16)}${pad('rows', 10)}`,
    ...Object.entries(report.source).map(([table, rows]) => `${table.padEnd(16)}${pad(rows, 10)}`),
    `  of which estimations that were no vote: ${report.estimationsNotVotes}`,
    `  of which votes with a value off v1's deck, counted in no card: ${report.votesOffDeck}`,
    '',
    `${'target'.padEnd(16)}${pad('planned', 10)}${pad('written', 10)}${pad('before', 10)}${pad('after', 10)}`,
    ...TARGET_TABLES.map((table) => {
      const count = report.target[table]
      return `${table.padEnd(16)}${pad(count.planned, 10)}${pad(count.written, 10)}${pad(count.before, 10)}${pad(count.after, 10)}`
    }),
    ...(report.mode === 'apply' && report.replace
      ? [
          '',
          `${'deleted'.padEnd(16)}${pad('rows', 10)}`,
          ...WIPE_ORDER.map((table) => `${table.padEnd(16)}${pad(report.deleted[table], 10)}`),
        ]
      : []),
    '',
    `v1 addresses without a v9 room: ${addresses.length}`,
    ...addresses.map(skipLine),
    '',
    `other skips: ${others.length}`,
    ...others.map(skipLine),
    '',
    ...report.phases.map((phase) => `phase ${phase.phase}: ${phase.ms} ms`),
  ]
  return lines.join('\n')
}
