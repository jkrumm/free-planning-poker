/**
 * No test file of the unit tier takes more than 3 s (docs/development.md, Check tiers). Reads the JUnit file of the
 * unit step, where bun writes one suite per file, and runs a file over its limit once more alone: on a shared host a
 * run is two to three times slower, a slow test is slow both times.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { availableParallelism, loadavg, tmpdir } from 'node:os'
import { join } from 'node:path'

const LIMIT_SECONDS = 3
/** GitHub's 4-core runner took 2.5 to 3 times as long as the mini for the same files (2026-12-08). */
const CI_SLACK = 3
/** The unit step's `UNIT_TIMEOUT_MS` (Makefile), for the run alone. */
const TIMEOUT_MS = 30000

/**
 * Files over the limit that stay in the tier, each with its ceiling in seconds, measured on the mini on 2026-12-08 at load
 * average 9 to 13: the slowest run of the file alone, rounded up, because that run is what decides. A ceiling only goes
 * down, and an entry goes when its file is under the limit.
 */
export const EXEMPT: Readonly<Record<string, number>> = {
  // Renders every scenario of the table. The row that brings it under 3 s is not drafted yet.
  'packages/table/src/table.test.tsx': 5,
}

/**
 * How much slower than on a quiet mini this host may be, which every limit is multiplied by: a run alone is still slow
 * when other leads' work holds half as many processes as there are cores. Twice the load per core, because the red runs
 * of 2026-12-09 (load 9 to 13 on 12 cores) were over 3 s alone, where the load per core alone gave a factor of 1.0 to 1.1.
 */
export const hostSlack = (host: { ci: boolean; load: number; cores: number }): number =>
  host.ci ? CI_SLACK : Math.max(1, (2 * host.load) / host.cores)

export type FileTime = { readonly file: string; readonly seconds: number }

/** The suites that are files (bun names such a suite after its file; a describe block's has a name of its own). */
export const parseJunit = (xml: string): FileTime[] =>
  [...xml.matchAll(/<testsuite name="([^"]*)" file="\1"[^>]*? time="([\d.]+)"/g)].map((match) => ({
    file: match[1] as string,
    seconds: Number(match[2]),
  }))

export type Check = {
  readonly xml: string
  readonly exempt: Readonly<Record<string, number>>
  /** `hostSlack` of the host that ran the tier. */
  readonly slack: number
  /** The file's seconds in a run of its own; undefined when that run failed. */
  readonly rerun: (file: string) => number | undefined
}

/** One line per file over its limit in both runs; empty when the tier is within its limits. */
export function checkTimes({ xml, exempt, slack, rerun }: Check): string[] {
  const files = parseJunit(xml)
  if (files.length === 0) return ['the report names no test file']
  return files.flatMap(({ file, seconds }) => {
    const base = exempt[file] ?? LIMIT_SECONDS
    const limit = base * slack
    if (seconds <= limit) return []
    const stated =
      slack > 1 ? `limit ${base} s, × ${slack.toFixed(1)} on this host` : `limit ${base} s`
    const alone = rerun(file)
    if (alone === undefined)
      return [`${file}: ${seconds.toFixed(1)} s (${stated}), and its run alone failed`]
    return alone <= limit ? [] : [`${file}: ${alone.toFixed(1)} s (${stated})`]
  })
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
  // and says nothing of its own speed, so no limit of seconds binds there; the mini and CI hold it (project.yaml steps.check-fast).
  if (process.env['FACTORY_STEP_CORES'] !== undefined) {
    console.log('unit-times: skipped on a step host, the limits are held on the mini and in CI')
    process.exit(0)
  }
  const slack = hostSlack({
    ci: process.env['CI'] !== undefined,
    load: loadavg()[0] ?? 0,
    cores: availableParallelism(),
  })
  const failures = checkTimes({
    xml: readFileSync(path, 'utf8'),
    exempt: EXEMPT,
    slack,
    rerun: runAlone,
  })
  for (const failure of failures) console.error(failure)
  if (failures.length > 0) process.exit(1)
}
