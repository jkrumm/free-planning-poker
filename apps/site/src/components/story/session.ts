/**
 * A session of the room simulator as the page draws it: the moments of a run folded into a lane per person. Only types come from the
 * simulator here, because the page's island imports this file; what runs it is play-session.ts.
 */
import type { Moment } from '@fpp/room-core/sim'

/** What happened to one person at one time: they voted, or the network lost, doubled or cut. */
export type Mark = { readonly at: number; readonly kind: 'voted' | 'lost' | 'doubled' | 'cut' }

export type Lane = {
  readonly seat: number
  readonly name: string
  /** When a connection stood, as pairs of milliseconds. */
  readonly spans: readonly (readonly [from: number, to: number])[]
  readonly marks: readonly Mark[]
}

export type Failure = {
  /** The step the check stopped the run at, and its time in the session. */
  readonly step: number
  readonly at: number
  /** What the check said. */
  readonly message: string
}

export type Session = {
  readonly seed: number
  readonly bug: boolean
  readonly steps: number
  readonly hash: string
  /** The length of the drawing in milliseconds: the session's own when it ran to its end. */
  readonly length: number
  readonly lanes: readonly Lane[]
  readonly reveals: readonly number[]
  readonly swaps: readonly number[]
  readonly failure: Failure | null
}

/** Every session is drawn on one scale: the bots act for three minutes, then have half a minute to catch up. */
export const SESSION_MS = 210_000

/** The largest number the simulator tells apart from another: its source of chance has 32 bits. */
export const LAST_SEED = 0xffff_ffff

export function parseSeed(text: string): number | null {
  const digits = text.trim()
  if (!/^\d{1,10}$/.test(digits)) return null
  const seed = Number(digits)
  return seed <= LAST_SEED ? seed : null
}

export function lanesOf(moments: readonly Moment[], end: number): Lane[] {
  const lanes = new Map<
    number,
    { seat: number; name: string; spans: [number, number][]; marks: Mark[]; since: number | null }
  >()
  for (const moment of moments) {
    if (!('seat' in moment)) continue
    const { seat, at, kind } = moment
    const lane = lanes.get(seat) ?? { seat, name: '', spans: [], marks: [], since: null }
    lanes.set(seat, lane)
    if (kind === 'seated') {
      lane.name = moment.name
      lane.since ??= at
    } else if (kind === 'gone') {
      if (lane.since !== null) lane.spans.push([lane.since, at])
      lane.since = null
    } else lane.marks.push({ at, kind })
  }
  return [...lanes.values()]
    .toSorted((a, b) => a.seat - b.seat)
    .map(({ since, ...lane }) =>
      since === null ? lane : { ...lane, spans: [...lane.spans, [since, end]] },
    )
}

/** One of a hundred: only whether it held, and how many steps were checked. */
export type Verdict = { readonly seed: number; readonly ok: boolean; readonly steps: number }

/** How often each kind of mark is on the drawing. */
export function countsOf(session: Session): Record<Mark['kind'], number> {
  const counts = { voted: 0, lost: 0, doubled: 0, cut: 0 }
  for (const lane of session.lanes) for (const mark of lane.marks) counts[mark.kind] += 1
  return counts
}

/** Minutes and seconds of a session: 1:16. */
export const clockOf = (ms: number) => {
  const seconds = Math.floor(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
