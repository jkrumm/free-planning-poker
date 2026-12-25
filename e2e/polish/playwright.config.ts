/**
 * The polish suite (docs/v9/evidence/room-polish.md): the arena's scenarios in the real room, measured. It runs against
 * the stack of e2e/suite/run.ts (`make e2e-polish`) and shares the end-to-end suite's settings. `POLISH=full` is the
 * nightly matrix; anything else is the subset every pull request runs.
 */
import { defineConfig } from '@playwright/test'
import suite from '../suite/playwright.config.ts'

export default defineConfig({
  ...suite,
  testDir: '.',
  outputDir: './test-results',
  // A scenario of the full matrix is 32 screens, each with axe.
  timeout: 300_000,
  // Outside CI a red run stops after two: five tests at this timeout are a whole 30-minute slot.
  maxFailures: suite.maxFailures === 0 ? 0 : 2,
  // An action that finds nothing fails on its own, long before the test's time is up.
  use: { ...suite.use, actionTimeout: 15_000 },
  projects: [
    { name: 'polish', testIgnore: /frames\.e2e\.ts$/ },
    {
      // Frame times need the machine to themselves: after the others, never beside them.
      name: 'frames',
      testMatch: /frames\.e2e\.ts$/,
      dependencies: ['polish'],
      fullyParallel: false,
    },
  ],
})
