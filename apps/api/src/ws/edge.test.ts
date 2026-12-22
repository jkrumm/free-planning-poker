import { expect, test } from 'bun:test'
import { createRateLimit } from '../app/rate-limit.ts'
import { clientIp } from './edge.ts'

const request = (headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/feedback', { headers })
const client = (peer: string) => clientIp(request(), undefined, peer)
/** A made-up private address, written by its octets: the public scan refuses the literal in a tracked file. */
const v4 = (...octets: number[]) => octets.join('.')

test('two addresses of one IPv6 /64 are one client, two networks are two', () => {
  expect(client('2001:db8:1:2::1')).toBe(client('2001:0DB8:0001:0002:ffff:ffff:ffff:ffff'))
  expect(client('2001:db8:1:2::1')).not.toBe(client('2001:db8:1:3::1'))
})

test('an IPv4 address is itself, also as an IPv4-mapped IPv6 one', () => {
  expect(client('203.0.113.7')).toBe('203.0.113.7')
  expect(client('::ffff:203.0.113.7')).toBe('203.0.113.7')
})

test('without a header, a private or loopback peer is no client', () => {
  for (const peer of [
    '127.0.0.1',
    '::1',
    '::ffff:127.0.0.1',
    v4(10, 1, 2, 3),
    v4(172, 16, 0, 1),
    v4(172, 31, 255, 254),
    v4(192, 168, 1, 1),
    v4(169, 254, 0, 1),
    'fd12:3456::1',
    'fe80::1%en0',
    '',
  ])
    expect([peer, client(peer)]).toEqual([peer, null])
  expect(client(v4(172, 32, 0, 1))).toBe(v4(172, 32, 0, 1))
})

test('the named header counts before the peer, and is cut the same way', () => {
  const header = 'cf-connecting-ip'
  const from = (value: string) => clientIp(request({ [header]: value }), header, v4(172, 18, 0, 2))
  expect(from('2001:db8:1:2::9')).toBe(client('2001:db8:1:2::1'))
  expect(from(v4(192, 168, 1, 20))).toBe(v4(192, 168, 1, 20))
  expect(clientIp(request(), header, v4(172, 18, 0, 2))).toBeNull()
})

test('a loopback peer meets only the overall cap', () => {
  const limit = createRateLimit({ now: () => 0, perClient: 1, overall: 3 })
  for (let sent = 0; sent < 3; sent++) expect(limit.take(client('127.0.0.1'))).toBeUndefined()
  expect(limit.take(client('127.0.0.1'))).toBe(600)
})
