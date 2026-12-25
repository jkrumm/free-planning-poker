/**
 * A red interface run stops after its first failures in the test and update modes (the shots mode writes every case's PNG): a broken mount or a changed header fails each case
 * after its 30 s timeout, and the update and screenshot modes ran all of them (maxFailures 0), 20 minutes of a slot a
 * time (docs/development.md, Interface tests). The mode is read once when paths.ts loads, so each mode is a process.
 */
import { expect, test } from 'bun:test'

const capOf = (mode: string): number | undefined => {
  const run = Bun.spawnSync(
    [
      'bun',
      '-e',
      `console.log(JSON.stringify((await import('./playwright.config.ts')).default.maxFailures))`,
    ],
    { cwd: import.meta.dirname, env: { ...process.env, UI_MODE: mode } },
  )
  expect(run.exitCode, run.stderr.toString()).toBe(0)
  return JSON.parse(run.stdout.toString())
}

test('the shots mode writes every case, a red one included', () => {
  expect(capOf('shots')).toBe(0)
})

for (const mode of ['test', 'update'])
  test(`the ${mode} mode stops after a few failed cases`, () => {
    const cap = capOf(mode)
    expect(cap).toBeGreaterThan(0)
    expect(cap).toBeLessThanOrEqual(10)
  })

// The sweep (the cases with no screenshot) waits for green screenshot cases wherever a lead waits for the run.
const sweepWaitsFor = (mode: string, env: Record<string, string | undefined>): string[] => {
  const run = Bun.spawnSync(
    [
      'bun',
      '-e',
      `console.log(JSON.stringify((await import('./playwright.config.ts')).default.projects[1].dependencies))`,
    ],
    {
      cwd: import.meta.dirname,
      env: { ...process.env, UI_SHARD: undefined, ...env, UI_MODE: mode },
    },
  )
  expect(run.exitCode, run.stderr.toString()).toBe(0)
  return JSON.parse(run.stdout.toString())
}

for (const mode of ['test', 'update'])
  test(`a red ${mode} run outside CI does not start the sweep`, () => {
    expect(sweepWaitsFor(mode, { CI: undefined, FACTORY_STEP_CORES: undefined })).toEqual(['shots'])
    expect(sweepWaitsFor(mode, { CI: 'true', FACTORY_STEP_CORES: '4' })).toEqual(['shots'])
    expect(sweepWaitsFor(mode, { CI: 'true', FACTORY_STEP_CORES: undefined })).toEqual([])
  })
