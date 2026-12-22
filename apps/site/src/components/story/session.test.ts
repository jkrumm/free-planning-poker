/**
 * The page's simulator is the repository's: the same number gives the hash `bun run sim` prints, and the session it opens with
 * holds everything its text points at.
 */
import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { OPENING_SESSION } from '../../data/story.ts'
import { checkSession, failureOf, playSession } from './play-session.ts'
import { clockOf, countsOf, parseSeed } from './session.ts'

const ROOT = join(import.meta.dir, '..', '..', '..', '..', '..')

/** The last lines of the command line for one session: its verdict and its hash. */
async function printed(...args: string[]): Promise<string> {
  const run = Bun.spawn(['bun', 'packages/room-core/scripts/sim.ts', ...args], {
    cwd: ROOT,
    stdout: 'pipe',
  })
  return (await new Response(run.stdout).text()).trim().split('\n').slice(-3).join('\n')
}

describe('a session on the page', () => {
  test('has the hash bun run sim prints, with the bug and without', async () => {
    const seed = String(OPENING_SESSION)
    const [good, bad] = await Promise.all([
      printed('--seed', seed),
      printed('--seed', seed, '--fault', 'vote-any-round'),
    ])
    expect(good).toContain(`trace ${(await playSession(OPENING_SESSION, false)).hash})`)
    expect(bad).toContain(`trace ${(await playSession(OPENING_SESSION, true)).hash})`)
  })

  test('opens with a swap, all three faults of the network and no broken rule', async () => {
    const session = await playSession(OPENING_SESSION, false)
    expect(session.failure).toBeNull()
    expect(session.swaps).toHaveLength(1)
    const counts = countsOf(session)
    for (const kind of ['voted', 'lost', 'doubled', 'cut'] as const)
      expect(counts[kind], kind).toBeGreaterThan(0)
  })

  test('fails with the bug, at a step, on the rule about rounds', async () => {
    const { failure, steps, lanes } = await playSession(OPENING_SESSION, true)
    expect(failure?.step).toBe(steps)
    expect(failure?.message).toMatch(/^a vote naming round …[0-9a-f]{4} counted for …[0-9a-f]{4}$/)
    for (const lane of lanes)
      for (const [from, to] of lane.spans) expect(from <= to && to <= failure!.at).toBe(true)
  })

  test('every lane has a name, and its spans follow each other', async () => {
    const { lanes } = await playSession(OPENING_SESSION, false)
    expect(lanes.length).toBeGreaterThanOrEqual(4)
    for (const { name, spans } of lanes) {
      expect(name).not.toBe('')
      expect(spans.length).toBeGreaterThan(0)
      expect(spans.every(([from], nth) => nth === 0 || from >= spans[nth - 1]![1])).toBe(true)
    }
  })

  test('a check of a hundred says the same as the drawing', async () => {
    expect((await checkSession(OPENING_SESSION, false)).ok).toBe(true)
    expect((await checkSession(OPENING_SESSION, true)).ok).toBe(false)
  })
})

test('a session number is a whole number the simulator can tell apart', () => {
  expect(['303', ' 7 ', '0', '4294967295'].map(parseSeed)).toEqual([303, 7, 0, 4_294_967_295])
  expect(['', '-1', '1.5', 'x', '4294967296', '99999999999'].map(parseSeed)).toEqual(
    Array(6).fill(null),
  )
})

test('a violation keeps its words, and its ids their last four digits', () => {
  expect(
    failureOf(
      't=1767225676715 a vote naming round 019b76db-9e69-78e6-8e32-88b2d111a4b6 counted',
      12,
    ),
  ).toEqual({ step: 12, at: 76_715, message: 'a vote naming round …a4b6 counted' })
})

test('a time in a session reads as minutes and seconds', () => {
  expect([0, 76_715, 209_999].map(clockOf)).toEqual(['0:00', '1:16', '3:29'])
})
