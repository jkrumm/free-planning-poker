import { describe, expect, test } from 'bun:test'
import fixture from '../../../test/fixtures/stats.json'
import { parseStats, type Stats, type StatsHistory } from './contract.ts'
import { createLiveRead, createLiveStats, REFRESH_MS } from './live.ts'

const snapshot = parseStats(fixture) as Stats

/** A page with a clock that only `tick` moves and a tab that only `show` turns. */
function page() {
  const timers = new Map<number, () => void>()
  const visibility = new Set<() => void>()
  let timer = 0
  let asked = 0
  const document = {
    hidden: false,
    addEventListener: (_: 'visibilitychange', listener: () => void) => visibility.add(listener),
    removeEventListener: (_: 'visibilitychange', listener: () => void) =>
      visibility.delete(listener),
  }
  const live = createLiveStats({
    ask: async () => {
      asked += 1
      return { ...snapshot, tablesOpen: asked }
    },
    document,
    every: (run, ms) => {
      expect(ms).toBe(REFRESH_MS)
      timers.set((timer += 1), run)
      const id = timer
      return () => timers.delete(id)
    },
  })
  return {
    live,
    timers,
    visibility,
    asked: () => asked,
    tick: () => {
      for (const run of timers.values()) run()
    },
    show: (visible: boolean) => {
      document.hidden = !visible
      for (const listener of visibility) listener()
    },
  }
}

describe('live figures', () => {
  test('the islands share one request and one timer, every 30 s', async () => {
    const { live, timers, asked, tick } = page()
    live.subscribe(() => {})
    live.subscribe(() => {})
    expect(REFRESH_MS).toBe(30_000)
    expect([asked(), timers.size]).toEqual([1, 1])
    tick()
    await Promise.resolve()
    expect(asked()).toBe(2)
    expect(live.read()?.tablesOpen).toBe(2)
  })

  test('a hidden tab asks nothing, and asks again when it is shown', () => {
    const { live, timers, asked, show } = page()
    live.subscribe(() => {})
    show(false)
    expect(timers.size).toBe(0)
    show(true)
    expect([asked(), timers.size]).toEqual([2, 1])
  })

  test('the last island to leave takes the timer with it', () => {
    const { live, timers, visibility } = page()
    const first = live.subscribe(() => {})
    const second = live.subscribe(() => {})
    first()
    expect(timers.size).toBe(1)
    second()
    expect([timers.size, visibility.size]).toEqual([0, 0])
  })

  test('an answer that fails keeps the figures shown', async () => {
    const answers = [snapshot, undefined]
    let tick = () => {}
    const live = createLiveStats({
      ask: async () => answers.shift(),
      document: { hidden: false, addEventListener: () => {}, removeEventListener: () => {} },
      every: (run) => {
        tick = run
        return () => {}
      },
    })
    live.subscribe(() => {})
    await Promise.resolve()
    tick()
    await Promise.resolve()
    expect(live.read()).toEqual(snapshot)
  })
})

describe('a series read once', () => {
  const history: StatsHistory = {
    version: 1,
    computedAt: '2026-12-15T04:00:00.000Z',
    days: {
      from: '2024-01-19',
      rounds: [1],
      votes: [3],
      estimatorsNew: [2],
      roomsCreated: [1],
      estimatorsReturned: [0],
      roomsReturned: [0],
      estimatorsReturning30d: [0],
      roomsReturning30d: [0],
    },
    weeks: { from: '2024-01-15', estimatorsWtd: [2], estimatorsWtdReturning: [0] },
    months: { from: '2024-01', size: [2], cohorts: [] },
  }

  test('the islands share one request, made when the first one subscribes, and none after it', async () => {
    let asked = 0
    const live = createLiveRead({
      ask: async () => {
        asked += 1
        return history
      },
    })
    expect(live.read().status).toBe('loading')
    live.subscribe(() => {})
    live.subscribe(() => {})
    expect(asked).toBe(1)
    await Promise.resolve()
    await Promise.resolve()
    expect(live.read()).toEqual({ status: 'ready', data: history })
    live.subscribe(() => {})
    expect(asked).toBe(1)
  })

  test('a failed read is an error until retry, which asks once more', async () => {
    const answers = [undefined, history]
    let asked = 0
    const live = createLiveRead({ ask: async () => answers[asked++] })
    live.retry()
    expect(asked).toBe(0)
    live.subscribe(() => {})
    await Promise.resolve()
    await Promise.resolve()
    expect(live.read().status).toBe('error')
    live.retry()
    expect(live.read().status).toBe('loading')
    await Promise.resolve()
    await Promise.resolve()
    expect([asked, live.read().status]).toEqual([2, 'ready'])
  })
})
