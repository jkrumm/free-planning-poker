/**
 * The frames challenger B plays beside the champion's (components/landing/frames.ts): the room as the person who opened
 * it sees it, alone with the invite, and then the team arriving one seat at a time. The room's reducer plays them at
 * build time; the island gets frames only.
 */
import { playScript, type Script, type ScriptFrame } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'

/** The people who open the link, in the order they sit down. */
const TEAM = ['Mara', 'Jonas', 'Aiko', 'Luis'] as const

/** One gap between two arrivals, in ms: slow enough to see each seat fill. */
const ARRIVAL_MS = 650

export const arriveScript = (demo: LandingWords['demo']): Script => ({
  seed: 9201,
  room: demo.room,
  steps: [
    // A room just opened has no topic yet: the table waits for its team.
    { after: 0, actions: [{ do: 'join', name: demo.you }] },
    ...TEAM.map((name) => ({ after: ARRIVAL_MS, actions: [{ do: 'join' as const, name }] })),
  ],
})

/** Frame 0 is the room with its opener alone; each later frame one more seat taken. */
export function arriveFrames(demo: LandingWords['demo']): readonly ScriptFrame[] {
  return playScript(arriveScript(demo))
}
