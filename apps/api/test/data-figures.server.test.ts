// make data-figures against the fixture database writes the committed fixture figures, byte for byte.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SQL } from 'bun'
import { startTestDatabase, type TestDatabase } from 'basalt-server/test'
import { createDb, runMigrations } from '../src/db/client.ts'
import type { FiguresFile } from '../src/jobs/data-figures/figures.ts'

const root = new URL('../../..', import.meta.url).pathname
const fixture = (name: string) => new URL(`./data-figures/${name}`, import.meta.url).pathname

let cluster: TestDatabase
let folder: string

beforeAll(async () => {
  cluster = await startTestDatabase()
  folder = await mkdtemp(join(tmpdir(), 'fpp-data-figures-'))
  const client = createDb({ url: cluster.url, max: 1 })
  await runMigrations(client.db, new URL('../drizzle', import.meta.url).pathname)
  await client.close()
  const seed = new SQL(cluster.url, { max: 1 })
  await seed.unsafe(await Bun.file(fixture('seed.sql')).text())
  await seed.end()
}, 60_000)

afterAll(async () => {
  await cluster?.stop()
  await rm(folder, { recursive: true, force: true })
})

async function make(out: string): Promise<string> {
  const run = Bun.spawn(
    ['make', '--no-print-directory', 'data-figures', 'DATE=2026-06-15', `DATA_OUT=${out}`],
    {
      cwd: root,
      env: { ...process.env, DATABASE_URL: cluster.url },
      stdout: 'pipe',
      stderr: 'pipe',
    },
  )
  const [text, errors, code] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ])
  expect({ code, errors: code === 0 ? '' : errors }).toEqual({ code: 0, errors: '' })
  return text
}

describe('make data-figures', () => {
  test('reproduces the committed fixture figures exactly, and a rerun prints no change', async () => {
    const out = join(folder, 'figures.json')
    await make(out)
    if (process.env.UPDATE_DATA_FIGURES === '1')
      await Bun.write(fixture('figures.json'), await Bun.file(out).text())
    expect(await Bun.file(out).text()).toBe(await Bun.file(fixture('figures.json')).text())
    expect(await make(out)).toContain('no change')
  }, 60_000)

  test('a cell under the minimum is written without a number, and a rerun names what changed', async () => {
    const written = (await Bun.file(fixture('figures.json')).json()) as FiguresFile
    const cellsOf = (id: string) => written.figures.find((figure) => figure.id === id)?.cells ?? []
    // Ten voters: 40 rounds. Seven voters: 150 rounds, but of 3 rooms. Two voters is the smallest showable, hidden
    // with them so that subtraction from the total gives no single cell.
    expect(cellsOf('consensus-by-voters').filter((cell) => 'suppressed' in cell)).toEqual([
      { series: '', cell: '2', suppressed: true },
      { series: '', cell: '7-9', suppressed: true },
      { series: '', cell: '10+', suppressed: true },
    ])
    const out = join(folder, 'changed.json')
    const [first, ...rest] = written.figures
    if (first === undefined) throw new Error('the fixture holds no figure')
    await Bun.write(
      out,
      JSON.stringify({ ...written, figures: [{ ...first, cells: [] }, ...rest] }),
    )
    expect(await make(out)).toContain('consensus all: absent -> ')
  }, 60_000)
})
