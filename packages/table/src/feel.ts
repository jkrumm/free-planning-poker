/**
 * What a change at the table sounds and feels like (`cuesBetween` of `@fpp/room-core/view`). Only a change the table has
 * watched counts: the first view it is given is where it starts, so a table that mounts into a revealed round plays
 * nothing, and the host's `quietUntil` swallows what a reconnect brings. Sound and haptics follow the person's
 * preferences here; what moves is the table's own business, except the one celebration, whose round this names.
 */
import type { View } from '@fpp/room-core/types'
import { cuesBetween, distribution, isConsensus } from '@fpp/room-core/view'
import { useEffect, useRef, useState } from 'react'
import type { Preferences, TableEffect } from './contract.ts'
import { hapticTick } from './haptics.ts'
import { CELEBRATE_AT, LANDS_AT } from './motion.ts'
import { playSound, unlockSound } from './sounds.ts'

const GESTURES = ['pointerup', 'click', 'keydown'] as const

/** Returns the round whose consensus is to be celebrated, once, or `null`. */
export function useFeel(
  view: View,
  effects: readonly TableEffect[],
  preferences: Preferences,
  /** No cue before this, on the clock of `now`. */
  quietUntil: number | null,
  now: number,
): string | null {
  const sounding = preferences.sound && !preferences.calm
  const vibrating = preferences.haptics === true && !preferences.calm
  const quiet = preferences.calm || preferences.reducedMotion
  const watched = useRef<{ view: View | null; seen: ReadonlySet<string> }>({
    view: null,
    seen: new Set(),
  })
  /** The round the ready cue has been said in: a vote taken back and given again says it no second time. */
  const readied = useRef<string | null>(null)
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  const [cheer, setCheer] = useState<string | null>(null)
  // Calm or reduced motion ends a celebration, and switching back does not bring it back.
  if (cheer !== null && quiet) setCheer(null)

  useEffect(() => {
    if (!sounding) return
    // Switching sound on is itself a gesture: take it, then every later one resumes a context the browser paused.
    if (navigator.userActivation?.isActive) unlockSound()
    for (const gesture of GESTURES) window.addEventListener(gesture, unlockSound, true)
    return () => {
      for (const gesture of GESTURES) window.removeEventListener(gesture, unlockSound, true)
    }
  }, [sounding])

  useEffect(() => {
    const { view: before, seen } = watched.current
    const cues = cuesBetween(before, view, effects, { now, quietUntil, seen })
    watched.current = { view, seen: new Set(effects.map((effect) => effect.id)) }
    const ready = cues.includes('ready') && readied.current !== view.activity.current
    if (ready) readied.current = view.activity.current
    for (const cue of cues) {
      // The last missing vote is heard as the ready cue alone.
      if ((cue === 'ready' && !ready) || (cue === 'voted' && ready)) continue
      if (cue === 'placed' && vibrating) hapticTick()
      // The chime comes with the confetti, once the cards are gathered; the decision's tone as its card lands.
      const after = quiet
        ? 0
        : cue === 'consensus'
          ? CELEBRATE_AT
          : cue === 'decided'
            ? LANDS_AT
            : 0
      if (sounding) playSound(cue, after / 1000)
      if (cue === 'consensus' && !quiet) setCheer(view.activity.current)
    }
  }, [view, effects, sounding, vibrating, quiet, quietUntil, now])

  const agreed = round?.state === 'revealed' && isConsensus(distribution(round.deck, round.votes))
  return cheer === round?.id && agreed && !quiet ? cheer : null
}
