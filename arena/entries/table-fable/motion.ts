/**
 * Every duration, easing and delay of the table, in one file, built on basalt-ui's motion tokens. The stylesheet names
 * no time of its own: it reads the roles below as custom properties, which the table sets on its root. Under reduced
 * motion every role is zero and the table renders each end state directly.
 *
 * The reveal, from the moment the round turns (ms): the table gives way to the result (0 to 500), the cards turn in
 * one wave around the table (the first at 80, the last at 440 at the latest, 500 each), each person's picture leaves
 * its seat for its group as its card shows its face (180 after its turn began, 500 each, the last home by 1120), the
 * outcome line lands at 700 and the marks of the lowest and the highest group at 1000. A consensus gathers the cards
 * into one stack (420 after each turn, home by 1360) and plays its one celebration from 900 to 1500. Nothing moves
 * after 1.5 s.
 */
import type { CSSProperties } from 'react'

export type Vars = CSSProperties & Record<`--${string}`, string | number>

/** A delay counted in the stagger token (30 ms), so it is zero wherever the tokens are. */
const beat = (ms: number) => `calc(var(--basalt-stagger) * ${(ms / 30).toFixed(2)})`

/** The wave of turning cards starts within this span, so 30 seats finish as fast as 6. */
const WAVE = 360
const WAVE_START = 80

/** When a seat's card begins to turn, by its place in the ring. */
const turnAt = (order: number, seats: number) =>
  WAVE_START + (seats <= 1 ? 0 : order * Math.min(40, WAVE / (seats - 1)))

/** The roles the stylesheet reads. Springs for everything that travels; plain eases for what only appears. */
export function motionVars(still: boolean): Vars {
  if (still)
    return {
      '--m-move': '0ms',
      '--m-land': '0ms',
      '--m-flip': '0ms',
      '--m-lift': '0ms',
      '--m-enter': '0ms',
      '--m-fast': '0ms',
      '--m-burst': '0ms',
    }
  return {
    /** A seat, a card or a part of the table gliding to its new place. */
    '--m-move': 'var(--basalt-spring)',
    /** A played card landing, a reaction landing, the hand dealt back: things a person caused. */
    '--m-land': 'var(--basalt-spring-bouncy)',
    /** A card turning over. */
    '--m-flip': 'var(--basalt-spring)',
    /** A card rising off the felt and settling while it turns. */
    '--m-lift': 'var(--basalt-dur-slow) var(--basalt-ease)',
    /** Something that only appears: a line of text, a mark, the glow. */
    '--m-enter': 'var(--basalt-dur-base) var(--basalt-ease-enter)',
    /** A hover, a press. */
    '--m-fast': 'var(--basalt-dur-fast) var(--basalt-ease)',
    /** The celebration's pieces flying out. */
    '--m-burst': 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
  }
}

export const DELAY = {
  none: beat(0),
  /** The result's sheet, once the table has begun to make room for it. */
  sheet: beat(120),
  /** A seat's card turning, in table order. */
  turn: (order: number, seats: number) => beat(turnAt(order, seats)),
  /** A person's picture leaving for its group, once its card shows its face. */
  chip: (order: number, seats: number) => beat(turnAt(order, seats) + 180),
  /** A group's card appearing, just before its first person arrives. */
  group: (order: number, seats: number) => beat(turnAt(order, seats) + 60),
  /** A card leaving its seat for the stack of a consensus, once it has turned. */
  gather: (order: number, seats: number) => beat(turnAt(order, seats) + 420),
  /** A group's count, once its last person is seated. */
  count: (order: number, seats: number) => beat(turnAt(order, seats) + 520),
  /** The outcome line. */
  outcome: beat(700),
  /** The marks of the lowest and the highest group, last. */
  marks: beat(1000),
  /** The glow under the stack of a consensus, and its one celebration. */
  glow: beat(900),
  burst: beat(1000),
  /** The hand dealt back for a new round, card by card. */
  hand: (nth: number) => beat(nth * 30),
} as const
