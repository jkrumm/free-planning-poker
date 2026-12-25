/**
 * The API on a private Postgres for the server tier: in this process (`startApi`), or as its own process from
 * `src/main.ts` (`spawnApi`), which a test can kill. The test passes the port in, from `freePort()`.
 */
import { sql } from 'drizzle-orm'
import { startServerProcess } from 'basalt-server/test'
import { Effect, ManagedRuntime } from 'effect'
import { ApiOptions, apiLayer, type Deps } from '../src/app/compose.ts'
import type { Env } from '../src/env.ts'
import { rowsOf } from '../src/db/sql.ts'
import { parseEnv } from '../src/env.ts'
import { createApiTelemetry } from '../src/telemetry.ts'
import { serveBun } from '../src/ws/bun.transport.ts'
import type { ServerFrame } from '@fpp/room-core/types'
import { ORIGIN, type TestClient } from './contract/client.ts'
import type { DbClient } from './db.ts'
import { ENV } from './support.ts'

const MAIN = new URL('../src/main.ts', import.meta.url).pathname

export { type DbClient, prepare } from './db.ts'

/** The API's layer as a runtime, for a test that serves it in this process: `options` for the listener, `close` disposes. */
export async function composeApi(env: Env, deps: Deps) {
  const runtime = ManagedRuntime.make(apiLayer(env, deps))
  const options = await runtime.runPromise(Effect.service(ApiOptions))
  return { options, close: () => runtime.dispose() }
}

const envFor = (url: string, port: number) => ({
  ...ENV,
  DATABASE_URL: url,
  PORT: String(port),
  ALLOWED_ORIGINS: ORIGIN,
  APP_VERSION: 'test',
})

/** What both kinds of API offer a test: its socket and HTTP addresses. */
export type Endpoint = {
  readonly port: number
  readonly ws: (slug: string) => string
  readonly http: (path: string, init?: RequestInit) => Promise<Response>
}

const endpoint = (port: number): Endpoint => ({
  port,
  ws: (slug) => `ws://127.0.0.1:${port}/api/ws/${slug}`,
  http: (path, init) =>
    fetch(`http://127.0.0.1:${port}/api${path}`, {
      ...init,
      // oxlint-disable-next-line typescript/no-misused-spread -- every caller passes a plain object of headers
      headers: { 'content-type': 'application/json', ...init?.headers },
    }),
})

export async function startApi(
  url: string,
  port: number,
  options: {
    readonly now?: () => number
    readonly env?: Readonly<Record<string, string>>
    /** Takes what the API records as an error, in place of the facade's own. */
    readonly recordError?: (this: void, error: unknown) => void
  } = {},
) {
  const env = parseEnv({ ...envFor(url, port), ...options.env })
  const telemetry = createApiTelemetry(env)
  const { recordError } = options
  const api = await composeApi(env, {
    now: options.now ?? Date.now,
    telemetry:
      recordError === undefined
        ? telemetry
        : { ...telemetry, server: { ...telemetry.server, recordError } },
  })
  const server = await serveBun({ ...api.options, hostname: '127.0.0.1' })
  return {
    ...endpoint(port),
    server,
    async stop() {
      await server.stop()
      await api.close()
    },
  }
}

/** The API as its own process, started by basalt-server, which waits for `/api/health`; a test ends it by signal. */
export async function spawnApi(
  url: string,
  port: number,
  extra: Readonly<Record<string, string>> = {},
) {
  // The Bun that runs the test runs the API too, so a test proves the pinned release where the runner is pinned.
  const server = await startServerProcess({
    entry: MAIN,
    env: { ...process.env, ...envFor(url, port), ...extra },
    port,
    healthPath: '/api/health',
  })
  return {
    ...endpoint(port),
    output: () => server.output(),
    /** Sends the signal and resolves with the exit code once the process has exited. */
    kill: async (signal: 'SIGKILL' | 'SIGTERM' = 'SIGKILL') => {
      if (signal === 'SIGKILL') server.kill()
      // stop() waits for the exit; after kill() its SIGTERM finds nothing left to end.
      return (await server.stop()).code
    },
  }
}

export const query = async <Row>(client: DbClient, statement: ReturnType<typeof sql>) =>
  rowsOf<Row>(await client.db.execute(statement))

/** The room id an address leads to. */
export async function roomIdOf(client: DbClient, slug: string): Promise<number> {
  const [row] = await query<{ room_id: string }>(
    client,
    sql`SELECT room_id FROM fpp.room_slug WHERE slug = ${slug}`,
  )
  if (row === undefined) throw new Error(`no room at ${slug}`)
  return Number(row.room_id)
}

/** The seq of a room's stored snapshot, or -1 without one. */
export async function storedSeq(client: DbClient, roomId: number): Promise<number> {
  const [row] = await query<{ seq: string | null }>(
    client,
    sql`SELECT (state->>'seq') AS seq FROM fpp.room_snapshot WHERE room_id = ${roomId}`,
  )
  return row?.seq === null || row?.seq === undefined ? -1 : Number(row.seq)
}

type Evt = Extract<ServerFrame, { frame: 'evt' }>

/** An event of the room, received before or after the last frame the client waited for. */
export function eventOf<T extends Evt['type']>(
  client: TestClient,
  type: T,
): Promise<Extract<Evt, { type: T }>> {
  const seen = client.frames.find((frame) => frame.frame === 'evt' && frame.type === type)
  if (seen !== undefined) return Promise.resolve(seen as Extract<Evt, { type: T }>)
  return client.next('evt', (frame) => frame.type === type) as Promise<Extract<Evt, { type: T }>>
}

/** Creates a room over HTTP; its primary address. */
export async function createRoom(api: Endpoint, name?: string): Promise<string> {
  const response = await api.http('/rooms', {
    method: 'POST',
    body: JSON.stringify(name === undefined ? {} : { name }),
  })
  if (response.status !== 201) throw new Error(`POST /rooms answered ${response.status}`)
  return ((await response.json()) as { slug: string }).slug
}
