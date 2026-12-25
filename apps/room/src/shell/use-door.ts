import { parseSlug } from '@fpp/room-core/types'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { type Live, liveOf, lookUp } from '../features/home/lookup.ts'

/** How often the join screen asks again who is there. */
const REFRESH_MS = 10_000

/** How long the first answer may take before the screen says that there is none; a later one still counts. */
const SILENT_MS = 3_000

/**
 * What stands behind an address, to a device that has no seat there yet: `asking` until the first answer, `silent` while
 * the server gives none (a refusal, a failure, or nothing at all). Of a locked room it says that it is locked and nothing
 * else (docs/v9/UX.md, A locked room).
 */
export type Door =
  | Live
  | { readonly kind: 'asking' }
  | { readonly kind: 'silent' }
  | { readonly kind: 'released'; readonly name: string | null }

/**
 * Asks what the address answers, again while the page is seen and when the device is back online; never for `null`.
 * Once the person takes a seat (`asks` false) it asks no more, and the last answer stays.
 */
export function useDoor(slug: string | null, asks: boolean): Door {
  const env = useAppEnv()
  // No room can have such an address, so there is nothing to ask.
  const impossible = slug !== null && parseSlug(slug) === undefined
  const [answer, setAnswer] = useState<{ readonly slug: string; readonly door: Door } | null>(null)
  useEffect(() => {
    if (slug === null || impossible || !asks) return
    const { timers, signals } = env.ports
    let stopped = false
    let hidden = false
    let timer: unknown = null
    const rest = () => {
      if (timer !== null) timers.clearTimeout(timer)
    }
    const ask = async () => {
      rest()
      const found = await lookUp(env, slug)
      if (stopped) return
      const door = doorOf(found, env.store.recent.get(slug)?.createdAt ?? null)
      // One failed question takes no answer back: a locked room keeps its password field.
      setAnswer((last) => (door.kind === 'silent' && last?.slug === slug ? last : { slug, door }))
      rest()
      if (!hidden) timer = timers.setTimeout(() => void ask(), REFRESH_MS)
    }
    // Before the first question: a tab opened in the background hears at once that it is hidden.
    const offHidden = signals.onHidden(() => {
      hidden = true
      rest()
    })
    const offVisible = signals.onVisible(() => {
      hidden = false
      void ask()
    })
    void ask()
    const unanswered = timers.setTimeout(
      () => setAnswer((last) => (last?.slug === slug ? last : { slug, door: { kind: 'silent' } })),
      SILENT_MS,
    )
    const off = signals.onOnline(() => void ask())
    return () => {
      stopped = true
      off()
      offHidden()
      offVisible()
      timers.clearTimeout(unanswered)
      rest()
    }
  }, [env, slug, impossible, asks])
  if (impossible) return { kind: 'free' }
  return answer !== null && answer.slug === slug ? answer.door : { kind: 'asking' }
}

function doorOf(found: Awaited<ReturnType<typeof lookUp>>, remembered: number | null): Door {
  if (found === undefined) return { kind: 'silent' }
  const live = liveOf(found, remembered)
  if (live.kind === 'open' && found.kind === 'room' && found.released === true && !live.people)
    return { kind: 'released', name: live.name }
  return live
}
