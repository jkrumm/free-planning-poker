/**
 * The end-to-end suite (docs/v9/ARCHITECTURE.md, Testing): Playwright drives one browser context per seat against a
 * running stack, the image users self-host. Started by `make e2e` (the stack and the run, in a slot) or, in CI, by
 * `bun e2e/suite/run.ts`; `make e2e-beta` runs the tests tagged @smoke against another base URL. The bundled headless
 * shell, never an installed Chrome (rules/browser.md): a context per seat is a memory figure, and the shell is the
 * smaller build.
 */
import { defineConfig } from '@playwright/test'

const base = process.env['E2E_BASE_URL'] ?? ''
if (!/^https?:\/\/[^/]+\/?$/.test(base))
  throw new Error(
    'E2E_BASE_URL names no host: run make e2e (or make e2e-beta E2E_BASE_URL=<origin>)',
  )
// The suite creates rooms and takes seats: never against the production host (v1 runs there until the cutover).
if (/^https?:\/\/(www\.)?free-planning-poker\.com\/?$/.test(base))
  throw new Error('the end-to-end suite never runs against production')

// Every pull request runs Chromium. The night adds Playwright's WebKit, the engine of an iPhone's browser (nightly.yml).
const engine = process.env['E2E_BROWSER'] ?? 'chromium'
if (engine !== 'chromium' && engine !== 'webkit')
  throw new Error(`E2E_BROWSER is "chromium" or "webkit", got "${engine}"`)

const junit = process.env['FACTORY_JUNIT_DIR']
// A factory step host sets CI=true too, but a lead waits for that run as for one here (the Makefile's CI_RUN).
const ci = process.env['CI'] !== undefined && process.env['FACTORY_STEP_CORES'] === undefined

export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.ts',
  outputDir: './test-results',
  // Every test makes its own room, so tests share nothing but the stack. Workers are a memory figure: each holds one
  // browser, and a test holds one context per seat (rules/browser.md).
  fullyParallel: true,
  workers: Number(process.env['E2E_WORKERS'] ?? 2),
  // The failed first attempt keeps its trace; the one retry says whether it failed twice. failOnFlakyTests keeps a test
  // that needed it red. No flake is tolerated.
  retries: ci ? 1 : 0,
  failOnFlakyTests: true,
  // Off CI a red run stops after a few failures: a broken stack fails each test at its own timeout (60 s here; the polish suite
  // runs longer ones and stops sooner), and the tests after the fifth tell the lead nothing the first did not. CI reports every
  // finding in one round.
  maxFailures: ci ? 0 : 5,
  forbidOnly: true,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: './playwright-report', open: 'never' }],
    ...(junit === undefined ? [] : [['junit', { outputFile: `${junit}/e2e.xml` }] as const]),
  ],
  use: {
    baseURL: base,
    browserName: engine,
    headless: true,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'light',
    trace: 'retain-on-first-failure',
  },
  // restart.e2e.ts replaces the API (in image mode: a second compose project and a replaced container), and Docker's
  // network changes make Chrome fail an in-flight navigation of any other test with ERR_NETWORK_CHANGED. It runs alone,
  // after the tests that share the suite's stack.
  projects: [
    { name: engine, testIgnore: /restart\.e2e\.ts$/ },
    { name: 'restart', testMatch: /restart\.e2e\.ts$/, dependencies: [engine] },
  ],
})
