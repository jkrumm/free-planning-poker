/**
 * The interface harness (docs/development.md, Interface tests): Chromium over the built harness page, inside the pinned
 * Playwright image (Makefile, UI_IMAGE). Started by `make ui-test`, `ui-shots` and `ui-shots-update`, never directly:
 * a screenshot taken on a host renders other fonts.
 */
import { defineConfig } from '@playwright/test'
import { MODE, RESULTS_DIR } from './paths.ts'

const junit = process.env['FACTORY_JUNIT_DIR']
// A step host caps the container (FACTORY_STEP_MEM_MIB); two Chromium workers peak at about 1.0 GiB, so a smaller ceiling gets one.
const stepMemory = Number(process.env['FACTORY_STEP_MEM_MIB'] ?? Infinity)

export default defineConfig({
  testDir: '.',
  testMatch: '*.ui.ts',
  outputDir: RESULTS_DIR,
  snapshotPathTemplate: '{testDir}/baselines/{arg}{ext}',
  updateSnapshots: MODE === 'update' ? 'all' : 'none',
  // A pattern or the screenshot mode runs the cases alone; the helpers' own tests belong to the whole run.
  testIgnore: MODE === 'shots' || process.env['STATES'] ? 'checks.ui.ts' : [],
  workers: stepMemory < 1536 ? 1 : 2,
  fullyParallel: true,
  retries: 0,
  timeout: 30_000,
  forbidOnly: true,
  reporter:
    junit === undefined || junit === ''
      ? [['list']]
      : [['list'], ['junit', { outputFile: `${junit}/ui-${MODE}.xml` }]],
  globalSetup: './setup.ts',
  use: {
    headless: true,
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
  },
})
