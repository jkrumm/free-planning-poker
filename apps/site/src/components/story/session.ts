/**
 * A session of the room simulator as the page draws it: `simulate` with a listener on its moments, folded into a lane per person.
 * Runs at build time for the session the page opens with, and in simulator.worker.ts for the ones a reader asks for. The session is
 * the one `bun run sim --seed <n>` plays, down to its hash.
 */
import { EPOCH, simulate, type Moment } from '@fpp/room-core/sim'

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

const faultsOf = (bug: boolean) => (bug ? { faults: { voteAnyRound: true } } : {})

/** A check's line is `t=<time> <what>`; its ids are cut to their last digits, which is where they differ. */
export function failureOf(violation: string, step: number): Failure {
  const found = /^t=(\d+) (.*)$/s.exec(violation)
  if (found === null) throw new Error(`not a violation: ${violation}`)
  const message = found[2]!.replaceAll(
    /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{8}([0-9a-f]{4})\b/g,
    '…$1',
  )
  return { step, at: Number(found[1]) - EPOCH, message }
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

export async function playSession(seed: number, bug: boolean): Promise<Session> {
  const moments: Moment[] = []
  const result = await simulate({ seed, ...faultsOf(bug), watch: (moment) => moments.push(moment) })
  const violation = result.violations[0]
  const failure = violation === undefined ? null : failureOf(violation, result.stats.steps)
  const times = (kind: Moment['kind']) =>
    moments.filter((one) => one.kind === kind).map((one) => one.at)
  return {
    seed,
    bug,
    steps: result.stats.steps,
    hash: result.hash,
    length: SESSION_MS,
    lanes: lanesOf(moments, failure?.at ?? SESSION_MS),
    reveals: times('revealed'),
    swaps: times('swapped'),
    failure,
  }
}

/** One of a hundred: only whether it held, and how many steps were checked. */
export type Verdict = { readonly seed: number; readonly ok: boolean; readonly steps: number }

export async function checkSession(seed: number, bug: boolean): Promise<Verdict> {
  const { ok, stats } = await simulate({ seed, ...faultsOf(bug) })
  return { seed, ok, steps: stats.steps }
}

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
