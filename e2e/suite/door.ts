/**
 * The factory's door for the native run: a stub on a port of its own, so the API's feedback route has an upstream and
 * the feedback test can read what it was sent. It keeps each request in memory and answers the suite's read at
 * `/received`; nothing else of the suite listens on its port.
 */
export type Door = {
  /** The origin the test reads: `http://127.0.0.1:<port>`. */
  readonly origin: string
  /** `FACTORY_FEEDBACK_URL`: the door's full URL, app included, as the API posts to it. */
  readonly url: string
  readonly token: string
  readonly stop: () => void
}

export type Received = {
  readonly path: string
  readonly authorization: string | null
  readonly body: string
}

export function startDoor(port: number): Door {
  const received: Received[] = []
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port,
    async fetch(request) {
      const { pathname } = new URL(request.url)
      if (request.method === 'GET' && pathname === '/received') return Response.json(received)
      if (request.method !== 'POST') return new Response('not found', { status: 404 })
      received.push({
        path: pathname,
        authorization: request.headers.get('authorization'),
        body: await request.text(),
      })
      return Response.json({ ok: true })
    },
  })
  const origin = `http://127.0.0.1:${port}`
  return {
    origin,
    url: `${origin}/feedback/free-planning-poker`,
    token: 'e2e-door-token',
    stop: () => {
      void server.stop(true)
    },
  }
}
