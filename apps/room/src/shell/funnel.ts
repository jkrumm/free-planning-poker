/**
 * The room's Umami events, sent by the client that saw them happen (docs/v9/ARCHITECTURE.md, Measurement). Each carries
 * the activity and a bucket or a flag, never a vote value, a name or a slug: `track` takes only what the registry in
 * `@fpp/telemetry/umami` lists, which is the content policy (rule `telemetry.md`).
 */
import { track } from '@fpp/telemetry/browser'
import { bucketOf, UMAMI_EVENT } from '@fpp/telemetry/umami'
import type { Command, RoundId, View } from '@fpp/room-core/types'
import { distribution, isConsensus } from '@fpp/room-core/view'

export type Funnel = {
  /** A command of this seat and whether the room accepted it. */
  readonly command: (command: Command, accepted: boolean) => void
  /** The seat's view as it is now; `null` before the room has sent one. */
  readonly view: (view: View | null) => void
}

/**
 * One per room and page load: `room_joined` and `vote_cast` are sent once whatever the connection does.
 * `round_finished` is sent by every seat that voted, when its view shows the result, however the round was revealed;
 * a round that was already over when the page first saw the room is none of this page's. `table_filled` comes from a
 * seat that found itself alone, once, when a second one sits down.
 */
export function createFunnel(): Funnel {
  let joined = false
  let voted = false
  let alone = false
  let finished = 0
  const over = new Set<RoundId>()

  const castVote = () => {
    if (voted) return
    voted = true
    track(UMAMI_EVENT.voteCast, { activity: 'poker' })
  }

  return {
    view: (view) => {
      if (view === null) return
      const revealed = view.activity.rounds.filter((round) => round.state === 'revealed')
      if (!joined) {
        joined = true
        alone = view.seats.length === 1
        for (const round of revealed) over.add(round.id)
        track(UMAMI_EVENT.roomJoined, { activity: 'poker', seats: bucketOf(view.seats.length) })
        return
      }
      if (alone && view.seats.length > 1) {
        alone = false
        track(UMAMI_EVENT.tableFilled, { activity: 'poker' })
      }
      for (const round of revealed) {
        if (over.has(round.id) || !round.votes.some((vote) => vote.seat === view.self)) continue
        over.add(round.id)
        // The last vote of an automatic reveal shows the result before the room answers the command: the vote goes
        // first, so Umami reads the two in order.
        castVote()
        finished += 1
        track(UMAMI_EVENT.roundFinished, {
          activity: 'poker',
          nth: finished === 1 ? 'first' : finished === 2 ? 'second' : 'later',
          votes: bucketOf(round.votes.length),
          consensus: isConsensus(distribution(round.deck, round.votes)),
        })
      }
    },
    command: (command, accepted) => {
      if (accepted && command.type === 'poker.vote') castVote()
    },
  }
}
