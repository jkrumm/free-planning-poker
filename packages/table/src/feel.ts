/**
 * What a change at the table sounds and feels like. Only a change the table has watched counts: the first view it is
 * given is where it starts, so a table that mounts into a revealed round, or comes back after a reconnect to the round
 * it already showed, plays nothing again. Sound and haptics follow the person's preferences here; what moves is the
 * table's own business, except the one celebration, whose round this names.
 */
import { useEffect, useRef, useState } from 'react'
import type { Preferences } from './contract.ts'
import { hapticTick } from './haptics.ts'
import { CELEBRATE_AT } from './motion.ts'
import { playSound, unlockSound } from './sounds.ts'

export type Moment = {
  readonly round: string
  readonly revealed: boolean
  /** Every card played is the same estimate. */
  readonly consensus: boolean
  readonly self: number
  readonly seats: readonly number[]
  /** The label of the viewer's own card in this round. */
  readonly own: string | null
  /** The ids of the pokes aimed at the viewer. */
  readonly pokes: readonly string[]
}

type Cue = 'placed' | 'reveal' | 'consensus' | 'poke' | 'joined'

function cuesOf(before: Moment, now: Moment): Cue[] {
  const cues: Cue[] = []
  const sameSeat = before.self === now.self
  if (sameSeat && now.seats.some((seat) => !before.seats.includes(seat))) cues.push('joined')
  if (now.pokes.some((id) => !before.pokes.includes(id))) cues.push('poke')
  if (before.round !== now.round) return cues
  if (!now.revealed && now.own !== null && now.own !== before.own) cues.push('placed')
  if (now.revealed && !before.revealed) {
    cues.push('reveal')
    if (now.consensus) cues.push('consensus')
  }
  return cues
}

const GESTURES = ['pointerup', 'click', 'keydown'] as const

/** Returns the round whose consensus is to be celebrated, once, or `null`. */
export function useFeel(moment: Moment, preferences: Preferences): string | null {
  const sounding = preferences.sound && !preferences.calm
  const vibrating = preferences.haptics === true && !preferences.calm
  const quiet = preferences.calm || preferences.reducedMotion
  const before = useRef(moment)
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
    const cues = cuesOf(before.current, moment)
    before.current = moment
    for (const cue of cues) {
      if (cue === 'placed' && vibrating) hapticTick()
      // The chime comes with the confetti, once the cards are gathered.
      if (sounding) playSound(cue, cue === 'consensus' && !quiet ? CELEBRATE_AT / 1000 : 0)
      if (cue === 'consensus' && !quiet) setCheer(moment.round)
    }
  }, [moment, sounding, vibrating, quiet])

  return cheer === moment.round && moment.consensus && !quiet ? cheer : null
}
