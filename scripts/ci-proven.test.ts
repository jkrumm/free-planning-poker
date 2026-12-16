import { describe, expect, test } from 'bun:test'
import { judge, type ProvenPorts, type PullRef, report, type Run } from './ci-proven.ts'

const SHA = 'c'.repeat(40)
const BASE = 'b'.repeat(40)
const HEAD = 'a'.repeat(40)

const green = (id: number, event = 'push'): Run => ({
  id,
  event,
  status: 'completed',
  conclusion: 'success',
  url: `https://ci/${id}`,
})
const pull: PullRef = { number: 7, headSha: HEAD, mergeSha: SHA, merged: true }

/** Everything proves: equal trees, a head containing the base, a green pull_request run, a green master. */
function ports(over: Partial<ProvenPorts> = {}): ProvenPorts {
  return {
    branchRuns: () => [green(90), green(80)],
    pullsOf: () => [pull],
    treeOf: () => 'T',
    contains: () => true,
    runsOn: () => [green(50, 'pull_request')],
    ...over,
  }
}

const stands = (over: Partial<ProvenPorts> = {}) =>
  judge({ ports: ports(over), sha: SHA, base: BASE })

describe('judge', () => {
  test('equal trees with a green head run stand on that run', () => {
    expect(stands()).toEqual({ stands: true, run: green(50, 'pull_request'), head: HEAD, pull: 7 })
  })

  test('another tree runs the full gate', () => {
    const verdict = stands({ treeOf: (sha) => (sha === SHA ? 'T1' : 'T2') })
    expect(verdict).toMatchObject({ stands: false, reason: expect.stringContaining('tree') })
  })

  test('a head with no green pull_request run runs the full gate', () => {
    const none: Run[] = [
      { ...green(50, 'pull_request'), conclusion: 'failure' },
      green(51, 'push'),
      { id: 52, event: 'pull_request', status: 'in_progress' },
    ]
    expect(stands({ runsOn: () => none })).toMatchObject({ stands: false })
    expect(stands({ runsOn: () => [] })).toMatchObject({ stands: false })
  })

  test('a direct push (no merged pull request for this commit) runs the full gate', () => {
    expect(stands({ pullsOf: () => [] })).toMatchObject({
      stands: false,
      reason: expect.stringContaining('direct push'),
    })
    expect(stands({ pullsOf: () => [{ ...pull, merged: false }] })).toMatchObject({ stands: false })
    expect(stands({ pullsOf: () => [{ ...pull, mergeSha: 'd'.repeat(40) }] })).toMatchObject({
      stands: false,
    })
    expect(stands({ pullsOf: () => [pull, { ...pull, number: 8 }] })).toMatchObject({
      stands: false,
    })
  })

  test('a head that lacks the master tip the push moved from runs the full gate', () => {
    expect(stands({ contains: () => false })).toMatchObject({ stands: false })
  })

  test('the head is compared with the base the push names', () => {
    const asked: string[] = []
    judge({
      ports: ports({
        contains: (head, ancestor) => {
          asked.push(`${head}:${ancestor}`)
          return true
        },
      }),
      sha: SHA,
      base: BASE,
    })
    expect(asked).toEqual([`${HEAD}:${BASE}`])
  })

  test('no known base (absent or an all-zero before) runs the full gate', () => {
    expect(judge({ ports: ports(), sha: SHA })).toMatchObject({ stands: false })
    expect(judge({ ports: ports(), sha: SHA, base: '0'.repeat(40) })).toMatchObject({
      stands: false,
    })
  })

  test('a red master runs the full gate, a cancelled or running run does not make it red', () => {
    const red: Run = { id: 91, status: 'completed', conclusion: 'failure', url: 'https://ci/91' }
    expect(stands({ branchRuns: () => [red, green(80)] })).toMatchObject({
      stands: false,
      reason: expect.stringContaining('failure'),
    })
    const noise: Run[] = [
      { id: 93, status: 'in_progress' },
      { id: 92, status: 'completed', conclusion: 'cancelled' },
      { id: 89, status: 'completed', conclusion: 'skipped' },
      green(80),
    ]
    expect(stands({ branchRuns: () => noise })).toMatchObject({ stands: true })
  })

  test('a lookup that failed runs the full gate and never throws', () => {
    const lookups: (keyof ProvenPorts)[] = ['branchRuns', 'pullsOf', 'treeOf', 'contains', 'runsOn']
    for (const name of lookups)
      expect(stands({ [name]: () => null })).toMatchObject({ stands: false })
  })
})

describe('report', () => {
  test('a standing run is the output and the summary names the head run', () => {
    const { output, summary } = report(stands())
    expect(output).toBe('run=50\n')
    expect(summary).toContain('https://ci/50')
    expect(summary).toContain(HEAD)
  })

  test('the full gate leaves the output empty and says why', () => {
    const { output, summary } = report(stands({ pullsOf: () => [] }))
    expect(output).toBe('run=\n')
    expect(summary).toStartWith('Full gate:')
  })
})
