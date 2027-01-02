import { afterAll, beforeAll, expect, test } from 'bun:test'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliDecompressSync } from 'node:zlib'
import { createSpa, type Spa } from './spa.ts'

const SCRIPT = 'export const room = "planning poker"\n'.repeat(200)
const ASSET = '/_room/assets/index-DQEltZwA.js'

let dir = ''
let spa: Spa

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'fpp-spa-'))
  await mkdir(join(dir, 'assets'))
  await Bun.write(join(dir, 'index.html'), '<title>Room</title>')
  await Bun.write(join(dir, 'assets/index-DQEltZwA.js'), SCRIPT)
  await Bun.write(join(dir, 'assets/face-DQEltZwA.png'), SCRIPT)
  spa = createSpa(dir) as Spa
})

afterAll(() => rm(dir, { recursive: true, force: true }))

async function ask(path: string, accept?: string, method = 'GET'): Promise<Response> {
  const headers: Record<string, string> = accept === undefined ? {} : { 'accept-encoding': accept }
  const response = await spa(new Request(`http://room.test${path}`, { method, headers }))
  return response as Response
}

const bytes = async (response: Response) => new Uint8Array(await response.arrayBuffer())

test('a built script is answered in brotli where the browser takes it', async () => {
  const response = await ask(ASSET, 'gzip, deflate, br')
  expect(response.headers.get('content-encoding')).toBe('br')
  expect(response.headers.get('vary')).toBe('accept-encoding')
  expect(response.headers.get('content-type')).toStartWith('text/javascript')
  expect(brotliDecompressSync(await bytes(response)).toString()).toBe(SCRIPT)
})

test('gzip answers a browser without brotli, and a HEAD says the same', async () => {
  const response = await ask(ASSET, 'gzip ;q=1, br ; q=0')
  expect(response.headers.get('content-encoding')).toBe('gzip')
  const body = await bytes(response)
  expect(new TextDecoder().decode(Bun.gunzipSync(body))).toBe(SCRIPT)
  const head = await ask(ASSET, 'gzip', 'HEAD')
  expect(head.headers.get('content-encoding')).toBe('gzip')
  expect(head.headers.get('content-length')).toBe(String(body.length))
})

test('a client that names no encoding, and a picture, get the file as it is', async () => {
  const plain = await ask(ASSET)
  expect(plain.headers.get('content-encoding')).toBeNull()
  expect(await plain.text()).toBe(SCRIPT)
  const picture = await ask('/_room/assets/face-DQEltZwA.png', 'gzip, br')
  expect(picture.headers.get('content-encoding')).toBeNull()
})

test('the shell names the address it is asked for on this origin, without query', async () => {
  const other = await mkdtemp(join(tmpdir(), 'fpp-spa-url-'))
  await Bun.write(
    join(other, 'index.html'),
    '<meta property="og:url" content="https://free-planning-poker.com/room" />',
  )
  const pageOf = async (origin: string | undefined, path: string) => {
    const serve = createSpa(other, origin) as Spa
    return (await serve(new Request(`http://room.test${path}`)))!.text()
  }
  expect(await pageOf('https://beta.test', '/room/team-alpha?from=teams')).toBe(
    '<meta property="og:url" content="https://beta.test/room/team-alpha" />',
  )
  expect(await pageOf(undefined, '/room/482913')).toBe(
    '<meta property="og:url" content="https://free-planning-poker.com/room/482913" />',
  )
  await rm(other, { recursive: true, force: true })
})

test("the room's shell is compressed too", async () => {
  const response = await ask('/room/sprint', 'gzip')
  expect(response.headers.get('content-encoding')).toBe('gzip')
  expect(new TextDecoder().decode(Bun.gunzipSync(await bytes(response)))).toContain(
    '<title>Join sprint</title>',
  )
})
