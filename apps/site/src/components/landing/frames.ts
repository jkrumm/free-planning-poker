/**
 * The demo rooms played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) turns each script
 * into the frames one seat sees, and the page hands them to the islands as props, or renders one still. The browser
 * then carries the table and no reducer, no protocol schemas and no simulator.
 */
import { playScript, type ScriptFrame } from '@fpp/room-core/sim'
import { findCard, parseSeatIndex, type View } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import type { LandingWords } from '../../strings.landing.en.ts'
import type { GameTopic } from './dealer.ts'
import {
  gameScript,
  phoneScript,
  PLAYS,
  resultScript,
  ROUND_AT,
  roundScript,
  votedFirst,
} from './scripts.ts'

export type DemoFrames = {
  /** The table section: the votes landing face down, up to five of seven. */
  readonly voting: readonly ScriptFrame[]
  /** The round section: the second round, from the new vote to the consensus that decides the topic. */
  readonly agreed: readonly ScriptFrame[]
  /** The result section's room of nine, voting and turning its cards. */
  readonly result: readonly ScriptFrame[]
  /** The phone section: four votes, the viewer's among them. */
  readonly phone: readonly ScriptFrame[]
}

export function demoFrames(demo: LandingWords['demo']): DemoFrames {
  const round = playScript(roundScript(demo))
  return {
    voting: round.slice(ROUND_AT.seated, ROUND_AT.voting + 1),
    agreed: round.slice(ROUND_AT.again, ROUND_AT.agreed + 1),
    result: playScript(resultScript(demo)),
    phone: playScript(phoneScript(demo)),
  }
}

/**
 * The game's room throws no reactions: with sound on the table is not calm, and a bot's name plate would offer them.
 * A setting the scripts cannot reach, so the view carries it.
 */
const withoutReactions = (view: View): View => ({
  ...view,
  room: { ...view.room, settings: { ...view.room.settings, reactions: false } },
})

/** The hero's game: each topic's table as it opens, from the room's reducer, and what the bots then play on it. */
export function gameTopics(demo: LandingWords['demo']): GameTopic[] {
  return PLAYS.map((plays, nth) => {
    const frame = playScript(gameScript(demo, nth)).at(-1)
    if (frame === undefined) throw new Error(`the game's topic ${nth} plays no frame`)
    const view = withoutReactions(frame.view)
    const deck = currentRound(view).deck
    const bots = plays.map((play) => {
      const seat = parseSeatIndex(play.seat)
      const card = findCard(deck, play.card)
      const again = findCard(deck, play.again)
      if (seat === undefined || card === undefined || again === undefined)
        throw new Error(`the game's topic ${nth} has a bot play the deck lacks: ${play.card}`)
      return { seat, card, again, after: play.after }
    })
    return { view, now: frame.now, bots, voted: votedFirst(nth) }
  })
}
