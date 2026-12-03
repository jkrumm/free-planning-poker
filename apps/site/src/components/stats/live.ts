import { useEffect, useState } from 'react'
import { parseStats, type Stats } from './contract.ts'

/** Same origin as the page (invariant 1): the edge sends `/api/*` to the API. */
export const STATS_PATH = '/api/stats'
const TIMEOUT_MS = 10_000

let asked: Promise<Stats | undefined> | undefined

/** One request per page load, shared by the islands; undefined when the API is away or answers something else. */
function liveStats(): Promise<Stats | undefined> {
  asked ??= fetch(STATS_PATH, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then(async (response) => (response.ok ? parseStats(await response.json()) : undefined))
    .catch(() => undefined)
  return asked
}

/**
 * The snapshot's figures until the live ones arrive, and for good when they do not. An island is hydrated when it
 * scrolls into view (`client:visible`), so the request is made then.
 */
export function useStats<Slice extends Partial<Stats> & Pick<Stats, 'computedAt'>>(
  snapshot: Slice,
): Slice | Stats {
  const [figures, setFigures] = useState<Slice | Stats>(snapshot)
  useEffect(() => {
    let mounted = true
    const show = async () => {
      const live = await liveStats()
      if (mounted && live !== undefined) setFigures(live)
    }
    void show()
    return () => {
      mounted = false
    }
  }, [])
  return figures
}
