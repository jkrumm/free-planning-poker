import { expect, test } from 'bun:test'
import { asEdge } from './edge'

const asked = (accept: string) =>
  new Request('http://lab.test/a', { headers: { 'accept-encoding': accept } })

const file = (type: string) =>
  new Response('x'.repeat(2000), { status: 200, headers: { 'content-type': type } })

test('text goes out gzipped to a browser that takes it, as the edge sends it', async () => {
  for (const type of [
    'text/javascript;charset=utf-8',
    'text/css',
    'text/html',
    'application/json',
  ]) {
    const sent = await asEdge(asked('gzip, br, zstd'), file(type))
    expect(sent.headers.get('content-encoding')).toBe('gzip')
    expect(new TextDecoder().decode(Bun.gunzipSync(await sent.bytes()))).toBe('x'.repeat(2000))
  }
})

test('a font, which is compressed already, and a browser without gzip get the bytes as they are', async () => {
  for (const [accept, type] of [
    ['gzip', 'font/woff2'],
    ['identity', 'text/css'],
  ] as const) {
    const sent = await asEdge(asked(accept), file(type))
    expect(sent.headers.get('content-encoding')).toBeNull()
    expect(await sent.text()).toBe('x'.repeat(2000))
  }
})
