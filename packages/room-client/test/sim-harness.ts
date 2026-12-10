/**
 * The client on the simulator's transport: the real runtime on in-memory adapters, the seeded network between, and
 * room clients where the simulator has its own bots. A run is a pure function of its seed.
 */
import { project, type AccessChange } from '@fpp/room-core/server'
import {
  EPOCH,
  PROFILES,
  SIM_ADDRESS,
  SIM_ROOM,
  simSocket,
  simWorld,
  type Network,
  type Profile,
} from '@fpp/room-core/sim'
import { startBots, type BotBehaviour, type Bots } from '../src/bots.ts'
import type { ClientPorts, SocketConstructor, SocketLike } from '../src/ports.ts'
import type { RoomClient } from '../src/client.ts'
import { signalsOf } from './support.ts'
import { memoryStorage } from '@fpp/test-kit/storage'

export const ADDRESS = SIM_ADDRESS

/** A WebSocket port whose other end is the simulator's network. */
const simSockets = (net: Network, ip: string): SocketConstructor =>
  function (this: unknown, _url: string): SocketLike {
    return simSocket(net, { room: SIM_ROOM, ip }).socket
  } as unknown as SocketConstructor

type Mutable<T> = { -readonly [K in keyof T]: T[K] }

export type RunOptions = {
  readonly trace?: (line: string) => void
  readonly seed: number
  readonly profile?: Profile
  readonly bots?: number
  readonly behaviour?: BotBehaviour
  readonly speed?: number
  /** How long the bots act, in simulated milliseconds. */
  readonly durationMs?: number
}

export function world(
  seed: number,
  profile: Profile = PROFILES.calm,
  trace: (line: string) => void = () => {},
) {
  const netProfile: Mutable<Profile> = { ...profile }
  const { rng, clock, store, check, net, runtime } = simWorld({
    seed,
    profile: netProfile,
    build: 'sim',
    trace,
  })

  const signals: ReturnType<typeof signalsOf>[] = []
  const portsFor = (n: number): ClientPorts => {
    const signal = signalsOf()
    signals[n] = signal
    return {
      WebSocket: simSockets(net, `192.0.2.${(n % 9) + 1}`),
      storage: memoryStorage(),
      timers: {
        now: clock.now,
        setTimeout: (run, ms) => clock.schedule(clock.now() + ms, run),
        clearTimeout: clock.cancel,
      },
      signals: signal.signals,
      random: rng.next,
    }
  }

  /** What the checker and the comparison with the server's projection run after every step. */
  const watched: RoomClient[] = []
  const violations: string[] = []
  const compared = new Map<RoomClient, { snapshot: unknown; seq: number }>()
  let caughtUp = 0
  const after = () => {
    check.step()
    const room = runtime.inspect(SIM_ROOM)
    if (room === undefined) return
    for (const client of watched) {
      const snapshot = client.state.getSnapshot()
      const view = snapshot.view
      if (view === null) continue
      const last = compared.get(client)
      if (last?.snapshot === snapshot && last.seq === room.seq) continue
      compared.set(client, { snapshot, seq: room.seq })
      const current =
        snapshot.status === 'live' && snapshot.pending.length === 0 && snapshot.seq === room.seq
      check.viewed(view, current)
      if (!current || !room.state.seats.some((seat) => seat.index === view.self)) continue
      caughtUp += 1
      if (!Bun.deepEquals(view, project(room.state, view.self), true))
        violations.push(
          `seat ${view.self} at seq ${room.seq}: ${differ(view, project(room.state, view.self))}`,
        )
    }
  }

  return {
    rng,
    clock,
    net,
    check,
    store,
    signals,
    portsFor,
    violations,
    watched,
    inspect: () => runtime.inspect(SIM_ROOM),
    setAccess: (change: AccessChange) => runtime.setAccess(SIM_ROOM, change),
    caughtUp: () => caughtUp,
    advance: async (ms: number) => {
      // Sockets opened outside the scheduler announce themselves in a microtask.
      await Promise.resolve()
      await clock.run(clock.now() + ms, after, () => false)
    },
    /** From now on the network loses and delays nothing. */
    calm: () => Object.assign(netProfile, PROFILES.calm),
  }
}

export type World = ReturnType<typeof world>

/** Bots at a room under a hostile network, then a calm one so the last frames get through. */
export async function playBots(options: RunOptions) {
  const w = world(options.seed, options.profile ?? PROFILES.lossy, options.trace)
  const count = options.bots ?? w.rng.int(3, 6)
  const duration = options.durationMs ?? 30_000
  const bots: Bots = startBots({
    origin: 'http://sim.test',
    room: ADDRESS,
    seats: count,
    behaviour: options.behaviour ?? 'mixed',
    speed: options.speed ?? w.rng.pick([2, 4]),
    portsFor: w.portsFor,
    random: w.rng.next,
    until: EPOCH + duration,
  })
  // The clients exist once the staggered joins ran: watch whichever there are.
  const watch = () => {
    for (const client of bots.clients) if (!w.watched.includes(client)) w.watched.push(client)
  }
  for (let slice = 0; slice < duration / 1000; slice += 1) {
    await w.advance(1000)
    watch()
  }
  w.calm()
  for (const signal of w.signals) signal?.goOnline()
  await w.advance(30_000)
  watch()
  return { w, bots }
}

/** The first place two plain values differ, as a path and both values. */
function differ(a: unknown, b: unknown, path = 'seat view'): string {
  if (Bun.deepEquals(a, b, true)) return ''
  if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const inner = differ(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
        `${path}.${key}`,
      )
      if (inner !== '') return inner
    }
  }
  return `${path}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`
}
