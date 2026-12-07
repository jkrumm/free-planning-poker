/**
 * The demo rooms played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) turns each script
 * into the frames one seat sees, and the page hands them to the islands as props. The browser then carries the table
 * and no reducer, no protocol schemas and no simulator.
 */
import { playScript, type ScriptFrame } from '@fpp/room-core/sim'
import { DECKS_SCRIPT, GROW_SCRIPT, HERO_SCRIPT, INVITE_SCRIPT, REVEAL_SCRIPT } from './scripts.ts'

export type DemoFrames = {
  readonly hero: readonly ScriptFrame[]
  readonly reveal: readonly ScriptFrame[]
  readonly grow: readonly ScriptFrame[]
  readonly decks: ScriptFrame
  readonly invite: ScriptFrame
}

export function demoFrames(): DemoFrames {
  return {
    hero: playScript(HERO_SCRIPT),
    reveal: playScript(REVEAL_SCRIPT),
    grow: playScript(GROW_SCRIPT),
    decks: playScript(DECKS_SCRIPT).at(-1)!,
    invite: playScript(INVITE_SCRIPT).at(-1)!,
  }
}
