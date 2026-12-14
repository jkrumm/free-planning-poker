// `make data-figures`: the shell of the yearly figures (apps/api/src/jobs/data-figures). Reads DATABASE_URL and the
// arguments, writes the figures file and prints what changed against the file it replaces.
import { parseArgs } from 'node:util'
import { dataFigures } from '../src/jobs/data-figures/command.ts'
import { changes, type FiguresFile } from '../src/jobs/data-figures/figures.ts'

const { values } = parseArgs({
  options: { out: { type: 'string' }, date: { type: 'string' } },
})
const databaseUrl = process.env['DATABASE_URL']
if (!databaseUrl) throw new Error('DATABASE_URL is required')
if (!values.out) throw new Error('--out <file.json> is required')
const date = values.date || new Date().toISOString().slice(0, 10)
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date is YYYY-MM-DD, not ${date}`)

const out = Bun.file(values.out)
const previous = (await out.exists()) ? ((await out.json()) as FiguresFile) : undefined
const next = await dataFigures({ databaseUrl, date })
await Bun.write(values.out, `${JSON.stringify(next, null, 2)}\n`)

console.log(`figures for ${next.period.from} to ${next.period.to} written to ${values.out}`)
if (previous !== undefined) {
  const lines = changes(previous, next)
  console.log(
    `against the figures of ${previous.generatedOn} (${previous.period.from} to ${previous.period.to}): ${lines.length === 0 ? 'no change' : `${lines.length} changed`}`,
  )
  for (const line of lines) console.log(`  ${line}`)
}
