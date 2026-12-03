/**
 * Every duration and easing of this entry, in one file, built on basalt-ui's motion tokens (zero under reduced
 * motion). The CSS reads them as --m-* custom properties from the table's root; the numbers below only schedule
 * delays, so the reveal (flips, stamp, spread) finishes inside 1.6 s whatever the room's size.
 */
import type { CSSProperties } from 'react'

/** The token values in ms: used for scheduling only, never written to the CSS. */
const MS = { away: 90, turn: 250, pop: 400 } as const

export const MOTION_VARS = {
  /** A vote lands: the card back pops onto the seat with an overshoot. */
  '--m-pop': 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
  /** The back of a card turns edge-on, then the face turns in. */
  '--m-away': 'calc(var(--basalt-dur-fast) * 0.6) var(--basalt-ease-exit)',
  '--m-turn': 'var(--basalt-dur-base) var(--basalt-ease-enter)',
  /** The punchline stamp slams in; the spread grows; the cards hop or shake. */
  '--m-stamp': 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
  '--m-grow': 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
  '--m-react': 'var(--basalt-dur-slow) var(--basalt-ease)',
  '--m-burst': 'calc(var(--basalt-dur-slow) * 1.5) var(--basalt-ease-exit)',
  /** A reaction floats up and fades. */
  '--m-float': 'calc(var(--basalt-dur-slow) * 3) var(--basalt-ease-exit)',
  /** The countdown number ticks. */
  '--m-tick': 'var(--basalt-spring)',
  /** A card in the hand lifts, and settles with a bounce. */
  '--m-lift': 'var(--basalt-spring-bouncy)',
} as const satisfies Record<string, string>

export type Schedule = {
  /** Delay of the n-th player's card turn, in ms. */
  readonly turnAt: (order: number) => number
  readonly stampAt: number
  readonly spreadAt: number
  readonly spreadStep: number
}

/** Seat order staggered so 30 seats finish about as fast as 6: the last card is up after ~0.8 s, the rest follows. */
export function schedule(input: { players: number; columns: number }): Schedule {
  const players = Math.max(1, input.players)
  const stagger = Math.min(50, 500 / players)
  const turnEnd = (players - 1) * stagger + MS.away + MS.turn
  const stampAt = Math.round(turnEnd - 80)
  return {
    turnAt: (order) => Math.round(order * stagger),
    stampAt,
    spreadAt: stampAt + 100,
    spreadStep: Math.round(Math.min(30, 200 / Math.max(1, input.columns))),
  }
}

/** The vars for the person's setting: with reduced motion even the hand's hover lift is an instant change. */
/** A style object that may also carry custom properties, typed here and nowhere else. */
export type StyleVars = CSSProperties & Record<`--${string}`, string | number>

export const motionVars = (animate: boolean): StyleVars =>
  animate ? MOTION_VARS : { ...MOTION_VARS, '--m-lift': '0ms linear', '--m-tick': '0ms linear' }

/** The one place a length enters the CSS: as a custom property set from here. */
export const vars = (record: Record<`--${string}`, string | number>): StyleVars => record
