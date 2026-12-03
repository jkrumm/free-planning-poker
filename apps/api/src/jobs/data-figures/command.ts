/**
 * Runs every query of `queries/` against one database and answers the figures file. One read-only transaction at
 * repeatable read: it can run against production and every figure sees the same rows.
 */
import { SQL } from 'bun'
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

export async function dataFigures(args: {
  readonly databaseUrl: string
  /** The day of the run, `YYYY-MM-DD`. */
  readonly date: string
}): Promise<FiguresFile> {
  const period = periodBefore(args.date)
  const queries = await Promise.all(
    FIGURES.map(async (spec) => {
      const text = await Bun.file(new URL(`./queries/${spec.id}.sql`, import.meta.url)).text()
      const sha256 = new Bun.CryptoHasher('sha256').update(text).digest('hex')
      return { spec, text, sha256 }
    }),
  )
  const client = new SQL(args.databaseUrl, { max: 1 })
  try {
    const figures = await client.begin('isolation level repeatable read read only', async (tx) => {
      const answered: Figure[] = []
      for (const { spec, text, sha256 } of queries) {
        const params = spec.span === 'period' ? [period.from, period.until] : [period.until]
        // oxlint-disable-next-line no-await-in-loop -- one connection, one transaction: the queries run in turn
        const rows = (await tx.unsafe(text, params)) as RawRow[]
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
    })
    return {
      version: 1,
      generatedOn: args.date,
      period: { from: period.from, to: period.to },
      minimum: MINIMUM,
      figures,
    }
  } finally {
    await client.end()
  }
}
