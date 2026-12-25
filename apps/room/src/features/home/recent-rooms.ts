import type { RecentRoom } from '@fpp/room-client'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { type Live, liveOf, lookUp } from './lookup.ts'

/** How often the list asks again while it is on the page. */
const REFRESH_MS = 10_000
/** At most this many lookups at once: a long list is no burst on the server. */
const PARALLEL = 4

async function inParallel<T>(items: readonly T[], run: (item: T) => Promise<void>): Promise<void> {
  const queue = items.values()
  const worker = async () => {
    // Every worker takes from the one iterator, so each item runs once.
    for (const item of queue) await run(item)
  }
  await Promise.all(Array.from({ length: Math.min(PARALLEL, items.length) }, worker))
}

/**
 * The rooms this device remembers, pinned first and then by last visit, each with what its address answers now. Asked
 * when the list appears, every `REFRESH_MS` while the page is seen, and when it is seen or online again.
 */
export function useRecentRooms() {
  const env = useAppEnv()
  const [rooms, setRooms] = useState<readonly RecentRoom[]>(() => env.store.recent.list())
  const [live, setLive] = useState<ReadonlyMap<string, Live>>(() => new Map())

  useEffect(() => {
    const { timers, signals } = env.ports
    let stopped = false
    let running = false
    let hidden = false
    let timer: unknown = null
    const ask = async (room: RecentRoom) => {
      const answer = await lookUp(env, room.slug)
      if (stopped || answer === undefined) return
      const found = liveOf(answer, room.createdAt)
      if (found.kind === 'open' && found.name !== null && found.name !== room.name) {
        env.store.recent.update(room.slug, { name: found.name })
        setRooms(env.store.recent.list())
      }
      setLive((current) => new Map(current).set(room.slug, found))
    }
    const round = async () => {
      if (running) return
      running = true
      if (timer !== null) timers.clearTimeout(timer)
      await inParallel(env.store.recent.list(), ask)
      running = false
      if (!stopped && !hidden) timer = timers.setTimeout(() => void round(), REFRESH_MS)
    }
    const again = () => void round()
    // Before the first round: a tab opened in the background asks once and then waits to be seen.
    const offHidden = signals.onHidden(() => {
      hidden = true
      if (timer !== null) timers.clearTimeout(timer)
    })
    const offVisible = signals.onVisible(() => {
      hidden = false
      again()
    })
    again()
    const offOnline = signals.onOnline(again)
    return () => {
      stopped = true
      offHidden()
      offVisible()
      offOnline()
      if (timer !== null) timers.clearTimeout(timer)
    }
  }, [env])

  /** Reads the list again after a change to it. */
  const reload = () => setRooms(env.store.recent.list())
  return { rooms, live, reload }
}
