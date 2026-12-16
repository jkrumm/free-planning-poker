import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'

const gate = new URL('../.github/gate.sh', import.meta.url).pathname

type Result = 'success' | 'failure' | 'cancelled' | 'skipped'
type Needs = Record<string, { result: Result; outputs?: Record<string, string> }>

const JOBS = ['lanes', 'check', 'site', 'arena', 'ui', 'image', 'e2e', 'polish', 'lab-room']

/** The `needs` of the `ci` job: every needed job with one result, then what a case changes. */
function needs(
  base: Result,
  over: Needs = {},
  proven: Needs['proven'] = { result: 'skipped', outputs: { run: '' } },
): Needs {
  const all: Needs = { proven }
  for (const job of JOBS) all[job] = { result: base }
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
    const fixture = needs('success', { site: { result: 'skipped' }, arena: { result: 'skipped' } })
    expect(run(fixture).code).toBe(0)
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
