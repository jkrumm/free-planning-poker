/** What the API's tests share that is not a port: a room API that serves no room, for servers that test sockets only. */
import type { MessagesApi } from '../src/http/messages.ts'
import type { BrowserLogsApi } from '../src/http/otel.ts'
import type { RoomsApi } from '../src/http/rooms.ts'
import type { StatsApi } from '../src/http/stats.ts'

export const NO_ROOMS: RoomsApi = {
  create: async () => ({ ok: false, error: 'unavailable' }),
  lookup: async () => ({ ok: true, room: { state: 'free' } }),
  setAccess: async () => ({ ok: false, error: 'unknown_room' }),
  setName: async () => ({ ok: false, error: 'unknown_room' }),
  topics: async () => ({ ok: false, error: 'unknown_room' }),
  summary: async () => ({ ok: false, error: 'unknown_room' }),
}

/** A stats API that has nothing to say, for servers that test other routes. */
export const NO_STATS: StatsApi = { read: async () => ({ ok: false, error: 'unavailable' }) }
/** A messages API that sends nothing, for servers that test rooms only. */
export const NO_MESSAGES: MessagesApi = {
  contact: async () => ({ ok: false, error: 'unavailable' }),
  feedback: async () => ({ ok: false, error: 'unavailable' }),
}

/** A browser logs API that drops everything, for servers that test other routes. */
export const NO_BROWSER_LOGS: BrowserLogsApi = {
  take: () => undefined,
  now: () => 0,
  forward: async () => {},
}

/** The health report of a process that serves and drains nothing, for servers that test other routes. */
export const HEALTHY = async () => ({ status: 'ok' as const, version: 'test', reasons: [] })

/** An environment `parseEnv` accepts; tests add what they test. */
export const ENV = {
  DATABASE_URL: 'postgres://postgres@127.0.0.1:5432/fpp',
  VISITOR_KEY: 'a-test-key-that-is-long-enough-zzzzzz',
} as const
