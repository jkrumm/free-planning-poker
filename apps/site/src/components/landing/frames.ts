/**
 * The demo rooms played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) turns each script
 * into the frames one seat sees, and the page hands them to the islands as props. The browser then carries the table
 * and no reducer, no protocol schemas and no simulator.
 */
import { playScript, type ScriptFrame } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'
import { decksScript, growScript, heroScript, inviteScript, revealScript } from './scripts.ts'

export type DemoFrames = {
  readonly hero: readonly ScriptFrame[]
  readonly reveal: readonly ScriptFrame[]
  readonly grow: readonly ScriptFrame[]
  readonly decks: ScriptFrame
  readonly invite: ScriptFrame
}

export function demoFrames(demo: LandingWords['demo']): DemoFrames {
  return {
    hero: playScript(heroScript(demo)),
    reveal: playScript(revealScript(demo)),
    grow: playScript(growScript(demo)),
    decks: playScript(decksScript(demo)).at(-1)!,
    invite: playScript(inviteScript(demo)).at(-1)!,
  }
}
