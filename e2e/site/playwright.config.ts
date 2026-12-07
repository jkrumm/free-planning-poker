/**
 * The statistics page and the landing page in a browser (`make site-browser`, after `make site`): which scripts load
 * when, what the islands show, and the landing page's ways in. The bundled headless shell, never an installed Chrome.
 */
import { defineConfig } from '@playwright/test'

const junit = process.env['FACTORY_JUNIT_DIR']

export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.ts',
  outputDir: '.playwright',
  fullyParallel: true,
  workers: 2,
  retries: 0,
  forbidOnly: true,
  reporter:
    junit === undefined
      ? [['list']]
      : [['list'], ['junit', { outputFile: `${junit}/site-browser.xml` }]],
  use: { headless: true, locale: 'en-US', timezoneId: 'UTC', colorScheme: 'light' },
})
