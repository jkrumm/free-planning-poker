/**
 * The demo room played at build time: the room's reducer (`playScript` from `@fpp/room-core/sim`) turns each script
 * into the frames one seat sees, and the page hands them to the hero's island as props (packed, play.ts) or renders them
 * as still tables. The browser then carries the table and no reducer, no protocol schemas and no simulator.
 */
import { playScript, type ScriptFrame } from '@fpp/room-core/sim'
import { SPECIAL_CARDS, type View } from '@fpp/room-core/types'
import type { LandingWords } from '../../strings.landing.en.ts'
import { viewOf, type HeroPlay, type Moment, type PlayRound, type RoundState } from './play.ts'
import { firstRound, secondRound, walkScript } from './scripts.ts'

/** A step a table plays: its settled frame, and the frame before it when the step moves the table. */
export type Step = { readonly after: ScriptFrame; readonly before?: ScriptFrame }

export type DemoFrames = {
  readonly play: HeroPlay
  /**
   * The walkthrough's three steps: the viewer alone; the table mid-vote, from nobody voted; round one revealed, from
   * every card face down.
   */
  readonly walk: readonly [Step, Step, Step]
  /** Round two decided on 5, from every card face down: the closing table. */
  readonly agreed: Step
}

type Packer = (frame: ScriptFrame) => Moment

/** JSON with every object's keys sorted, so two values compare by content, not by the order their keys were set in. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner !== null && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).toSorted(([a], [b]) => a.localeCompare(b)))
      : inner,
  )

/** Packs frames of the hero's room, and throws on one that `viewOf` would not give back exactly. */
function packer(base: HeroPlay['base'], deck: HeroPlay['deck']) {
  const topics: View['topics'][] = []
  const states: RoundState[] = []
  const keys = { topics: new Map<string, number>(), states: new Map<string, number>() }
  const intern = <T>(list: T[], seen: Map<string, number>, value: T): number => {
    const key = canonical(value)
    if (!seen.has(key)) {
      seen.set(key, list.length)
      list.push(value)
    }
    return seen.get(key)!
  }
  const pack: Packer = (frame) => {
    const { activity } = frame.view
    const rounds = activity.rounds.map(({ deck: _deck, ...state }) =>
      intern(states, keys.states, state),
    )
    const current = activity.rounds.findIndex((round) => round.id === activity.current)
    const moment: Moment = {
      now: frame.now,
      topics: intern(topics, keys.topics, frame.view.topics),
      rounds,
      current: rounds[current] ?? -1,
    }
    if (canonical(viewOf({ base, deck, topics, states }, moment)) !== canonical(frame.view))
      throw new Error(
        `frames.ts: frame ${frame.index} differs from the hero's room outside its rounds and topics`,
      )
    return moment
  }
  return { pack, topics, states }
}

/** The last two frames of a script: the steps of `firstRound` and `secondRound` end in the viewer's card and the reveal. */
const lastTwo = (frames: readonly ScriptFrame[]) => frames.slice(-2) as [ScriptFrame, ScriptFrame]

function playRound(
  play: (card?: string) => readonly ScriptFrame[],
  hand: readonly string[],
  pack: Packer,
): PlayRound {
  const [turn, early] = lastTwo(play())
  const voted: Record<string, Moment> = {}
  const revealed: Record<string, Moment> = { '': pack(early) }
  for (const card of hand) {
    const [cast, shown] = lastTwo(play(card))
    voted[card] = pack(cast)
    revealed[card] = pack(shown)
  }
  return { turn: pack(turn), voted, revealed }
}

export function demoFrames(demo: LandingWords['demo']): DemoFrames {
  const [turn] = lastTwo(playScript(firstRound(demo)))
  const { topics: _topics, activity, ...base } = turn.view
  const deck = activity.rounds[0]!.deck
  const hand = [...deck.cards, ...SPECIAL_CARDS].map((card) => card.label)
  const { pack, topics, states } = packer(base, deck)
  const rounds = [
    playRound((card) => playScript(firstRound(demo, card)), hand, pack),
    playRound((card) => playScript(secondRound(demo, card)), hand, pack),
  ] as const
  const walk = playScript(walkScript(demo))
  const agreed = playScript(secondRound(demo, '5'))
  return {
    play: { base, deck, topics, states, hand, rounds },
    walk: [
      { after: walk[0]! },
      { before: walk[1]!, after: walk[2]! },
      { before: walk.at(-2)!, after: walk.at(-1)! },
    ],
    agreed: { before: agreed.at(-2)!, after: agreed.at(-1)! },
  }
}
