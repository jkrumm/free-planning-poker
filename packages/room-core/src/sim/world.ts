/**
 * The world of a harness that brings clients of its own (the room app's DOM tests, the room client's seeded runs): one
 * room in the real runtime on the in-memory adapters, the seeded network and clock around it, the invariant checker
 * watching, and the socket those clients open. `simulate` builds its own: bots, admin actions and a deploy.
 */
import { DEFAULT_SETTINGS } from '../room.ts'
import { createRoomRuntime, type RoomRuntime } from '../runtime/runtime.ts'
import type { ColdRoom, RoomKey } from '../runtime/ports.ts'
import { parseSlug } from '../values.ts'
import {
  memoryHistory,
  memoryIds,
  memorySecrets,
  memoryStore,
  telemetryRecorder,
} from './adapters.ts'
import { EPOCH } from './clock.ts'
import { checker } from './invariants.ts'
import { network, type Client, type Network, type Profile } from './network.ts'
import { random } from './random.ts'
import { scheduler } from './scheduler.ts'

/** The one room of a world, and its address. */
export const SIM_ROOM = '1'
export const SIM_ADDRESS = '482913'

export function simWorld(options: {
  readonly seed: number
  /** Read at every frame: a caller that changes the object changes the network from then on. */
  readonly profile: Profile
  readonly build: string
  /** What differs from an open room with the default settings. */
  readonly room?: Partial<ColdRoom>
  readonly trace?: (line: string) => void
}) {
  const rng = random(options.seed)
  const clock = scheduler(EPOCH)
  const store = memoryStore()
  const telemetry = telemetryRecorder()
  store.rows.set(SIM_ROOM, {
    slug: parseSlug(SIM_ADDRESS)!,
    name: 'Sim Room',
    access: 'open',
    code: null,
    settings: DEFAULT_SETTINGS,
    accessEpoch: 0,
    ...options.room,
  })
  let runtime: RoomRuntime | undefined
  const check = checker({
    room: SIM_ROOM,
    now: clock.now,
    inspect: () => runtime?.inspect(SIM_ROOM),
    devices: () => [],
    codes: () => [],
    store,
    telemetry,
  })
  const net = network({
    clock,
    rng,
    profile: options.profile,
    observer: check,
    trace: options.trace ?? (() => {}),
  })
  runtime = createRoomRuntime(
    {
      transport: net.transport,
      clock,
      ids: memoryIds(clock.now, rng.bits),
      secrets: memorySecrets,
      store,
      history: memoryHistory(),
      telemetry,
    },
    { build: options.build },
  )
  net.bind(runtime)
  return { rng, clock, store, telemetry, check, net, runtime }
}

/** What a client's socket port opens: the part of the browser's socket a room client uses. */
export type SimSocket = {
  onopen: ((event: unknown) => void) | null
  onmessage: ((event: { data: unknown }) => void) | null
  onclose: ((event: { code: number; reason?: string }) => void) | null
  onerror: ((event: unknown) => void) | null
  readonly send: (data: string) => void
  readonly close: (code?: number) => void
}

/**
 * A socket whose other end is the simulated network, as the runtime sees any socket. `down`: there is no way to the
 * server, so it closes with 1006 and never opens. `drop` loses an open one the same way.
 */
export function simSocket(
  net: Network,
  at: { readonly room: RoomKey; readonly ip: string; readonly down?: boolean },
): { readonly socket: SimSocket; readonly drop: () => void } {
  const socket: SimSocket = {
    onopen: null,
    onmessage: null,
    onclose: null,
    onerror: null,
    send: (data) => {
      if (link !== null) net.send(link, JSON.parse(data) as object)
    },
    close: (code) => {
      if (link !== null) net.hangUp(link, false)
      queueMicrotask(() => socket.onclose?.({ code: code ?? 1005 }))
    },
  }
  const client: Client = {
    frame: (frame) => socket.onmessage?.({ data: JSON.stringify(frame) }),
    close: (code, reason) => socket.onclose?.({ code, reason: reason ?? '' }),
  }
  const link = at.down === true ? null : net.connect(client, { room: at.room, ip: at.ip })
  queueMicrotask(() => (link === null ? socket.onclose?.({ code: 1006 }) : socket.onopen?.({})))
  return {
    socket,
    drop: () => {
      if (link === null) return
      net.hangUp(link, false)
      socket.onclose?.({ code: 1006 })
    },
  }
}
