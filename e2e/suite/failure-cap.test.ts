/**
 * A red end-to-end or polish run outside CI (a step host is outside it) stops after its first failures: a broken stack fails each test after its own
 * timeout (60 s; 300 s in the polish suite), and with no cap a red run took the slot for 25 minutes (issue 7004). CI
 * reports every finding in one round, so there the cap is off.
 */
import { expect, test } from 'bun:test'

// Where a run can be: a checkout, CI, or a factory step host, whose container sets CI=true as well.
const WHERE = {
  checkout: { CI: undefined, FACTORY_STEP_CORES: undefined },
  ci: { CI: 'true', FACTORY_STEP_CORES: undefined },
  stepHost: { CI: 'true', FACTORY_STEP_CORES: '4' },
}

const configOf = (config: string, where: keyof typeof WHERE) => {
  const env: Record<string, string | undefined> = {
    ...process.env,
    E2E_BASE_URL: 'http://127.0.0.1:1',
    ...WHERE[where],
  }
  const run = Bun.spawnSync(
    [
      'bun',
      '-e',
      `const c = (await import(${JSON.stringify(config)})).default; console.log(JSON.stringify({ cap: c.maxFailures ?? 0, retries: c.retries ?? 0 }))`,
    ],
    { cwd: import.meta.dirname, env },
  )
  expect(run.exitCode, run.stderr.toString()).toBe(0)
  return JSON.parse(run.stdout.toString()) as { cap: number; retries: number }
}

for (const [config, most] of [
  ['./playwright.config.ts', 5],
  // A polish test may run 300 s: fewer of them.
  ['../polish/playwright.config.ts', 2],
] as const) {
  for (const where of ['checkout', 'stepHost'] as const)
    test(`${config} stops a red run on a ${where} after a few failures, each run once`, () => {
      const { cap, retries } = configOf(config, where)
      expect(cap).toBeGreaterThan(0)
      expect(cap).toBeLessThanOrEqual(most)
      expect(retries).toBe(0)
    })
  test(`${config} reports every failure in CI`, () => {
    expect(configOf(config, 'ci').cap).toBe(0)
  })
}
