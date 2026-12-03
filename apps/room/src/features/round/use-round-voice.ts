import type { RoundView } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useEffect, useRef } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { spreadOf, type Voter } from './round.rules.ts'

/**
 * The live region's two lines of a round: how many have voted, and after the reveal the result. Nothing before the
 * reveal says anything about a value.
 */
export function useRoundVoice(round: RoundView, voters: readonly Voter[]) {
  const { t } = useLingui()
  const { announce } = useRoomContext()
  const players = voters.length
  const voted = voters.filter((voter) => voter.voted).length
  const progress = plural(players, { one: `${voted} of # voted`, other: `${voted} of # voted` })
  const spread = round.state === 'revealed' ? spreadOf(round) : null
  const low = spread?.low
  const high = spread?.high
  const result =
    spread === null
      ? t`Cards revealed. No estimates.`
      : low === high
        ? t`Cards revealed. Everyone played ${low}.`
        : t`Cards revealed. Spread from ${low} to ${high}.`
  const line = round.state === 'voting' ? progress : result
  // What is on screen when the page opens is not news.
  const said = useRef(line)
  useEffect(() => {
    if (said.current === line) return
    said.current = line
    announce(line)
  }, [line, announce])
  return progress
}

/** A poke aimed at this seat becomes a notice, once; a seat whose card is in needs none. */
export function usePoked(voters: readonly Voter[]) {
  const { t } = useLingui()
  const { state, view, showNotice } = useRoomContext()
  const seen = useRef(new Set<string>())
  useEffect(() => {
    if (view === null) return
    for (const effect of state.effects) {
      if (effect.type !== 'seat.poke' || seen.current.has(effect.id)) continue
      seen.current.add(effect.id)
      if (effect.payload.to !== view.self || effect.from === view.self) continue
      if (voters.some((voter) => voter.seat.index === view.self && voter.voted)) continue
      const name = view.seats.find((seat) => seat.index === effect.from)?.name
      showNotice(
        name === undefined
          ? t`Someone is waiting for your card`
          : t`${name} is waiting for your card`,
      )
    }
  }, [state.effects, view, voters, showNotice, t])
}
