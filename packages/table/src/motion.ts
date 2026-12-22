/**
 * Every duration, easing and delay of the table, in one file, built on basalt-ui's motion tokens. The stylesheet names
 * no time of its own: it reads the roles below as custom properties, which the table sets on its root. Under reduced
 * motion every role is zero and the table renders each end state directly.
 *
 * The reveal, from the moment the round turns (ms): the cards turn in one wave around the table (the first at 80, the
 * last at 440 at the latest, 500 each); each value's line of the summary appears as the first card that played it
 * shows its face (260 after that turn began); the result's chart rises as the last value shows its face (700 at the
 * latest), so no bar stands before its card; at 700 the outcome and the next steps land and the result's foot is written. A consensus gathers the cards into one stack (420 after
 * each turn, home by 1360) and plays its one celebration from 900 to 1500. The table, the names and the card spots
 * never move. Nothing moves after 1.5 s.
 *
 * A seat somebody takes rises from the rail in 250 ms while the others glide to their new places; a box that changes
 * its size moves them at once.
 *
 * A decision: the chosen card rises 24 px into the middle of the felt in 400 ms, its word with it. The votes stay.
 *
 * A round that ends (vote again, next topic): its cards turn face down and go back to their seats in one short wave
 * (240 ms of starts, each card done 500 ms after its own), while the hand is dealt back.
 */
import type { CSSProperties } from 'react'

export type Vars = CSSProperties & Record<`--${string}`, string | number>

/** A delay counted in the stagger token (30 ms), so it is zero wherever the tokens are. */
const beat = (ms: number) => `calc(var(--basalt-stagger) * ${Math.round((ms / 30) * 100) / 100})`

/** When the outcome and the next steps land, in ms after the round turned. */
export const OUTCOME_AT = 700

/** When the confetti and the chime of a consensus start, in ms after the round turned. */
export const CELEBRATE_AT = 900

/** When the card of a decision is as good as in its place (it takes 400 ms, most of the way early): its tone. */
export const LANDS_AT = 180

/** The wave of turning cards starts within this span, so 30 seats finish as fast as 6. */
const WAVE = 360
const WAVE_START = 80

/** When a seat's card begins to turn, by its place in the ring. */
const turnAt = (order: number, seats: number) =>
  WAVE_START + (seats <= 1 ? 0 : order * Math.min(40, WAVE / (seats - 1)))

/**
 * When a value's row or bar of the result arrives, in ms after the round turned: as the first card that played it
 * shows its face. A number, for basalt-ui's `enterDelay`.
 */
export const lineAt = (order: number, seats: number) => Math.round(turnAt(order, seats) + 260)

/**
 * The roles the stylesheets read (`--m-*`): every part that moves sets them on its own root (a part without them moves
 * nothing at all, reveal.test.tsx). Springs for everything that travels; plain eases for what only appears.
 */
export function motionVars(still: boolean) {
  if (still)
    return {
      move: '0ms',
      land: '0ms',
      flip: '0ms',
      lift: '0ms',
      enter: '0ms',
      rise: '0ms',
      fast: '0ms',
    }
  return {
    /** A card gliding to the stack of a consensus, or back to its seat when the round ends. */
    move: 'var(--basalt-spring)',
    /** A played card landing, a reaction landing, the hand dealt back: things a person caused. */
    land: 'var(--basalt-spring-bouncy)',
    /** A card turning over. */
    flip: 'var(--basalt-spring)',
    /** A card rising off the felt and settling while it turns. */
    lift: 'var(--basalt-dur-slow) var(--basalt-ease)',
    /** Something that only appears: a line of text. */
    enter: 'var(--basalt-dur-base) var(--basalt-ease-enter)',
    /** The card of a decision rising into the middle. */
    rise: 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
    /** A hover, a press. */
    fast: 'var(--basalt-dur-fast) var(--basalt-ease)',
  }
}

export const DELAY = {
  none: beat(0),
  /** A seat's card turning, in table order. */
  turn: (order: number, seats: number) => beat(turnAt(order, seats)),
  /** A value's line of the summary, once the first card that played it shows its face. */
  line: (order: number, seats: number) => beat(turnAt(order, seats) + 260),
  /** A card leaving its seat for the stack of a consensus, once it has turned. */
  gather: (order: number, seats: number) => beat(turnAt(order, seats) + 420),
  /** The result's chart rising into its place, once every value it draws has shown a face (`lineAt`, in ms). */
  chart: (faces: readonly number[]) => beat(Math.max(0, ...faces)),
  /** The outcome line and the next steps. */
  outcome: beat(OUTCOME_AT),
  /** The word under the card of a decision, so that it stands with it. */
  word: beat(150),
  /** A card of the round that ended turning face down and going back to its seat, in table order, within 240 ms. */
  sweep: (order: number, seats: number) =>
    beat(seats <= 1 ? 0 : order * Math.min(24, 240 / (seats - 1))),
  /** The hand dealt back for a new round, card by card. */
  hand: (nth: number) => beat(nth * 30),
} as const
