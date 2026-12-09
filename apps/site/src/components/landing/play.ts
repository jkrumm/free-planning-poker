/**
 * The hero's room, packed for the island's props: the room as the viewer sees it once, the deck, the topic lists and
 * the states of its rounds once each, and per moment only the clock and which of them stand. `viewOf` puts a moment
 * back together; frames.ts proves at build time that it gives back every frame the reducer played, so the packing loses
 * nothing. Browser-safe: no reducer here.
 */
import type { View } from '@fpp/room-core/types'

type Round = View['activity']['rounds'][number]

/** A round as the view holds it, without the deck every round shares. */
export type RoundState = Omit<Round, 'deck'>

/** One moment of the hero's room: its clock, its topic list, its rounds and the current one, as indexes into `HeroPlay`. */
export type Moment = {
  readonly now: number
  readonly topics: number
  readonly rounds: readonly number[]
  readonly current: number
}

/** One round of the hero: the viewer's turn, the table after each card the viewer may play, and each reveal. */
export type PlayRound = {
  readonly turn: Moment
  /** By the card's label. */
  readonly voted: Readonly<Record<string, Moment>>
  /** By the card's label, and `''` for a reveal before the viewer voted. */
  readonly revealed: Readonly<Record<string, Moment>>
}

export type HeroPlay = {
  readonly base: Omit<View, 'topics' | 'activity'>
  readonly deck: Round['deck']
  readonly topics: readonly View['topics'][]
  readonly states: readonly RoundState[]
  /** The labels of the viewer's hand, in its order. */
  readonly hand: readonly string[]
  readonly rounds: readonly [PlayRound, PlayRound]
}

export function viewOf(play: Omit<HeroPlay, 'hand' | 'rounds'>, moment: Moment): View {
  const round = (index: number): Round => ({ ...play.states[index]!, deck: play.deck })
  return {
    ...play.base,
    topics: play.topics[moment.topics] ?? [],
    activity: {
      kind: 'poker',
      current: play.states[moment.current]!.id,
      rounds: moment.rounds.map(round),
    },
  }
}
