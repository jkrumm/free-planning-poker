/**
 * The statistics the build writes into `/analytics` (docs/v9/UX.md, Insights). In order: the answer of the API of the
 * build's target (`FPP_STATS_URL`), else the snapshot the live page already serves (`FPP_STATS_SNAPSHOT_URL`, the
 * `/analytics.json` an earlier build wrote), else the committed seed, a real answer of one day. Every one carries its
 * `computedAt`, which the page prints, so an old figure is shown as old and none is invented.
 */
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseStats, type Stats } from '../components/stats/contract.ts'
import seed from '../data/stats.seed.json'

/** The beta host until the cutover, for both targets: production is v1 and has no `/api/stats`. */
export const defaultStatsUrl = 'https://next.free-planning-poker.com/api/stats'
export const defaultSnapshotUrl = 'https://next.free-planning-poker.com/analytics.json'
const TIMEOUT_MS = 10_000

export type SnapshotSource = 'api' | 'live-page' | 'seed'
export type Snapshot = { stats: Stats; source: SnapshotSource }

type Fetch = (url: string, init: RequestInit) => Promise<Response>

/** An address with `http(s):` is fetched; anything else is a file, relative to the site's folder (the fixture builds). */
async function readAnswer(address: string, fetcher: Fetch): Promise<Stats | undefined> {
  try {
    if (!/^https?:/.test(address))
      return parseStats(JSON.parse(await readFile(resolve(address), 'utf8')))
    const response = await fetcher(address, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    return response.ok ? parseStats(await response.json()) : undefined
  } catch {
    return undefined
  }
}

export async function resolveSnapshot(args: {
  statsUrl: string
  snapshotUrl: string
  fetcher: Fetch
}): Promise<Snapshot> {
  const fromApi = await readAnswer(args.statsUrl, args.fetcher)
  if (fromApi !== undefined) return { stats: fromApi, source: 'api' }
  const fromPage = await readAnswer(args.snapshotUrl, args.fetcher)
  if (fromPage !== undefined) return { stats: fromPage, source: 'live-page' }
  const fromSeed = parseStats(seed)
  if (fromSeed === undefined) throw new Error('src/data/stats.seed.json is not a stats answer')
  return { stats: fromSeed, source: 'seed' }
}

let built: Promise<Snapshot> | undefined

/** The one snapshot of this build: the page and `/analytics.json` write the same figures. */
export function buildSnapshot(): Promise<Snapshot> {
  built ??= resolveSnapshot({
    statsUrl: process.env.FPP_STATS_URL || defaultStatsUrl,
    snapshotUrl: process.env.FPP_STATS_SNAPSHOT_URL || defaultSnapshotUrl,
    fetcher: fetch,
  }).then((snapshot) => {
    console.log(`statistics snapshot: ${snapshot.source}, computed ${snapshot.stats.computedAt}`)
    return snapshot
  })
  return built
}
