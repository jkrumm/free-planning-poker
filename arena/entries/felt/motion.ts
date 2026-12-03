/**
 * Every duration, delay and easing of the felt table, in one file, built on basalt-ui's motion tokens. The tokens are
 * zero under reduced motion; the table also drops every animation then and renders the end state at once.
 *
 * The reveal, from the moment the round turns: the cards on the felt turn over one after another around the table
 * (the whole ring starts within 420 ms, however many sit there), each card is then gathered into its pile at the
 * centre, the outcome line lands, and on consensus the one stack glows. Everything is still by 1.55 s.
 */
import type { CSSProperties } from 'react'

/** The token every delay is counted in (30 ms). */
const beat = (ms: number) => `calc(var(--basalt-stagger) * ${(ms / 30).toFixed(2)})`

/** The ring's turn starts within this span, so 30 seats finish as fast as 6. */
const TURN_SPAN = 420
/** A card starts to travel to its pile this long after its own turn began. */
const GATHER_AFTER = 430

const turnStart = (order: number, seats: number) =>
  seats <= 1 ? 0 : order * Math.min(60, TURN_SPAN / (seats - 1))

export const MOTION = {
  /** A face-down card slid from the seat's plate onto the felt when the vote lands. */
  deal: (): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-base)',
    animationTimingFunction: 'var(--basalt-ease-enter)',
  }),
  /** A seat's card turning face up, in table order. */
  turn: (order: number, seats: number): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-slow)',
    animationTimingFunction: 'var(--basalt-ease)',
    animationDelay: beat(turnStart(order, seats)),
  }),
  /** A card's copy travelling from its seat to its pile at the centre. */
  gather: (order: number, seats: number): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-slow)',
    animationTimingFunction: 'var(--basalt-ease-enter)',
    animationDelay: beat(turnStart(order, seats) + GATHER_AFTER),
  }),
  /** The outcome line and the pile labels, once most cards are on their piles. */
  outcome: (): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-base)',
    animationTimingFunction: 'var(--basalt-ease-enter)',
    animationDelay: beat(TURN_SPAN + GATHER_AFTER + 60),
  }),
  /** The glow under the one stack of a consensus, last. */
  glow: (): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-base)',
    animationTimingFunction: 'var(--basalt-ease)',
    animationDelay: beat(TURN_SPAN + GATHER_AFTER + 400),
  }),
  /** A reaction landing on a seat or on the felt. */
  pop: (): CSSProperties => ({
    animationDuration: 'var(--basalt-dur-base)',
    animationTimingFunction: 'var(--basalt-spring-bouncy)',
  }),
} as const
