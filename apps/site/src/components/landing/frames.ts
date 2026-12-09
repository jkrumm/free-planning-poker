/**
 * The game's tables, played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) seats each
 * topic's table as the visitor sees it, and the page hands the views to the island as props with what the bots then
 * play. The browser so carries the table and the dealer, and no reducer, no protocol schemas and no simulator.
 */
import { playScript } from '@fpp/room-core/sim'
import { findCard, parseSeatIndex, type View } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import type { LandingWords } from '../../strings.landing.en.ts'
import type { GameTopic } from './dealer.ts'
import { gameScript, PLAYS } from './scripts.ts'

/**
 * The game's room throws no reactions: with sound on the table is not calm, and a bot's name plate would offer them.
 * A setting the scripts cannot reach, so the view carries it.
 */
const withoutReactions = (view: View): View => ({
  ...view,
  room: { ...view.room, settings: { ...view.room.settings, reactions: false } },
})

export function gameTopics(demo: LandingWords['demo']): GameTopic[] {
  return PLAYS.map((plays, nth) => {
    const frame = playScript(gameScript(demo, nth)).at(-1)
    if (frame === undefined) throw new Error(`the game's topic ${nth} plays no frame`)
    const view = withoutReactions(frame.view)
    const deck = currentRound(view).deck
    const bots = plays.map((play) => {
      const seat = parseSeatIndex(play.seat)
      const card = findCard(deck, play.card)
      if (seat === undefined || card === undefined)
        throw new Error(`the game's topic ${nth} has a bot play the deck lacks: ${play.card}`)
      return { seat, card, after: play.after }
    })
    return { view, now: frame.now, bots }
  })
}
