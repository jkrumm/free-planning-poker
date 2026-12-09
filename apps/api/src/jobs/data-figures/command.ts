/**
 * Runs every query of `queries/` against one database and answers the figures file. One read-only transaction at
 * repeatable read (the connection's defaults, set in its startup packet): it can run against production and every figure
 * sees the same rows.
 */
import { Transactions } from 'basalt-server/effect'
import { databaseLayer } from 'basalt-server/effect/db'
import * as Effect from 'effect/Effect'
import * as ManagedRuntime from 'effect/ManagedRuntime'
import * as SqlClient from 'effect/sql/SqlClient'
import {
  type Figure,
  FIGURES,
  type FiguresFile,
  MINIMUM,
  periodBefore,
  publishSeries,
  type QueryRow,
} from './figures.ts'

const QUERIES = 'apps/api/src/jobs/data-figures/queries'

type RawRow = Record<'series' | 'cell', string> &
  Record<'count' | 'total' | 'rooms' | 'value', unknown> & { first_day?: string }

const toRow = (raw: RawRow): QueryRow => ({
  series: raw.series,
  cell: raw.cell,
  count: Number(raw.count),
  total: Number(raw.total),
  rooms: Number(raw.rooms),
  value: raw.value === null ? null : Number(raw.value),
})

/** The figures file, read on a pool of one whose every transaction is read-only at repeatable read. */
const figuresOf = (args: { readonly date: string }) =>
  Effect.gen(function* () {
    const period = periodBefore(args.date)
    const queries = yield* Effect.forEach(FIGURES, (spec) =>
      Effect.promise(() =>
        Bun.file(new URL(`./queries/${spec.id}.sql`, import.meta.url))
          .text()
          .then((text) => ({
            spec,
            text,
            sha256: new Bun.CryptoHasher('sha256').update(text).digest('hex'),
          })),
      ),
    )
    const sql = yield* SqlClient.SqlClient
    const transactions = yield* Transactions
    const figures = yield* transactions.run(
      Effect.gen(function* () {
        const answered: Figure[] = []
        for (const { spec, text, sha256 } of queries) {
          const params = spec.span === 'period' ? [period.from, period.until] : [period.until]
          const rows = yield* sql.unsafe<RawRow>(text, params)
          const since = rows.flatMap((row) => row.first_day ?? []).toSorted()[0]
          answered.push({
            id: spec.id,
            query: `${QUERIES}/${spec.id}.sql`,
            sha256,
            measure: spec.measure,
            span: {
              from: spec.span === 'period' ? period.from : (since ?? period.from),
              to: period.to,
            },
            cells: publishSeries(rows.map(toRow), spec.partition),
          })
        }
        return answered
      }),
    )
    return {
      version: 1,
      generatedOn: args.date,
      period: { from: period.from, to: period.to },
      minimum: MINIMUM,
      figures,
    } satisfies FiguresFile
  })

export function dataFigures(args: {
  readonly databaseUrl: string
  /** The day of the run, `YYYY-MM-DD`. */
  readonly date: string
}): Promise<FiguresFile> {
  const runtime = ManagedRuntime.make(
    databaseLayer({
      url: args.databaseUrl,
      max: 1,
      applicationName: 'fpp-data-figures',
      startupParameters: {
        default_transaction_isolation: 'repeatable read',
        default_transaction_read_only: 'on',
      },
    }),
  )
  return runtime.runPromise(figuresOf(args)).finally(() => runtime.dispose())
}
