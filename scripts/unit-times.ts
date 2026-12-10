/**
 * No test file of the unit tier takes more than 40 ms per test of it, or 3 s where that is more (docs/development.md,
 * Budgets). Reads the JUnit file of the unit
 * step, where bun writes one suite per file. In CI a file over its limit fails the step when it is over the limit once
 * more alone. Outside CI (the mini, where the load of other leads' work moves every run) the step prints the slowest
 * files with their limits and exits 0.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** What a small file may take whatever it holds: its imports and its DOM cost the same with one test as with fifty. */
const FLOOR_SECONDS = 3
/** The slowest file of 2026-12-09, `packages/table/src/table.test.tsx`: 5.44 s for 138 tests, 39 ms each, rounded up. */
const MS_PER_TEST = 40
/** GitHub's 4-core runner took 2.5 to 3 times as long as the mini for the same files (2026-12-08). */
const CI_SLACK = 3
/** The unit step's `UNIT_TIMEOUT_MS` (Makefile), for the run alone. */
const TIMEOUT_MS = 30000
/** How many files the report names outside CI. */
const SLOWEST = 5

/**
 * Files over the limit that stay in the tier, each with its ceiling in seconds, measured on the mini on 2026-12-08 at load
 * average 9 to 13: the slowest run of the file alone, rounded up, because that run is what decides. A ceiling only goes
 * down, and an entry goes when its file is under the limit.
 */
export const EXEMPT: Readonly<Record<string, number>> = {}

const limitOf = (exempt: Readonly<Record<string, number>>, { file, tests }: FileTime): number =>
  exempt[file] ?? Math.max(FLOOR_SECONDS, (tests * MS_PER_TEST) / 1000)

export type FileTime = { readonly file: string; readonly seconds: number; readonly tests: number }

/** The suites that are files (bun names such a suite after its file; a describe block's has a name of its own). */
export const parseJunit = (xml: string): FileTime[] =>
  [...xml.matchAll(/<testsuite name="([^"]*)" file="\1" tests="(\d+)"[^>]*? time="([\d.]+)"/g)].map(
    (match) => ({
      file: match[1] as string,
      tests: Number(match[2]),
      seconds: Number(match[3]),
    }),
  )

export type Check = {
  readonly xml: string
  readonly exempt: Readonly<Record<string, number>>
  /** CI_SLACK in CI, 1 where the limits are not multiplied. */
  readonly slack: number
  /** The file's seconds in a run of its own; undefined when that run failed. */
  readonly rerun: (file: string) => number | undefined
}

/** One line per file over its limit in both runs; empty when the tier is within its limits. */
export function checkTimes({ xml, exempt, slack, rerun }: Check): string[] {
  const files = parseJunit(xml)
  if (files.length === 0) return ['the report names no test file']
  return files.flatMap((time) => {
    const { file, seconds } = time
    const base = limitOf(exempt, time)
    const limit = base * slack
    if (seconds <= limit) return []
    const stated = slack > 1 ? `limit ${base} s, × ${slack} in CI` : `limit ${base} s`
    const alone = rerun(file)
    if (alone === undefined)
      return [`${file}: ${seconds.toFixed(1)} s (${stated}), and its run alone failed`]
    return alone <= limit ? [] : [`${file}: ${alone.toFixed(1)} s (${stated})`]
  })
}

/** The slowest files, slowest first, each with its limit: what a host outside CI reports. */
export function slowest(
  xml: string,
  exempt: Readonly<Record<string, number>>,
  count = SLOWEST,
): string[] {
  const files = parseJunit(xml)
  if (files.length === 0) return ['the report names no test file']
  return files
    .toSorted((a, b) => b.seconds - a.seconds)
    .slice(0, count)
    .map((time) => `${time.seconds.toFixed(1)} s  ${time.file} (limit ${limitOf(exempt, time)} s)`)
}

function runAlone(file: string): number | undefined {
  console.log(`unit-times: ${file} is over its limit, running it alone`)
  const dir = mkdtempSync(join(tmpdir(), 'fpp-unit-times-'))
  try {
    const report = join(dir, 'alone.xml')
    const run = Bun.spawnSync(
      [
        process.execPath,
        'test',
        `--timeout=${TIMEOUT_MS}`,
        '--reporter=junit',
        `--reporter-outfile=${report}`,
        `./${file}`,
      ],
      { cwd: join(import.meta.dir, '..'), stdout: 'inherit', stderr: 'inherit' },
    )
    if (run.exitCode !== 0) return undefined
    const seconds = parseJunit(readFileSync(report, 'utf8'))[0]?.seconds
    console.log(`unit-times: ${file} took ${seconds?.toFixed(1)} s alone`)
    return seconds
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

if (import.meta.main) {
  const path = process.argv[2]
  if (path === undefined) {
    console.error('usage: bun scripts/unit-times.ts <junit.xml>')
    process.exit(2)
  }
  // A step host (the factory sets FACTORY_STEP_CORES there) is 4 to 9 times slower than the mini for one test file's CPU work
  // and says nothing of its own speed, so no limit of seconds binds there; CI holds it (project.yaml steps.check-fast).
  if (process.env['FACTORY_STEP_CORES'] !== undefined) {
    console.log('unit-times: skipped on a step host, the limits are held in CI')
    process.exit(0)
  }
  const xml = readFileSync(path, 'utf8')
  if (process.env['CI'] === undefined) {
    console.log(
      `unit-times: the ${SLOWEST} slowest files, with their limits (CI fails over the limit)`,
    )
    for (const line of slowest(xml, EXEMPT)) console.log(line)
    process.exit(0)
  }
  const failures = checkTimes({ xml, exempt: EXEMPT, slack: CI_SLACK, rerun: runAlone })
  for (const failure of failures) console.error(failure)
  if (failures.length > 0) process.exit(1)
}
