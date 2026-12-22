import { useSyncExternalStore } from 'react'
import type { Phase } from 'basalt-ui/cards'
import { shotState } from 'basalt-ui/data'
import {
  parseStats,
  parseStatsHistory,
  parseTraffic,
  type Stats,
  type StatsHistory,
  type Traffic,
} from './contract.ts'

/** Same origin as the page (invariant 1): the edge sends `/api/*` to the API. */
const STATS_PATH = '/api/stats'
const HISTORY_PATH = '/api/stats/history'
const TRAFFIC_PATH = '/api/stats/traffic?days=365'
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

/** What an island knows of a series it reads in the browser: the build holds none of it. */
export type Read<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' }

const LOADING = { status: 'loading' } as const
const FAILED = { status: 'error' } as const

/**
 * A series read once when the first island subscribes: it changes by a day at most, so it has no timer and no refresh. A
 * failed read is an error state until `retry` asks again.
 */
export function createLiveRead<T>({ ask }: { ask: () => Promise<T | undefined> }) {
  const listeners = new Set<() => void>()
  let state: Read<T> = LOADING
  let asking = false

  const load = async () => {
    asking = true
    const data = await ask()
    asking = false
    state = data === undefined ? FAILED : { status: 'ready', data }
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

const askFor =
  <T>(path: string, parse: (value: unknown) => T | undefined) =>
  () =>
    fetch(path, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      .then(async (response) => (response.ok ? parse(await response.json()) : undefined))
      .catch(() => undefined)

const history = createLiveRead({ ask: askFor(HISTORY_PATH, parseStatsHistory) })
const traffic = createLiveRead({ ask: askFor(TRAFFIC_PATH, parseTraffic) })

/** A read as it is, or in the state a `basalt-ui shot` run asks for. */
function shown<T>(state: Read<T>): Read<T> {
  // The first render is the build's loading card, or React finds another page than the one it hydrates.
  if (state.status === 'loading') return state
  const { data, isPending, isError } = shotState({
    data: state.status === 'ready' ? state.data : undefined,
    isPending: false,
    isError: state.status === 'error',
    error: null as unknown,
  })
  if (isError) return FAILED
  return isPending || data === undefined ? LOADING : { status: 'ready', data }
}

/** The history, loading until the answer arrives: the build and the first render are always loading. */
export function useHistory(): { state: Read<StatsHistory>; retry: () => void } {
  const state = useSyncExternalStore<Read<StatsHistory>>(
    history.subscribe,
    history.read,
    () => LOADING,
  )
  return { state: shown(state), retry: history.retry }
}

/** Who visited in the last 12 months, read as the history is. */
export function useTraffic(): { state: Read<Traffic>; retry: () => void } {
  const state = useSyncExternalStore<Read<Traffic>>(traffic.subscribe, traffic.read, () => LOADING)
  return { state: shown(state), retry: traffic.retry }
}

/** The phase of a card that draws a series: `message` is its line when the read failed. */
export function phaseOf(state: Read<unknown>, retry: () => void, message: string): Phase {
  if (state.status === 'error') return { tag: 'error', retry, message }
  return state.status
}
