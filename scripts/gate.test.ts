import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'

const gate = new URL('../.github/gate.sh', import.meta.url).pathname

type Result = 'success' | 'failure' | 'cancelled' | 'skipped'
type Needs = Record<string, { result: Result; outputs?: Record<string, string> }>

const JOBS = ['lanes', 'check', 'site', 'ui', 'e2e', 'polish']
const LANES = ['app', 'site', 'ui']

type Workflow = { jobs: Record<string, { needs?: string | string[]; if?: string }> }
const workflow = Bun.YAML.parse(
  await Bun.file(new URL('../.github/workflows/ci.yml', import.meta.url)).text(),
) as Workflow

/** The jobs of ci.yml a lane selects, each with the lane its `if` names. */
const laneJobs = [workflow.jobs.ci?.needs ?? []]
  .flat()
  .filter((job) => !['proven', 'lanes', 'check'].includes(job))
  .map((job) => {
    const { needs, if: condition = '' } = workflow.jobs[job] ?? {}
    const lane = /needs\.lanes\.outputs\.([a-z-]+) == 'true'/.exec(condition)?.[1] ?? ''
    return { job, lane, condition, needed: [needs ?? []].flat() }
  })

/** What `lanes` outputs: the named lanes say true, every other false. */
function said(...touched: string[]): Needs[string] {
  return {
    result: 'success',
    outputs: Object.fromEntries(LANES.map((lane) => [lane, String(touched.includes(lane))])),
  }
}

/** The `needs` of the `ci` job: every needed job with one result, then what a case changes. */
function needs(
  base: Result,
  over: Needs = {},
  proven: Needs['proven'] = { result: 'skipped', outputs: { run: '' } },
): Needs {
  const all: Needs = { proven }
  for (const job of JOBS) all[job] = { result: base }
  all.lanes = { ...said(...LANES), result: base }
  return { ...all, ...over }
}

function run(fixture: Needs): { code: number | null; out: string } {
  const out = spawnSync('bash', [gate], {
    env: { ...process.env, NEEDS: JSON.stringify(fixture) },
    encoding: 'utf8',
  })
  return { code: out.status, out: out.stdout }
}

const standing = { result: 'success', outputs: { run: '123' } } as const
const emptied = { result: 'success', outputs: { run: '' } } as const

describe('gate.sh on a pull request (proven is skipped)', () => {
  test('every job green is green', () => {
    expect(run(needs('success')).code).toBe(0)
  })

  test('lane jobs skipped because their lane was not touched are green', () => {
    const fixture = needs('success', {
      lanes: said('app'),
      site: { result: 'skipped' },
    })
    expect(run(fixture).code).toBe(0)
  })

  test('a change of lane app outside lane ui skips the job ui and stays green', () => {
    const fixture = needs('success', { lanes: said('app'), ui: { result: 'skipped' } })
    expect(run(fixture).code).toBe(0)
  })

  test('the jobs the fixtures name are the ones ci needs', () => {
    expect([workflow.jobs.ci?.needs ?? []].flat().toSorted()).toEqual(
      ['proven', ...JOBS].toSorted(),
    )
  })

  test('a job skipped although its lane said true is red', () => {
    for (const { job, lane } of laneJobs) {
      const fixture = needs('success', { lanes: said(lane), [job]: { result: 'skipped' } })
      expect({ job, code: run(fixture).code }).toEqual({ job, code: 1 })
    }
  })

  test('a job skipped while lanes said nothing about its lane is red', () => {
    const fixture = needs('success', {
      lanes: { result: 'success' },
      site: { result: 'skipped' },
    })
    expect(run(fixture).code).toBe(1)
  })

  // `proven` is skipped on a pull request, and an `if` without a status function is skipped with it (the implicit
  // success() reads the whole needs chain).
  test('every lane job of ci.yml runs on the results of what it needs, past a skipped proven', () => {
    expect(laneJobs.length).toBeGreaterThan(0)
    for (const { job, condition, needed } of laneJobs) {
      expect({ job, condition }).toEqual({
        job,
        condition: expect.stringContaining('!cancelled()'),
      })
      for (const need of needed) {
        expect({ job, condition }).toEqual({
          job,
          condition: expect.stringContaining(`needs.${need}.result == 'success'`),
        })
      }
    }
  })

  test('a failed or cancelled job is red', () => {
    expect(run(needs('success', { e2e: { result: 'failure' } })).code).toBe(1)
    expect(run(needs('success', { polish: { result: 'cancelled' } })).code).toBe(1)
  })

  test('a failed lanes is red, and so is a job skipped beside it', () => {
    const fixture = needs('skipped', { lanes: { result: 'failure' }, check: { result: 'success' } })
    expect(run(fixture).code).toBe(1)
  })

  test('check not succeeding is red', () => {
    expect(run(needs('success', { check: { result: 'skipped' } })).code).toBe(1)
  })
})

describe('gate.sh on a push to master', () => {
  test('a proven run with the matrix skipped is green', () => {
    expect(run(needs('skipped', {}, standing)).code).toBe(0)
  })

  test('a proven run is red when any job failed or was cancelled', () => {
    expect(run(needs('skipped', { check: { result: 'failure' } }, standing)).code).toBe(1)
    expect(run(needs('skipped', { lanes: { result: 'cancelled' } }, standing)).code).toBe(1)
  })

  test('a run output with a proven job that did not succeed does not stand', () => {
    const failed = { result: 'failure', outputs: { run: '123' } } as const
    expect(run(needs('skipped', {}, failed)).code).toBe(1)
    const skipped = { result: 'skipped', outputs: { run: '123' } } as const
    expect(run(needs('skipped', {}, skipped)).code).toBe(1)
  })

  test('an empty run output with check skipped is red', () => {
    expect(run(needs('skipped', { lanes: { result: 'success' } }, emptied)).code).toBe(1)
    expect(run(needs('skipped', {}, emptied)).code).toBe(1)
  })

  test('an empty run output holds the full rules: a green matrix is green', () => {
    expect(run(needs('success', {}, emptied)).code).toBe(0)
    expect(run(needs('success', { e2e: { result: 'failure' } }, emptied)).code).toBe(1)
  })

  test('a failed lanes is red', () => {
    expect(run(needs('success', { lanes: { result: 'failure' } }, emptied)).code).toBe(1)
  })

  test('a missing proven job changes nothing', () => {
    const fixture = needs('success')
    delete fixture.proven
    expect(run(fixture).code).toBe(0)
  })
})

const root = new URL('../', import.meta.url)

type Manifest = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

/** The directories of a workspace and of every workspace package it depends on; `@fpp/<directory>`. */
async function workspaceClosure(dir: string, seen = new Set<string>()): Promise<Set<string>> {
  seen.add(dir)
  const manifest = (await Bun.file(new URL(`${dir}/package.json`, root)).json()) as Manifest
  for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
    const next = name.startsWith('@fpp/') ? `packages/${name.slice('@fpp/'.length)}` : undefined
    if (next !== undefined && !seen.has(next)) await workspaceClosure(next, seen)
  }
  return seen
}

test('lane ui holds apps/room and exactly its workspace dependencies', async () => {
  const lanes = await Bun.file(new URL('.github/lanes', root)).text()
  const inputs = /^ui:(.*)$/m.exec(lanes)?.[1]?.trim().split(/\s+/) ?? []
  const workspaces = inputs.filter((path) => /^(apps|packages)\/[^/]+$/.test(path))
  expect(workspaces.toSorted()).toEqual([...(await workspaceClosure('apps/room'))].toSorted())
})
