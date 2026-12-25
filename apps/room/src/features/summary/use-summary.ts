import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { getSummary, type Summary } from './summary-api.ts'

/** Reads this long after a change: the route answers from what is stored, which trails the room's event. */
const REREAD_MS = [1500, 5000] as const

export type SummaryState =
  | { readonly phase: 'loading' }
  | { readonly phase: 'failed' }
  /** `failed`: a Refresh the person pressed got no summary, so the one shown is the last that did. */
  | { readonly phase: 'ready'; readonly summary: Summary; readonly failed: boolean }

/**
 * The room's summary from the API. It is read when a topic's state, final value, title or link, or the number of
 * revealed rounds, changes in the room's view, and again at each of `REREAD_MS`, because the round is stored behind the
 * event the view comes from. With a summary shown, a change waits for those later reads: the seat's reads per minute are
 * shared with the export. `reload` (the panel's Refresh) reads at once. Only the read started last is applied, and a
 * summary once shown stays when a later read fails.
 */
export function useSummary(): { readonly state: SummaryState; readonly reload: () => void } {
  const env = useAppEnv()
  const { slug, view } = useRoomContext()
  const [state, setState] = useState<SummaryState>({ phase: 'loading' })
  const [again, setAgain] = useState(0)
  const latest = useRef(0)
  const answered = useRef(again)
  /** A Refresh whose answer is still to come. */
  const pressed = useRef(false)
  const shown = useRef(false)
  const room = view?.room.slug ?? null
  const changes =
    view === null
      ? ''
      : JSON.stringify([
          view.topics.map(({ id, state, final, title, url }) => [
            id,
            state,
            final?.label,
            title,
            url,
          ]),
          view.activity.rounds.filter((round) => round.state === 'revealed').length,
        ])
  useEffect(() => {
    if (room === null || changes === '') return
    const refresh = again !== answered.current
    answered.current = again
    if (refresh) pressed.current = true
    const load = async () => {
      latest.current += 1
      const mine = latest.current
      const outcome = await getSummary(env, { opened: slug, slug: room })
      if (mine !== latest.current) return
      const asked = pressed.current
      pressed.current = false
      if (outcome.ok) {
        shown.current = true
        setState({ phase: 'ready', summary: outcome.body, failed: false })
        return
      }
      setState((last) =>
        last.phase === 'ready' ? { ...last, failed: last.failed || asked } : { phase: 'failed' },
      )
    }
    if (refresh || !shown.current) void load()
    const later = REREAD_MS.map((ms) => env.ports.timers.setTimeout(() => void load(), ms))
    return () => {
      for (const handle of later) env.ports.timers.clearTimeout(handle)
    }
  }, [env, slug, room, changes, again])
  return { state, reload: () => setAgain((count) => count + 1) }
}
