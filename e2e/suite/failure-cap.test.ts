/**
 * A red end-to-end or polish run off CI stops after its first failures: a broken stack fails each test after its own
 * timeout (60 s; 300 s in the polish suite), and with no cap a red run took the slot for 25 minutes (issue 7004). CI
 * reports every finding in one round, so there the cap is off.
 */
import { expect, test } from 'bun:test'

const capOf = (config: string, ci: boolean): number | undefined => {
  const env: Record<string, string | undefined> = {
    ...process.env,
    E2E_BASE_URL: 'http://127.0.0.1:1',
    CI: ci ? '1' : undefined,
  }
  const run = Bun.spawnSync(
    [
      'bun',
      '-e',
      `console.log(JSON.stringify((await import(${JSON.stringify(config)})).default.maxFailures ?? null))`,
    ],
    { cwd: import.meta.dirname, env },
  )
  expect(run.exitCode, run.stderr.toString()).toBe(0)
  return JSON.parse(run.stdout.toString()) ?? undefined
}

for (const config of ['./playwright.config.ts', '../polish/playwright.config.ts']) {
  test(`${config} stops a red run off CI after a few failures`, () => {
    const cap = capOf(config, false)
    expect(cap).toBeGreaterThan(0)
    expect(cap).toBeLessThanOrEqual(5)
  })
  test(`${config} reports every failure in CI`, () => {
    expect(capOf(config, true) ?? 0).toBe(0)
  })
}
