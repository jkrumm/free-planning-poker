import { useEffect, useRef, useState } from 'react'
import type { Deck, View } from '@fpp/room-core/types'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { figuresOf, type Figures, type History, parseHistory } from './insights.rules.ts'

/**
 * How long after a reveal or a decision the panel asks again. The first wait lets a burst of events be one read; the
 * later ones are because the API stores a round behind the event the view comes from, so an early read can miss it
 * (the summary panel does the same).
 */
export const REREAD_MS = [500, 1500, 5000] as const

export type Failure = 'refused' | 'unavailable'

export type Insights =
  | { readonly phase: 'loading' }
  | { readonly phase: 'error'; readonly reason: Failure }
  | { readonly phase: 'empty' }
  | { readonly phase: 'ready'; readonly figures: Figures }

/**
 * What the history depends on, read from the view: the rounds revealed in it and the topics decided. It changes with
 * `poker.revealed` and `topic.decided`, and with nothing else, so it is the refresh's trigger.
 */
export function historyKey(view: View): string {
  const revealed = view.activity.rounds
    .filter((round) => round.state === 'revealed')
    .map((round) => round.id)
  const decided = view.topics.flatMap((topic) =>
    topic.final === null ? [] : [`${topic.id}:${topic.final.round}`],
  )
  return [...revealed, '|', ...decided].join(',')
}

/** The viewer's time zone: a session is a day on their clock. */
const hostZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

type Load =
  | { readonly kind: 'pending' }
  | { readonly kind: 'failed'; readonly reason: Failure }
  | { readonly kind: 'done'; readonly history: History }

function insightsOf(load: Load, timeZone: string, customDeck: Deck | undefined): Insights {
  if (load.kind === 'pending') return { phase: 'loading' }
  if (load.kind === 'failed') return { phase: 'error', reason: load.reason }
  if (load.history.rounds.length === 0) return { phase: 'empty' }
  return { phase: 'ready', figures: figuresOf(load.history, { timeZone, customDeck }) }
}

/**
 * `GET /api/rooms/:slug/topics` with the seat's secret, as v9-api-read serves it (docs/v9/ARCHITECTURE.md, HTTP API),
 * read again, debounced, after a reveal or a decision. A refresh that fails keeps the figures on show.
 */
export function useInsights(): { readonly insights: Insights; readonly retry: () => void } {
  const env = useAppEnv()
  const { slug, view } = useRoomContext()
  const [load, setLoad] = useState<Load>({ kind: 'pending' })
  const [attempt, setAttempt] = useState(0)
  const [zone] = useState(hostZone)
  const settled = useRef(false)
  // What starts a read: a change of the room's history, or a retry.
  const trigger = view === null ? null : `${historyKey(view)}#${attempt}`

  useEffect(() => {
    if (trigger === null) return
    let current = true
    const run = async () => {
      const token = env.store.seat.get(slug)
      if (token === null) {
        if (current) setLoad({ kind: 'failed', reason: 'refused' })
        return
      }
      try {
        const response = await env.fetch(`${env.origin}/api/rooms/${slug}/topics`, {
          method: 'GET',
          headers: { authorization: `Bearer ${token}` },
        })
        if (!current) return
        const history = response.status === 200 ? parseHistory(await response.json()) : null
        if (!current) return
        if (history !== null) {
          settled.current = true
          setLoad({ kind: 'done', history })
        } else if (!settled.current) {
          setLoad({
            kind: 'failed',
            reason: response.status === 401 || response.status === 403 ? 'refused' : 'unavailable',
          })
        }
      } catch {
        if (current && !settled.current) setLoad({ kind: 'failed', reason: 'unavailable' })
      }
    }
    // The first read at once; a later change of the room's history waits for the rest of its burst.
    if (!settled.current) {
      void run()
      return () => {
        current = false
      }
    }
    const handles = REREAD_MS.map((ms) => env.ports.timers.setTimeout(() => void run(), ms))
    return () => {
      current = false
      for (const handle of handles) env.ports.timers.clearTimeout(handle)
    }
  }, [env, slug, trigger])

  const deck = view?.room.settings.deck
  const customDeck = deck?.id === 'custom' ? deck : undefined
  const insights = insightsOf(load, zone, customDeck)

  const retry = () => {
    settled.current = false
    setLoad({ kind: 'pending' })
    setAttempt((count) => count + 1)
  }
  return { insights, retry }
}
