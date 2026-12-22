/**
 * What every transport adapter shares at the edge of the process: the upgrade check (Origin allowlist, the room's
 * address from the path), the socket options set on purpose, and the encoding of every outgoing frame
 * (docs/v9/protocol.md; docs/v9/ARCHITECTURE.md, Server; rule `transport.md`).
 */
import type {
  Clock,
  RoomKey,
  RoomRuntime,
  RuntimeOptions,
  RuntimePorts,
  TimerHandle,
} from '@fpp/room-core/server'
import { BlockList, isIP, isIPv4, isIPv6 } from 'node:net'
import { parseSlug, type ServerFrame, type Slug } from '@fpp/room-core/types'
import type { App } from '../http/app.ts'
import type { Limited } from '../http/rooms.ts'
import type { Spa } from '../http/spa.ts'

const WS_PREFIX = '/api/ws/'

/** The largest HTTP request body the server reads: the longest message (feedback, 2,000 characters) fits many times over. */
export const MAX_BODY_BYTES = 64 * 1024

/** Bun's WebSocket options, the same for every adapter. */
export const SOCKET_OPTIONS = {
  /**
   * Bun's hard ceiling. The protocol's limit is 16 KB (`RUNTIME_LIMITS.maxFrame`), and the runtime closes a larger
   * frame with 1009; Bun itself would end the connection without a close frame (the client reads 1006), so its
   * ceiling sits above the protocol's and only bounds what one frame can cost.
   */
  maxPayloadLength: 64 * 1024,
  perMessageDeflate: false,
  /** Seconds; above the runtime's 25 s ping and its 60 s silence, so the runtime decides when a socket is dead. */
  idleTimeout: 75,
  /** The application heartbeat is the only one (protocol frames `ping` and `pong`). */
  sendPings: false,
  /** A consumer that buffers more than this is closed: its memory is bounded, never queued. */
  backpressureLimit: 256 * 1024,
  closeOnBackpressureLimit: true,
  publishToSelf: false,
} as const

/**
 * The rooms an address leads to. An address that leads nowhere is refused before the upgrade, and one the directory
 * cannot look up now (its database is away) is answered 503, so the client tries again. A client that asks for too
 * many different addresses is answered 429.
 */
export type RoomDirectory = {
  readonly resolve: (
    slug: Slug,
    client: string | null,
    // oxlint-disable-next-line typescript/no-redundant-type-constituents -- 'unavailable' is a sentinel, never a key
  ) => Promise<RoomKey | null | 'unavailable' | Limited>
  /** A socket opened at this address has taken a seat: the visit that holds the address again. */
  readonly seated: (slug: Slug, room: RoomKey) => void
}

/** Sockets one client may hold open at once. An office shares one address, and a reload may overlap the old socket. */
export const SOCKETS_PER_CLIENT = 200

/** The open sockets of each client; one that cannot be told apart (null) is not counted. */
export function clientSockets() {
  const open = new Map<string, number>()
  return {
    full: (client: string | null) =>
      client !== null && (open.get(client) ?? 0) >= SOCKETS_PER_CLIENT,
    opened(client: string | null) {
      if (client !== null) open.set(client, (open.get(client) ?? 0) + 1)
    },
    closed(client: string | null) {
      if (client === null) return
      const left = (open.get(client) ?? 0) - 1
      if (left > 0) open.set(client, left)
      else open.delete(client)
    },
  }
}

export type RoomServerOptions = {
  readonly port: number
  readonly hostname?: string
  /** Origins allowed to open a room socket, as `scheme://host[:port]`. */
  readonly origins: readonly string[]
  /**
   * The request header that carries the client's address, set by the edge in front of the API (Cloudflare's
   * `cf-connecting-ip`); without it the socket's peer address counts, unless it is private or loopback (`clientIp`).
   */
  readonly clientIpHeader?: string
  /** The HTTP routes, given the runtime they act on; Elysia keeps them whichever adapter carries the sockets. */
  readonly http: (runtime: RoomRuntime) => App
  /** The built room app: the shell and its files (docs/v9/ARCHITECTURE.md, Topology). Absent where no build is there. */
  readonly spa?: Spa
  readonly rooms: RoomDirectory
  readonly ports: Omit<RuntimePorts, 'transport'>
  readonly runtime: RuntimeOptions
}

export type RoomServer = {
  readonly port: number
  readonly runtime: RoomRuntime
  /** The adapter's transport port, for the contract suite and the bake-off. */
  readonly transport: RuntimePorts['transport']
  /**
   * Drains the runtime: every room written and given up, every socket closed with 4002, within `timeoutMs`. The
   * listener still answers, so the proxy reads the 503 of `/api/health`.
   */
  readonly drain: (timeoutMs?: number) => Promise<void>
  /** Waits for the sockets `drain` closed to report closed, within `timeoutMs`; resolves with the number still open. */
  readonly drainSockets: (timeoutMs?: number) => Promise<number>
  /** Lets the requests in flight end, then stops the listener and cuts what is left, within `timeoutMs`. */
  readonly close: (timeoutMs?: number) => Promise<void>
  /** `drain`, `drainSockets`, then `close`, within `timeoutMs` together. */
  readonly stop: (timeoutMs?: number) => Promise<void>
}

/** The room's topic of the pub/sub: one per room. */
export const topicOf = (room: RoomKey) => `room:${room}`

/** The path's slug, or undefined when the path is not a room socket. */
export function slugOfPath(pathname: string): string | undefined {
  if (!pathname.startsWith(WS_PREFIX)) return undefined
  return pathname.slice(WS_PREFIX.length)
}

export type Admission =
  | {
      readonly ok: true
      readonly room: RoomKey
      readonly slug: Slug
      readonly ip: string | null
    }
  | { readonly ok: false; readonly response: Response }

const refused = (status: number, headers: Readonly<Record<string, string>> = {}) => ({
  ok: false as const,
  response: new Response(null, { status, headers: { 'cache-control': 'no-store', ...headers } }),
})

/**
 * Checks a socket's upgrade request before it opens: a foreign or missing Origin is 403 (cross-site WebSocket
 * hijacking), a path that is no room address or an address that leads nowhere is 404, a client with too many sockets
 * or past its number of different addresses is 429. Only the canonical form of an
 * address is accepted; nothing is read from the query string.
 */
export async function admit(
  request: Request,
  deps: {
    readonly origins: ReadonlySet<string>
    readonly rooms: RoomDirectory
    readonly sockets: Pick<ReturnType<typeof clientSockets>, 'full'>
    readonly clientIpHeader?: string | undefined
    /** The socket's peer address. */
    readonly peer: string
  },
): Promise<Admission> {
  const origin = request.headers.get('origin')
  if (origin === null || !deps.origins.has(origin)) return refused(403)
  const raw = slugOfPath(new URL(request.url).pathname)
  const slug = parseSlug(raw)
  if (slug === undefined || slug !== raw) return refused(404)
  const ip = clientIp(request, deps.clientIpHeader, deps.peer)
  const room = await deps.rooms.resolve(slug, ip)
  if (room === 'unavailable') return refused(503)
  if (room === null) return refused(404)
  if (typeof room === 'object') return refused(429, { 'retry-after': String(room.retryAfter) })
  // Last, with nothing awaited between it and the upgrade: upgrades that wait side by side cannot pass it together.
  if (deps.sockets.full(ip)) return refused(429)
  return { ok: true, room, slug, ip }
}

/** An IPv6 address as eight 16-bit groups. `URL` writes it in its one canonical form, an embedded IPv4 as hex. */
function groupsOf(address: string): number[] {
  const canonical = new URL(`http://[${address}]`).hostname.slice(1, -1)
  const [head = '', tail] = canonical.split('::')
  const parse = (part: string) =>
    part === '' ? [] : part.split(':').map((group) => Number.parseInt(group, 16))
  const front = parse(head)
  if (tail === undefined) return front
  const back = parse(tail)
  return [...front, ...Array<number>(8 - front.length - back.length).fill(0), ...back]
}

/** One address as the limits count it: an IPv4 as it is, also when mapped into IPv6, an IPv6 cut to its /64. */
function clientKey(address: string): string {
  const bare = address.split('%')[0] ?? ''
  if (!isIPv6(bare)) return bare
  const groups = groupsOf(bare)
  const [high = 0, low = 0] = groups.slice(6)
  if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff)
    return [high >> 8, high & 0xff, low >> 8, low & 0xff].join('.')
  return `${groups
    .slice(0, 4)
    .map((group) => group.toString(16))
    .join(':')}::/64`
}

/** IPv6's loopback, unique local and link-local networks. */
const LOCAL_V6 = new BlockList()
LOCAL_V6.addAddress('::1', 'ipv6')
LOCAL_V6.addSubnet('fc00::', 7, 'ipv6')
LOCAL_V6.addSubnet('fe80::', 10, 'ipv6')

/**
 * Whether an address is loopback, private or link-local: a proxy on the same host or network connects from one. The
 * IPv4 networks (127/8, 10/8, 172.16/12, 192.168/16, 169.254/16) are read by their first two octets.
 */
function isLocal(address: string): boolean {
  const key = clientKey(address)
  if (!isIPv4(key)) return LOCAL_V6.check(address.split('%')[0] ?? '', 'ipv6')
  const [first = 0, second = 0] = key.split('.').map(Number)
  if (first === 127 || first === 10) return true
  if (first === 172) return second >= 16 && second < 32
  return (first === 192 && second === 168) || (first === 169 && second === 254)
}

/**
 * The client every limit counts, or null where there is none to tell apart. The edge's header counts when one is named
 * and present, else the socket's peer, unless that is a loopback or private address: then it is a proxy's or unknown,
 * everyone behind it would be one client, and only the overall caps apply. An IPv6 client is its /64, the network one
 * line usually has. The header holds one address the edge overwrites (`cf-connecting-ip`); a list a client can
 * prepend to, such as `x-forwarded-for`, is no source for it.
 */
export function clientIp(
  request: Request,
  header: string | undefined,
  peer: string,
): string | null {
  const named = header === undefined ? undefined : request.headers.get(header)?.trim()
  if (named !== undefined && named !== '') return clientKey(named)
  return !isIP(peer.split('%')[0] ?? '') || isLocal(peer) ? null : clientKey(peer)
}

/**
 * The peer address of each HTTP request the adapter hands to Elysia, which sees no socket. The composition root reads
 * it with `clientIp` for the limits on rooms and messages.
 */
export const peers = new WeakMap<Request, string>()

/** The client of an HTTP request for the limits on rooms, messages and telemetry. */
export const clientOf = (header: string | undefined) => (request: Request) =>
  clientIp(request, header, peers.get(request) ?? '')

/** A frame as the text a socket sends. Nothing checks it here: its shape is held by `tsc` and the contract suite. */
export function encode(frame: ServerFrame): string {
  return JSON.stringify(frame)
}

/** Resolves `work`, or gives up after `ms` on the runtime's clock: a stop never hangs a shutdown. */
export function within(work: Promise<unknown>, ms: number, clock: Clock): Promise<void> {
  // oxlint-disable-next-line typescript/no-redundant-type-constituents -- TimerHandle is opaque
  let handle: TimerHandle | undefined
  const timeout = new Promise<void>((resolve) => {
    handle = clock.schedule(clock.now() + ms, resolve)
  })
  return Promise.race([work.then(() => undefined), timeout]).finally(() => clock.cancel(handle))
}

/** How long a stop waits for the server to let go of its sockets. */
export const STOP_TIMEOUT_MS = 5_000

/**
 * How long the drain on SIGTERM may take before basalt-server's lifecycle exits anyway (its `deadlineMs`): inside the
 * 30 s grace the compose file gives.
 */
export const DRAIN_DEADLINE_MS = 20_000

/**
 * How long the rooms and the listener may take on SIGTERM, together: the drain's deadline less the last writes'
 * `FLUSH_WAIT` (5 s) and telemetry's shutdown bound (1.5 s), with half a second to spare.
 */
export const STOP_BUDGET_MS = 13_000
