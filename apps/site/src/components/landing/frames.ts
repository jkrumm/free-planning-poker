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
import { gameScript, type Play, resultScript, votedFirst } from './scripts.ts'

/** The result section's room of nine, voting and turning its cards. */
export const demoFrames = (demo: LandingWords['demo']): readonly ScriptFrame[] =>
  playScript(resultScript(demo))

/**
 * The game's room throws no reactions: with sound on the table is not calm, and a bot's name plate would offer them.
 * A setting the scripts cannot reach, so the view carries it.
 */
const withoutReactions = (view: View): View => ({
  ...view,
  room: { ...view.room, settings: { ...view.room.settings, reactions: false } },
})

/**
 * The hero's game: each topic's table as it opens, from the room's reducer, and what the bots then play on it. A page
 * may deal the bots other cards (`plays`, one list per topic): the landing page deals `NEAR_PLAYS` (plays.ts). `picks`
 * are the visitor's cards, one per topic, that a game playing by itself plays; `bots` other people at the table (the
 * guide's team).
 */
export function gameTopics(
  demo: LandingWords['demo'],
  every: readonly (readonly Play[])[],
  picks: readonly string[] = [],
  bots?: readonly string[],
): GameTopic[] {
  return every.map((plays, nth) => {
    const frame = playScript(gameScript(demo, nth, every, bots)).at(-1)
    if (frame === undefined) throw new Error(`the game's topic ${nth} plays no frame`)
    const view = withoutReactions(frame.view)
    const deck = currentRound(view).deck
    const dealt = plays.map((play) => {
      const seat = parseSeatIndex(play.seat)
      const card = findCard(deck, play.card)
      const again = findCard(deck, play.again)
      if (seat === undefined || card === undefined || again === undefined)
        throw new Error(`the game's topic ${nth} has a bot play the deck lacks: ${play.card}`)
      return { seat, card, again, after: play.after, lean: play.lean ?? null }
    })
    const label = picks[nth]
    const pick = label === undefined ? undefined : findCard(deck, label)
    if (label !== undefined && pick === undefined)
      throw new Error(`the game's topic ${nth} picks a card the deck lacks: ${label}`)
    return {
      view,
      now: frame.now,
      bots: dealt,
      voted: votedFirst(nth),
      ...(pick === undefined ? {} : { pick }),
    }
  })
}
