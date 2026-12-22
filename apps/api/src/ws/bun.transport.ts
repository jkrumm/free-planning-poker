/**
 * The transport port on `Bun.serve`'s native WebSocket handler, beside Elysia's fetch for every `/api` route and the
 * built room app's handler for `/room*` and `/_room/*` (docs/v9/evidence/transport.md). Publish goes to Bun's topic of the room, so one call serves every seat.
 */
import {
  createRoomRuntime,
  type ConnectionId,
  type RoomKey,
  type Transport,
} from '@fpp/room-core/server'
import type { Slug } from '@fpp/room-core/types'
import { ATTR, SPAN } from '@fpp/telemetry/names'
import type { ServerWebSocket } from 'bun'
import { AsyncLocalStorage } from 'node:async_hooks'
import { drainListener, drainSockets } from 'basalt-server/lifecycle'
import { SpanKind, SpanStatusCode, withSpan } from 'basalt-server/telemetry'
import {
  admit,
  clientSockets,
  encode,
  MAX_BODY_BYTES,
  peers,
  refused,
  type RoomServer,
  type RoomServerOptions,
  slugOfPath,
  SOCKET_OPTIONS,
  STOP_TIMEOUT_MS,
  topicOf,
  within,
} from './edge.ts'

type Data = {
  readonly id: ConnectionId
  readonly room: RoomKey
  readonly slug: Slug
  readonly ip: string | null
}

/**
 * The async context of this module's import, outside every span. Bun calls `open` from inside `upgrade`: upgraded from
 * within the upgrade's span, what the socket starts there would hang under a span that has ended.
 */
const outside = AsyncLocalStorage.snapshot()

export async function serveBun(options: RoomServerOptions): Promise<RoomServer> {
  const sockets = new Map<ConnectionId, ServerWebSocket<Data>>()
  // The set the drain closes and waits on: `open` adds, `close` deletes (basalt-server's WEBSOCKETS.md).
  const live = new Set<ServerWebSocket<Data>>()
  const origins = new Set(options.origins)
  const perClient = clientSockets()

  const transport: Transport = {
    send(conn, frame) {
      sockets.get(conn)?.send(encode(frame), false)
    },
    subscribe(conn, room) {
      sockets.get(conn)?.subscribe(topicOf(room))
    },
    unsubscribe(conn, room) {
      sockets.get(conn)?.unsubscribe(topicOf(room))
    },
    publish(room, frame) {
      server.publish(topicOf(room), encode(frame), false)
    },
    close(conn, code, reason) {
      sockets.get(conn)?.close(code, reason)
    },
  }
  const runtime = createRoomRuntime({ ...options.ports, transport }, options.runtime)
  const http = options.http(runtime)
  const failed = (error: unknown) => options.ports.telemetry.failure(error, { action: 'cmd' })

  const server = Bun.serve<Data>({
    port: options.port,
    // The largest body is a message of two thousand characters; Bun's default would take 128 MB from anyone.
    maxRequestBodySize: MAX_BODY_BYTES,
    ...(options.hostname === undefined ? {} : { hostname: options.hostname }),
    async fetch(incoming, bun) {
      // Bun gives a relative request.url when the client sent no Host (HTTP/1.0 health checks); every reader below takes an absolute one.
      const request = incoming.url.startsWith('/')
        ? new Request(`http://localhost${incoming.url}`, incoming)
        : incoming
      if (slugOfPath(new URL(request.url).pathname) === undefined) {
        peers.set(request, bun.requestIP(incoming)?.address ?? '')
        return (await options.spa?.(request)) ?? http.handle(request)
      }
      // Elysia never sees this request, so its `requestSpan` does not either. The route is the pattern, never the path.
      return withSpan(
        SPAN.UPGRADE,
        {
          kind: SpanKind.SERVER,
          attributes: { [ATTR.HTTP_METHOD]: 'GET', [ATTR.HTTP_ROUTE]: '/api/ws/:slug' },
        },
        async (span) => {
          const answered = (status: number) => {
            span.setAttribute(ATTR.HTTP_STATUS, status)
            if (status >= 500) span.setStatus({ code: SpanStatusCode.ERROR })
          }
          const admission = await admit(request, {
            origins,
            rooms: options.rooms,
            clientIpHeader: options.clientIpHeader,
            peer: bun.requestIP(incoming)?.address ?? '',
          })
          if (!admission.ok) {
            answered(admission.response.status)
            return admission.response
          }
          const { room: key, slug, ip } = admission
          // Nothing is awaited from here to `open`, which counts the socket: upgrades side by side cannot pass together.
          if (perClient.full(ip)) {
            answered(429)
            return refused(429).response
          }
          const data: Data = { id: crypto.randomUUID(), room: key, slug, ip }
          if (outside(() => bun.upgrade(incoming, { data }))) {
            answered(101)
            return undefined
          }
          answered(426)
          return new Response('expected a WebSocket upgrade', { status: 426 })
        },
      )
    },
    websocket: {
      ...SOCKET_OPTIONS,
      open(ws) {
        sockets.set(ws.data.id, ws)
        live.add(ws)
        const { id, room: key, slug, ip } = ws.data
        perClient.opened(ip)
        runtime.open(id, { room: key, ip, seated: () => options.rooms.seated(slug, key) })
      },
      message(ws, message) {
        // The protocol is JSON text; a binary frame reaches the runtime as no frame at all and is refused there.
        runtime.receive(ws.data.id, typeof message === 'string' ? message : '').catch(failed)
      },
      close(ws) {
        sockets.delete(ws.data.id)
        live.delete(ws)
        perClient.closed(ws.data.ip)
        runtime.closed(ws.data.id)
      },
    },
  })

  const room: RoomServer = {
    port: server.port ?? options.port,
    runtime,
    transport,
    async drain(timeoutMs = STOP_TIMEOUT_MS) {
      await within(runtime.drain(), timeoutMs, options.ports.clock)
    },
    // The clients answer the 4002 with their own close; a socket that never does is cut by `close`.
    async drainSockets(timeoutMs = STOP_TIMEOUT_MS) {
      await drainSockets(live, { boundMs: timeoutMs })
      return live.size
    },
    async close(timeoutMs = STOP_TIMEOUT_MS) {
      // Bun 1.4.4 resolves a stop after server-side closes (issue 36223, docs/v9/evidence/transport.md): drainListener bounds it.
      await drainListener(server, 0, timeoutMs)
      void server.stop(true)
    },
    async stop(timeoutMs = STOP_TIMEOUT_MS) {
      const { clock } = options.ports
      const deadline = clock.now() + timeoutMs
      await room.drain(timeoutMs)
      await room.drainSockets(Math.max(0, deadline - clock.now()))
      await room.close(Math.max(0, deadline - clock.now()))
    },
  }
  return room
}
