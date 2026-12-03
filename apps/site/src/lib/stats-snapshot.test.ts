import { describe, expect, test } from 'bun:test'
import { parseStats } from '../components/stats/contract.ts'
import seed from '../data/stats.seed.json'
import fixture from '../../test/fixtures/stats.json'
import { resolveSnapshot } from './stats-snapshot.ts'

const api = 'https://api.example.com/api/stats'
const page = 'https://example.com/analytics.json'
const answers =
  (by: Record<string, () => Response>) =>
  async (url: string): Promise<Response> => {
    const answer = by[url]
    if (answer === undefined) throw new Error('connection refused')
    return answer()
  }
const resolve = (by: Record<string, () => Response>) =>
  resolveSnapshot({ statsUrl: api, snapshotUrl: page, fetcher: answers(by) })

const live = { ...fixture, tablesOpen: 7 }

describe('the snapshot of a build', () => {
  test("is the API's answer", async () => {
    const result = await resolve({
      [api]: () => Response.json(fixture),
      [page]: () => Response.json(live),
    })
    expect(result.source).toBe('api')
    expect(result.stats.tablesOpen).toBe(fixture.tablesOpen)
  })

  test.each([
    ['refuses the connection', undefined],
    ['answers 503', () => Response.json({ error: 'unavailable' }, { status: 503 })],
    ['answers another version', () => Response.json({ ...fixture, version: 2 })],
    ['answers no JSON', () => new Response('<!doctype html>')],
  ])('is what the live page serves when the API %s', async (_, answer) => {
    const result = await resolve({
      ...(answer && { [api]: answer }),
      [page]: () => Response.json(live),
    })
    expect(result.source).toBe('live-page')
    expect(result.stats.tablesOpen).toBe(7)
  })

  test('is the committed seed with its date when neither answers', async () => {
    const result = await resolve({ [page]: () => new Response('gone', { status: 404 }) })
    expect(result.source).toBe('seed')
    expect(result.stats).toEqual(parseStats(seed) as typeof result.stats)
    expect(Date.parse(result.stats.computedAt)).not.toBeNaN()
  })
})

describe('parseStats', () => {
  test('drops a field it does not know and keeps the answer', () => {
    expect(parseStats({ ...fixture, added: 1 })).toEqual(parseStats(fixture) as never)
  })

  test('reads an answer from before the peaks of open tables as one without them', () => {
    expect(parseStats({ ...fixture, tablesOpenByDay: undefined })?.tablesOpenByDay).toEqual([])
  })

  test.each([
    ['a missing total', { ...fixture, totals: { rounds: 1 } }],
    ['a figure that is text', { ...fixture, tablesOpen: '3' }],
    ['no date', { ...fixture, computedAt: 'soon' }],
    ['null', null],
  ])('refuses %s', (_, answer) => {
    expect(parseStats(answer)).toBeUndefined()
  })
})
