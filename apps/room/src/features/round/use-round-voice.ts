import type { RoundView } from '@fpp/room-core/types'
import {
  distribution,
  isConsensus,
  noticesBetween,
  summarize,
  type Voter,
} from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useEffect, useRef } from 'react'
import { tableView } from '../../own-view.ts'
import { useRoomContext } from '../../shell/room-context.tsx'
import { tableEffects } from '../../table-entry.ts'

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
  const spread = round.state === 'revealed' ? summarize(round).ends : null
  const low = spread?.low
  const high = spread?.high
  // Everybody played only when every voter has a card, and the room's own rule of consensus agrees: one estimate beside a `?` or a break, or a seat that never voted, is not everybody's.
  const agreed =
    spread !== null && voted === players && isConsensus(distribution(round.deck, round.votes))
  const result =
    spread === null
      ? t`Cards revealed. No estimates.`
      : agreed
        ? t`Cards revealed. Everyone played ${low}.`
        : low === high
          ? t`Cards revealed. Every estimate is ${low}.`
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
export function usePoked() {
  const { t } = useLingui()
  const { state, view, showNotice } = useRoomContext()
  const seen = useRef(new Set<string>())
  useEffect(() => {
    if (view === null) return
    const effects = tableEffects(state.effects)
    const shown = tableView(view, state.ownVote)
    // The same view twice: only the pokes are news here. No quiet time, so the clock is not read.
    const notices = noticesBetween(shown, shown, effects, {
      now: 0,
      quietUntil: null,
      seen: seen.current,
    })
    for (const effect of effects) seen.current.add(effect.id)
    for (const notice of notices) {
      if (notice.kind !== 'poked') continue
      const name = notice.from
      showNotice(
        name === null ? t`Someone is waiting for your card` : t`${name} is waiting for your card`,
      )
    }
  }, [state.effects, state.ownVote, view, showNotice, t])
}
