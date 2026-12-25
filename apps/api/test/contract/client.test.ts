import { expect, test } from 'bun:test'
import { freePort } from 'basalt-server/test'
import { join, TestClient } from './client.ts'

test('a wait that is open when the socket closes, or starts after it, rejects with the close code', async () => {
  const server = Bun.serve({
    port: await freePort(),
    hostname: '127.0.0.1',
    fetch: (request, self) =>
      self.upgrade(request) ? undefined : new Response(null, { status: 400 }),
    websocket: { message: (socket) => socket.close(4001, 'refused') },
  })
  const url = `ws://127.0.0.1:${server.port}/`
  try {
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(join(url, { name: 'Ada' })).rejects.toThrow('4001')
    const client = await TestClient.open(url)
    client.send({ frame: 'ping' })
    await client.closed
    // oxlint-disable-next-line typescript/await-thenable -- as above
    await expect(client.next('pong')).rejects.toThrow('4001')
  } finally {
    await server.stop(true)
  }
}, 5_000)
