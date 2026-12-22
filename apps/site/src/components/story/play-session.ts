/**
 * Plays a session: `simulate` with a listener on its moments. Runs at build time for the session the page opens with, and in
 * simulator.worker.ts for the ones a reader asks for. It is the session `bun run sim --seed <n>` plays, down to its hash.
 */
import { EPOCH, simulate, type Moment } from '@fpp/room-core/sim'
import { lanesOf, SESSION_MS, type Failure, type Session, type Verdict } from './session.ts'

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

export async function checkSession(seed: number, bug: boolean): Promise<Verdict> {
  const { ok, stats } = await simulate({ seed, ...faultsOf(bug) })
  return { seed, ok, steps: stats.steps }
}
