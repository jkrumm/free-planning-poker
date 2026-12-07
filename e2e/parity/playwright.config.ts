/**
 * The funnel's one browser session (make parity, e2e/parity/run.ts). No retry: a second session would be a second room.
 */
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  testMatch: 'funnel.e2e.ts',
  outputDir: '../../test-results/parity',
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [['line']],
  use: { baseURL: process.env['PARITY_BASE'], headless: true, locale: 'en-US' },
})
