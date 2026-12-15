import { useSyncExternalStore } from 'react'
import { parseStats, parseStatsHistory, type Stats, type StatsHistory } from './contract.ts'

/** Same origin as the page (invariant 1): the edge sends `/api/*` to the API. */
const STATS_PATH = '/api/stats'
const HISTORY_PATH = '/api/stats/history'
const TIMEOUT_MS = 10_000
export const REFRESH_MS = 30_000

/** The part of `document` that says whether someone can see the page. */
type Tab = {
  readonly hidden: boolean
  addEventListener: (type: 'visibilitychange', listener: () => void) => void
  removeEventListener: (type: 'visibilitychange', listener: () => void) => void
}

type Ports = {
  /** The API's figures, or undefined when it is away or answers something else. */
  ask: () => Promise<Stats | undefined>
  document: Tab
  /** Runs `run` every `ms` until the returned function is called. */
  every: (run: () => void, ms: number) => () => void
}

/**
 * The live figures, shared by the islands: one request when the first one subscribes, then one every 30 s while the page
 * is visible. An answer that fails keeps the last one.
 */
export function createLiveStats({ ask, document, every }: Ports) {
  const listeners = new Set<() => void>()
  let latest: Stats | undefined
  let stopTimer: (() => void) | undefined

  const refresh = async () => {
    const answer = await ask()
    if (answer === undefined) return
    latest = answer
    for (const listener of listeners) listener()
  }
  const stop = () => {
    stopTimer?.()
    stopTimer = undefined
  }
  const start = () => {
    if (document.hidden) return
    void refresh()
    stopTimer = every(() => void refresh(), REFRESH_MS)
  }
  const onVisibility = () => {
    stop()
    start()
  }

  return {
    read: () => latest,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      if (listeners.size === 1) {
        document.addEventListener('visibilitychange', onVisibility)
        start()
      }
      return () => {
        listeners.delete(listener)
        if (listeners.size > 0) return
        document.removeEventListener('visibilitychange', onVisibility)
        stop()
      }
    },
  }
}

// `document` is read when called: the build renders the islands without one.
const live = createLiveStats({
  ask: () =>
    fetch(STATS_PATH, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      .then(async (response) => (response.ok ? parseStats(await response.json()) : undefined))
      .catch(() => undefined),
  document: {
    get hidden() {
      return document.hidden
    },
    addEventListener: (type, listener) => document.addEventListener(type, listener),
    removeEventListener: (type, listener) => document.removeEventListener(type, listener),
  },
  every: (run, ms) => {
    const timer = setInterval(run, ms)
    return () => clearInterval(timer)
  },
})

/**
 * The snapshot's figures until the live ones arrive, and for good when they do not. An island is hydrated when it
 * scrolls into view (`client:visible`), so the first request is made then.
 */
export function useStats<Slice extends Partial<Stats> & Pick<Stats, 'computedAt'>>(
  snapshot: Slice,
): Slice | Stats {
  return useSyncExternalStore<Slice | Stats>(
    live.subscribe,
    () => live.read() ?? snapshot,
    () => snapshot,
  )
}

export type HistoryState =
  | { status: 'loading' }
  | { status: 'ready'; history: StatsHistory }
  | { status: 'error' }

const LOADING: HistoryState = { status: 'loading' }
const FAILED: HistoryState = { status: 'error' }

/**
 * The daily history, read once when the first island subscribes: it changes by a day at most, so it has no timer and no
 * refresh. A failed read is an error state until `retry` asks again.
 */
export function createLiveHistory({ ask }: { ask: () => Promise<StatsHistory | undefined> }) {
  const listeners = new Set<() => void>()
  let state: HistoryState = LOADING
  let asking = false

  const load = async () => {
    asking = true
    const history = await ask()
    asking = false
    state = history === undefined ? FAILED : { status: 'ready', history }
    for (const listener of listeners) listener()
  }

  return {
    read: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      if (state === LOADING && !asking) void load()
      return () => void listeners.delete(listener)
    },
    retry: () => {
      if (state !== FAILED) return
      state = LOADING
      for (const listener of listeners) listener()
      void load()
    },
  }
}

const history = createLiveHistory({
  ask: () =>
    fetch(HISTORY_PATH, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      .then(async (response) =>
        response.ok ? parseStatsHistory(await response.json()) : undefined,
      )
      .catch(() => undefined),
})

/** The history, loading until the answer arrives: the build and the first render are always loading. */
export function useHistory(): { state: HistoryState; retry: () => void } {
  const state = useSyncExternalStore<HistoryState>(history.subscribe, history.read, () => LOADING)
  return { state, retry: history.retry }
}
