/**
 * What a run shows to somebody who watches it (src/sim/moments.ts): the page /how-it-is-built draws these. Watching never
 * changes a run, so a session on the page has the hash that `bun run sim` prints.
 */
import { describe, expect, test } from 'bun:test'
import { EPOCH, simulate, type Moment } from '../src/sim/sim.entry.ts'

async function watched(seed: number, faults?: { voteAnyRound: boolean }) {
  const moments: Moment[] = []
  const result = await simulate({
    seed,
    ...(faults === undefined ? {} : { faults }),
    watch: (moment) => moments.push(moment),
  })
  return { moments, result }
}

const count = (moments: readonly Moment[], kind: Moment['kind']) =>
  moments.filter((moment) => moment.kind === kind).length

describe('a watched run', () => {
  test('has the hash, the steps and the verdict of the same run unwatched', async () => {
    for (const seed of [4, 43, 2035]) {
      const { result } = await watched(seed)
      const alone = await simulate({ seed })
      expect([result.hash, result.stats, result.ok]).toEqual([alone.hash, alone.stats, alone.ok])
    }
  })

  test('tells every reveal, every vote before it, and the server swap', async () => {
    const { moments, result } = await watched(43)
    expect(count(moments, 'revealed')).toBe(result.stats.reveals)
    expect(count(moments, 'voted')).toBeGreaterThan(result.stats.reveals)
    expect(count(moments, 'swapped')).toBe(result.stats.deploys)
    expect(result.stats.deploys).toBe(1)
  })

  test('tells what a hostile network lost, doubled and cut, and nothing of it on a calm one', async () => {
    const hostile = await watched(43)
    expect(hostile.result.profile).toBe('hostile')
    for (const kind of ['lost', 'doubled', 'cut'] as const)
      expect(count(hostile.moments, kind), kind).toBeGreaterThan(0)
    const calm = await watched(8)
    expect(calm.result.profile).toBe('calm')
    for (const kind of ['lost', 'doubled', 'cut'] as const)
      expect(count(calm.moments, kind), kind).toBe(0)
  })

  test('runs in order of time from the start, and names a seat before anything happens to it', async () => {
    const { moments } = await watched(43)
    expect(moments.every((moment, nth) => nth === 0 || moment.at >= moments[nth - 1]!.at)).toBe(
      true,
    )
    expect(moments[0]!.at).toBeGreaterThanOrEqual(0)
    expect(moments[0]!.at).toBeLessThan(EPOCH)
    const seated = new Set<number>()
    for (const moment of moments) {
      if (moment.kind === 'seated') seated.add(moment.seat)
      else if ('seat' in moment) expect(seated.has(moment.seat)).toBe(true)
    }
  })

  test('carries no card: a watcher sees who voted, as the room does', async () => {
    const { moments } = await watched(43)
    for (const moment of moments)
      if (moment.kind === 'voted')
        expect(Object.keys(moment).toSorted()).toEqual(['at', 'kind', 'seat'])
  })
})
