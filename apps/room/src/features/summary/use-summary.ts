import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { getSummary, type Summary } from './summary-api.ts'

/** Reads this long after a change: the route answers from what is stored, which trails the room's event. */
const REREAD_MS = [1500, 5000] as const

export type SummaryState =
  | { readonly phase: 'loading' }
  | { readonly phase: 'failed' }
  /** `read` names the read that answered, so a late answer to an earlier one is never taken for the latest. */
  | { readonly phase: 'ready'; readonly summary: Summary; readonly read: string }

/**
 * The room's summary from the API. It is read when a topic's state or final value, or the number of revealed rounds,
 * changes in the room's view, and again at each of `REREAD_MS`, because the round is stored behind the event the view
 * comes from. `reload` (the panel's Refresh) reads once more.
 */
export function useSummary(): { readonly state: SummaryState; readonly reload: () => void } {
  const env = useAppEnv()
  const { slug, view } = useRoomContext()
  const [state, setState] = useState<SummaryState>({ phase: 'loading' })
  const [again, setAgain] = useState(0)
  const room = view?.room.slug ?? null
  const read =
    view === null
      ? ''
      : [
          ...view.topics.map((topic) => `${topic.id}:${topic.state}:${topic.final?.label ?? ''}`),
          view.activity.rounds.filter((round) => round.state === 'revealed').length,
        ].join('|') + `#${again}`
  useEffect(() => {
    if (room === null) return
    let current = true
    const load = async () => {
      const outcome = await getSummary(env, { opened: slug, slug: room })
      if (current)
        setState(outcome.ok ? { phase: 'ready', summary: outcome.body, read } : { phase: 'failed' })
    }
    void load()
    const later = REREAD_MS.map((ms) => env.ports.timers.setTimeout(() => void load(), ms))
    return () => {
      current = false
      for (const handle of later) env.ports.timers.clearTimeout(handle)
    }
  }, [env, slug, room, read])
  return { state, reload: () => setAgain((count) => count + 1) }
}
