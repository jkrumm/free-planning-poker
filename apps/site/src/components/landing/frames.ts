/**
 * The demo rooms played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) turns each script
 * into the frames one seat sees, and the page hands them to the islands as props, or renders one still. The browser
 * then carries the table and no reducer, no protocol schemas and no simulator.
 */
import { playScript, type ScriptFrame } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'
import { FILM_AT, filmScript, phoneScript, resultScript, ROUND_AT, roundScript } from './scripts.ts'

export type DemoFrames = {
  /** The hero: the first round, from the seated table to the split reveal. */
  readonly hero: readonly ScriptFrame[]
  /** The table section: the votes landing face down, up to five of seven. */
  readonly voting: readonly ScriptFrame[]
  /** The round section: the second round, from the new vote to the consensus that decides the topic. */
  readonly agreed: readonly ScriptFrame[]
  /** The result section's room of nine, voting and turning its cards. */
  readonly result: readonly ScriptFrame[]
  /** The phone section: four votes, the viewer's among them. */
  readonly phone: readonly ScriptFrame[]
  /** The film's three stills: voting, split, agreed. */
  readonly film: readonly ScriptFrame[]
}

export function demoFrames(demo: LandingWords['demo']): DemoFrames {
  const round = playScript(roundScript(demo))
  const film = playScript(filmScript(demo))
  return {
    hero: round.slice(ROUND_AT.seated, ROUND_AT.split + 1),
    voting: round.slice(ROUND_AT.seated, ROUND_AT.voting + 1),
    agreed: round.slice(ROUND_AT.again, ROUND_AT.agreed + 1),
    result: playScript(resultScript(demo)),
    phone: playScript(phoneScript(demo)),
    film: FILM_AT.map((at) => film[at]!),
  }
}
