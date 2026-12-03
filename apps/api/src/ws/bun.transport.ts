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
import type { ServerWebSocket } from 'bun'
import {
  admit,
  encode,
  MAX_BODY_BYTES,
  peers,
  type RoomServer,
  type RoomServerOptions,
  slugOfPath,
  SOCKET_OPTIONS,
  STOP_TIMEOUT_MS,
  topicOf,
  within,
} from './edge.ts'

type Data = { readonly id: ConnectionId; readonly room: RoomKey; readonly ip: string }

export async function serveBun(options: RoomServerOptions): Promise<RoomServer> {
  const sockets = new Map<ConnectionId, ServerWebSocket<Data>>()
  const origins = new Set(options.origins)
  const emptied: (() => void)[] = []
  const empty = () =>
    sockets.size === 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          emptied.push(resolve)
        })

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
        ? new Request(new URL(`http://localhost${incoming.url}`), incoming)
        : incoming
      if (slugOfPath(new URL(request.url).pathname) === undefined) {
        peers.set(request, bun.requestIP(incoming)?.address ?? '')
        return (await options.spa?.(request)) ?? http.handle(request)
      }
      const admission = await admit(request, {
        origins,
        rooms: options.rooms,
        clientIpHeader: options.clientIpHeader,
        peer: bun.requestIP(incoming)?.address ?? '',
      })
      if (!admission.ok) return admission.response
      const data: Data = { id: crypto.randomUUID(), room: admission.room, ip: admission.ip }
      if (bun.upgrade(incoming, { data })) return undefined
      return new Response('expected a WebSocket upgrade', { status: 426 })
    },
    websocket: {
      ...SOCKET_OPTIONS,
      open(ws) {
        sockets.set(ws.data.id, ws)
        runtime.open(ws.data.id, { room: ws.data.room, ip: ws.data.ip })
      },
      message(ws, message) {
        // The protocol is JSON text; a binary frame reaches the runtime as no frame at all and is refused there.
        runtime.receive(ws.data.id, typeof message === 'string' ? message : '').catch(failed)
      },
      close(ws) {
        sockets.delete(ws.data.id)
        runtime.closed(ws.data.id)
        if (sockets.size === 0) for (const resolve of emptied.splice(0)) resolve()
      },
    },
  })

  const room: RoomServer = {
    port: server.port ?? options.port,
    runtime,
    transport,
    async drain(timeoutMs = STOP_TIMEOUT_MS) {
      const { clock } = options.ports
      const deadline = clock.now() + timeoutMs
      const left = () => Math.max(0, deadline - clock.now())
      await within(runtime.drain(), left(), clock)
      // The clients answer the 4002 with their own close; a socket that never does is cut by `close`.
      await within(empty(), left(), clock)
    },
    async close(timeoutMs = STOP_TIMEOUT_MS) {
      // Bun 1.4.4 resolves a stop after server-side closes (issue 36223, docs/v9/evidence/transport.md); the race stays.
      // basalt-server's drainListener takes this step once a release exports it (1.0.0 does not).
      await within(server.stop(), timeoutMs, options.ports.clock)
      void server.stop(true)
    },
    async stop(timeoutMs = STOP_TIMEOUT_MS) {
      const { clock } = options.ports
      const deadline = clock.now() + timeoutMs
      await room.drain(timeoutMs)
      await room.close(Math.max(0, deadline - clock.now()))
    },
  }
  return room
}
