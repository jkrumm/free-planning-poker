import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { restamp, type PageDates } from '../src/lib/page-dates.ts'
import { pageSources } from '../src/lib/page-sources.ts'

// Restamps src/data/page-dates.json: a page whose words changed since its hash gets the time of this run.
const file = fileURLToPath(new URL('../src/data/page-dates.json', import.meta.url))
const previous = JSON.parse(await readFile(file, 'utf8').catch(() => '{}')) as PageDates
const next = restamp(previous, await pageSources(), new Date().toISOString())
await writeFile(file, `${JSON.stringify(next, null, 2)}\n`)
const moved = Object.keys(next).filter((path) => next[path]?.hash !== previous[path]?.hash)
console.log(
  `page-dates: ${moved.length === 0 ? 'nothing changed' : `restamped ${moved.join(' ')}`}`,
)
