import { describe, expect, test } from 'bun:test'
import { crawlers } from '../src/lib/robots.ts'
import { type Answer, failures, probe, probedCrawlers, probes } from './bot-probe.ts'

const origin = 'https://next.example.com'
const url = `${origin}/guide`

describe('probes', () => {
  test('asks /guide of the origin as each of the three crawlers, each user agent naming its token', () => {
    const requests = probes(origin)
    expect(requests.map((request) => request.bot)).toEqual([
      'Googlebot',
      'OAI-SearchBot',
      'ClaudeBot',
    ])
    for (const request of requests) {
      expect(request.url).toBe(url)
      expect(request.userAgent).toContain(`${request.bot}/1.0`)
    }
  })

  test('a trailing slash on the origin does not make a double slash', () => {
    expect(probes(`${origin}/`)[0]?.url).toBe(url)
  })

  test('every probed crawler is one robots.ts names, so the probe follows that list', () => {
    for (const bot of probedCrawlers) expect(crawlers).toContain(bot)
  })
})

describe('probe', () => {
  test('keeps the status each crawler got and the error a request raised', async () => {
    const answers = await probe(origin, async (_url, userAgent) => {
      if (userAgent.includes('ClaudeBot')) throw new Error('connection reset')
      return userAgent.includes('OAI-SearchBot') ? 301 : 200
    })
    expect(answers).toEqual([
      { bot: 'Googlebot', url, status: 200 },
      { bot: 'OAI-SearchBot', url, status: 301 },
      { bot: 'ClaudeBot', url, error: 'connection reset' },
    ])
  })
})

describe('failures', () => {
  test('passes when every crawler got 200', () => {
    const answers: Answer[] = probedCrawlers.map((bot) => ({ bot, url, status: 200 }))
    expect(failures(answers)).toEqual([])
  })

  test('names each crawler whose answer is not 200, with its status', () => {
    expect(
      failures([
        { bot: 'Googlebot', url, status: 200 },
        { bot: 'OAI-SearchBot', url, status: 403 },
        { bot: 'ClaudeBot', url, status: 301 },
      ]),
    ).toEqual([
      `OAI-SearchBot answered 403 for ${url}, not 200`,
      `ClaudeBot answered 301 for ${url}, not 200`,
    ])
  })

  test('names a request that raised, with the error', () => {
    expect(failures([{ bot: 'Googlebot', url, error: 'timeout' }])).toEqual([
      `Googlebot failed (timeout) for ${url}, not 200`,
    ])
  })
})
