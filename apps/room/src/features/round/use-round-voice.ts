import type { RoundView } from '@fpp/room-core/types'
import {
  activeTopicOf,
  distribution,
  isConsensus,
  noticesBetween,
  summarize,
  type Voter,
} from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { createFormat } from 'basalt-ui'
import { useEffect, useRef } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { tableView } from '../../own-view.ts'
import { useRoomContext } from '../../shell/room-context.tsx'
import { tableEffects, tableMessages } from '../../table-entry.ts'

const ONE_DECIMAL = { maximumFractionDigits: 1 }

/** The count of votes is said at most this often, and at once when the last one is in. */
const PROGRESS_MS = 3_000

/**
 * What the room's live region says of a round: how many have voted, the countdown, the outcome, the decision and the
 * next topic, one line each. Nothing before the reveal says anything about a value.
 */
export function useRoundVoice(round: RoundView, voters: readonly Voter[]) {
  const { t, i18n } = useLingui()
  const { announce, view } = useRoomContext()
  const { timers } = useAppEnv().ports
  const words = tableMessages(i18n.locale)
  const players = voters.length
  const voted = voters.filter((voter) => voter.voted).length
  const progress = plural(players, { one: `${voted} of # voted`, other: `${voted} of # voted` })
  const voting = round.state === 'voting'
  const topic = view === null ? undefined : activeTopicOf(view)

  const summary = voting ? null : summarize(round)
  const low = summary?.ends?.low
  const high = summary?.ends?.high
  const mean = summary?.average ?? null
  const average =
    mean === null ? null : createFormat({ locale: words.locale }).number(mean, ONE_DECIMAL)
  // Everybody played only when every voter has a card, and the room's own rule of consensus agrees: one estimate beside a `?` or a break, or a seat that never voted, is not everybody's.
  const agreed = !voting && voted === players && isConsensus(distribution(round.deck, round.votes))
  const result =
    summary === null
      ? null
      : summary.ends === null
        ? t`Cards revealed. No estimates.`
        : agreed
          ? t`Cards revealed. Everyone played ${low}.`
          : low === high
            ? t`Cards revealed. Every estimate is ${low}.`
            : average === null
              ? t`Cards revealed. Spread from ${low} to ${high}.`
              : t`Cards revealed. Spread from ${low} to ${high}, average ${average}.`
  const final = topic?.final?.round === round.id ? topic.final.label : null
  const decision = final === null ? null : words.decided(final)
  const countdown =
    round.countdown === null || view === null
      ? null
      : words.countdown(view.room.settings.revealCountdown)
  const title = topic?.title ?? null
  const newTopic = title === null || title === '' ? t`New topic.` : t`New topic: ${title}`

  // What is on screen when the page opens is not news.
  const heard = useRef({
    topic: topic?.id,
    progress,
    progressAt: -PROGRESS_MS,
    revealed: voting ? null : round.id,
    decided: final === null ? null : round.id,
    counting: countdown !== null,
  })
  const topicId = topic?.id
  useEffect(() => {
    const was = heard.current
    // Between the old topic's end and the next one's start a room has none for an event or two.
    if (topicId === undefined || was.topic === topicId) return
    was.topic = topicId
    // The new topic says that nobody has voted on it.
    was.progress = progress
    announce(newTopic)
  }, [topicId, progress, newTopic, announce])
  useEffect(() => {
    const was = heard.current
    if (!voting || was.progress === progress) return
    const say = () => {
      was.progress = progress
      was.progressAt = timers.now()
      announce(progress)
    }
    const wait = voted === players ? 0 : was.progressAt + PROGRESS_MS - timers.now()
    if (wait <= 0) return say()
    const handle = timers.setTimeout(say, wait)
    return () => timers.clearTimeout(handle)
  }, [voting, progress, voted, players, timers, announce])
  useEffect(() => {
    const was = heard.current
    if (was.counting === (countdown !== null)) return
    was.counting = countdown !== null
    if (countdown !== null) announce(countdown)
  }, [countdown, announce])
  useEffect(() => {
    const was = heard.current
    if (result === null || was.revealed === round.id) return
    was.revealed = round.id
    announce(result)
  }, [result, round.id, announce])
  useEffect(() => {
    const was = heard.current
    if (decision === null || was.decided === round.id) return
    was.decided = round.id
    announce(decision)
  }, [decision, round.id, announce])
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
