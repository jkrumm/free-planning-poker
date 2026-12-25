/**
 * The interface harness (docs/development.md, Interface tests): Chromium over the built harness page, inside the pinned
 * Playwright image (Makefile, UI_IMAGE). Started by `make ui-test`, `ui-shots` and `ui-shots-update`, never directly:
 * a screenshot taken on a host renders other fonts.
 */
import { defineConfig } from '@playwright/test'
import { MODE, RESULTS_DIR } from './paths.ts'

const junit = process.env['FACTORY_JUNIT_DIR']
// run.ts sets the container's memory ceiling here (FACTORY_STEP_MEM_MIB; a step host sets it too). Two Chromium workers reached 2.15 GiB
// in the incident of 2026-12-04; one worker peaked at 990 MiB over the whole suite (2026-12-05), so a ceiling below 1536 MiB gets one.
const stepMemory = Number(process.env['FACTORY_STEP_MEM_MIB'] ?? Infinity)
// CI's job ui names its own count (UI_WORKERS): its runner has memory for one 1280 MiB share per worker, which run.ts gives the container.
const asked = Number(process.env['UI_WORKERS'] || 0)
// CI's job ui is split over two runners: UI_SHARD=<index>/<total> runs that part of the cases, and the parts are the whole set.
const part = process.env['UI_SHARD'] || undefined
const shard = part?.match(/^([1-9]\d*)\/([1-9]\d*)$/)
if (part !== undefined && (!shard || Number(shard[1]) > Number(shard[2])))
  throw new Error(`UI_SHARD=${part}: unset or <index>/<total>`)
const MAX_FAILURES = 10
// A comparison or an update off CI (a factory step host, which sets CI=true too, is off it) starts the sweep (the cases with no
// screenshot) only when the screenshot cases are green: a red run is mostly a changed baseline or a broken mount, and both show
// in that first part. CI runs both whatever the first says: one round, every finding. A shard never waits: Playwright runs a
// project another depends on whole in every shard.
const ci = !!process.env['CI'] && !process.env['FACTORY_STEP_CORES']
const sweepAfterShots = MODE !== 'shots' && !ci && !shard

export default defineConfig({
  testDir: '.',
  // A pattern or the screenshot mode runs the two files that hold screenshot cases alone; the helpers' checks belong to the whole run.
  testMatch: MODE === 'shots' || process.env['STATES'] ? ['room.ui.ts', 'result.ui.ts'] : '*.ui.ts',
  outputDir: RESULTS_DIR,
  snapshotPathTemplate: '{testDir}/baselines/{arg}{ext}',
  // 'changed' leaves a baseline that still passes its comparison as it is.
  updateSnapshots: MODE === 'update' ? 'changed' : 'none',
  workers: asked || (stepMemory < 1536 ? 1 : 2),
  projects: [
    { name: 'shots', grepInvert: /@sweep/ },
    { name: 'sweep', grep: /@sweep/, dependencies: sweepAfterShots ? ['shots'] : [] },
  ],
  fullyParallel: true,
  shard: shard ? { current: Number(shard[1]), total: Number(shard[2]) } : null,
  // A whole run takes minutes on a loaded host, and a red one is the same minutes: a broken mount fails every case after its
  // 30 s timeout, and a changed header turns every baseline red. After this many failures the rest cannot tell the lead more
  // (ui-shots-update rewrites the baselines, and the first failures name the cause), so the run stops and reports the cases it did not reach.
  // The update mode too: it writes what differs and passes, so a failure there is a real fault (a mount, an axe or contrast check), and a run past
  // it cost 20 slot-minutes of timeouts (issue 7004). Not the screenshot mode: it promises the PNG of every case, a red one included.
  maxFailures: MODE === 'shots' ? 0 : MAX_FAILURES,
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
    // Partial raster redraws only the changed part of a tile, and the anti-aliased pixels of a corner under it came out a
    // step or two apart between runs of one build (room--kick--1280--dark, 3 of 40).
    launchOptions: { args: ['--disable-partial-raster'] },
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
  },
})
