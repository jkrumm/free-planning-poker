/** Where a run reads and writes, from apps/room; run.ts copies the written ones out of the container. */
import { resolve } from 'node:path'

const app = resolve(import.meta.dirname, '../..')

export const DIST_DIR = resolve(app, 'test/ui/dist')
/** The PNGs of a run and their index; git-ignored. */
export const SHOTS_DIR = resolve(app, 'ui-shots')
/** Playwright's own output: the actual and diff images of a failed comparison; git-ignored. */
export const RESULTS_DIR = resolve(app, 'ui-results/run')

export type Mode = 'test' | 'shots' | 'update'
export const MODE: Mode =
  process.env['UI_MODE'] === 'shots' || process.env['UI_MODE'] === 'update'
    ? process.env['UI_MODE']
    : 'test'
