/**
 * The CPU slowdown of a mobile lab run, from the host's speed. Total blocking time is simulated as each task's time on
 * the host times the slowdown, so a fixed slowdown gives a slower runner a higher figure for the same build. Scaling
 * the slowdown by Lighthouse's benchmark index simulates the same phone on every host (docs/v9/evidence/budgets.md).
 */

/** The host the slowdown of Lighthouse's mobile profile applies to unchanged: the faster class of hosted runner. */
export const REFERENCE_BENCHMARK = 3500
const REFERENCE_SLOWDOWN = 4
// A host outside what has been measured is not followed all the way. A host under the floor (benchmark below about
// 2190) is slowed more than its speed calls for, so it reads high and shows as a red job: the slowdown cannot shrink
// without end as runners get slower. The run says when a bound applied.
export const SLOWEST = 2.5
export const FASTEST = 10

export function cpuSlowdown(benchmarkIndex: number): number {
  if (!(benchmarkIndex > 0))
    throw new Error(`no benchmark index to calibrate from: ${benchmarkIndex}`)
  const scaled = (REFERENCE_SLOWDOWN * benchmarkIndex) / REFERENCE_BENCHMARK
  return Number(Math.min(FASTEST, Math.max(SLOWEST, scaled)).toFixed(2))
}
