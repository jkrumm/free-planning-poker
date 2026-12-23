import { describe, expect, test } from 'bun:test'

import { addressesOf, ask, check } from './v1-addresses.ts'

const hex = (text: string): string =>
  [...new TextEncoder().encode(text)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

const answer = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers })

describe('addressesOf', () => {
  test('a number per room and its name as parseV1Address maps it, each once', () => {
    const v1 = addressesOf([
      `12\t${hex('Team Rocket')}`,
      '345\t',
      `678\t${hex('  Über Team ')}`,
      `12\t${hex('team-rocket')}`,
      '',
    ])
    expect(v1.addresses).toEqual(['12', '345', '678', 'team-rocket', 'uber-team'])
    expect(v1).toMatchObject({ numbers: 3, names: 3, unmappable: 0, badNumbers: 0 })
  })

  test('a name with nothing valid left is counted, not asked', () => {
    const v1 = addressesOf([`7\t${hex('!!!')}`, `8\t${hex('new')}`])
    expect(v1.addresses).toEqual(['7', '8'])
    expect(v1.unmappable).toBe(2)
  })

  test('a room with no number or a negative one is counted, not dropped', () => {
    const v1 = addressesOf(['-4\t', 'NULL\t', '0\t', '9\t'])
    expect(v1.addresses).toEqual(['0', '9'])
    expect(v1.badNumbers).toBe(2)
  })
})

describe('ask', () => {
  test('held and released are the room, free is not', async () => {
    const reply = (state: string) =>
      (() => Promise.resolve(answer(200, { state }))) as unknown as typeof fetch
    expect(await ask({ origin: 'https://x.test', address: '1', fetch: reply('held') })).toBe('room')
    expect(
      await ask({
        origin: 'https://x.test',
        address: '1',
        fetch: reply('released'),
      }),
    ).toBe('room')
    expect(await ask({ origin: 'https://x.test', address: '1', fetch: reply('free') })).toBe('free')
  })

  test('a 429 waits for Retry-After and asks again', async () => {
    const waits: number[] = []
    let calls = 0
    const fetch = (() => {
      calls += 1
      return Promise.resolve(
        calls === 1 ? answer(429, {}, { 'retry-after': '3' }) : answer(200, { state: 'held' }),
      )
    }) as unknown as typeof globalThis.fetch
    const result = await ask({
      origin: 'https://x.test',
      address: '1',
      fetch,
      wait: (ms) => {
        waits.push(ms)
        return Promise.resolve()
      },
    })
    expect(result).toBe('room')
    expect(waits).toEqual([3000])
  })

  test('another status is neither', async () => {
    const fetch = (() => Promise.resolve(answer(503, {}))) as unknown as typeof globalThis.fetch
    expect(await ask({ origin: 'https://x.test', address: '1', fetch })).toBe('other')
  })
})

test('check counts every answer once', async () => {
  const asked: string[] = []
  const fetch = ((url: string) => {
    asked.push(url)
    return Promise.resolve(answer(200, { state: url.endsWith('/9') ? 'free' : 'held' }))
  }) as unknown as typeof globalThis.fetch
  const counts = await check({
    origin: 'https://x.test',
    addresses: ['1', '2', '9'],
    fetch,
    parallel: 2,
  })
  expect(counts).toEqual({ room: 2, free: 1, other: 0 })
  expect(asked.toSorted()).toEqual([
    'https://x.test/api/rooms/1',
    'https://x.test/api/rooms/2',
    'https://x.test/api/rooms/9',
  ])
})
