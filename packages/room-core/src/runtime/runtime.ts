/**
 * The room runtime: what sits between the reducer and a socket (docs/v9/ARCHITECTURE.md, Server and Protocol). It
 * knows who a connection is, what a reconnect receives, when a silent seat is away, and how a flood is refused. All
 * I/O goes through the ports, all time through the clock port, so the API, the tests and the simulator run it alike.
 *
 * The room loop is synchronous: a frame runs through `step` to the end before the next. Only a `hello` for a room
 * that is not loaded waits, on the store's claim and, before it, on a release still being written.
 */
import { seatOf as seatIn } from '../kernel/kernel.evolve.ts'
import { cleanSeatName, normaliseSeatName } from '../names.ts'
import { roundOf } from '../poker/poker.evolve.ts'
import { project, tookBack } from '../project.ts'
import { CLOSE_CODES, pauseReason, PROTOCOL_VERSION } from '../protocol/names.ts'
import { CmdFrameSchema, FxFrameSchema, HelloFrameSchema } from '../protocol/schema.ts'
import type {
  Access,
  Command,
  Event,
  HelloFrame,
  NackReason,
  RoundId,
  ServerCommand,
  ServerFrame,
} from '../protocol/types.ts'
import { initialState, step, type StepResult } from '../room.ts'
import type { Ctx, Effect, Input, RoomState, Timer } from '../state.ts'
import {
  type AccessCode,
  isRecord,
  parseAccessCode,
  sameAccessCode,
  type SeatIndex,
  type Slug,
} from '../values.ts'
import {
  type Attempts,
  type Bucket,
  countWrong,
  fullBucket,
  isBlocked,
  isSpent,
  NO_ATTEMPTS,
  RUNTIME_LIMITS,
  take,
  within,
} from './limits.ts'
import type {
  CommandOutcome,
  ConnectionId,
  RoomClaim,
  RoomKey,
  RuntimeAction,
  RuntimePorts,
  TimerHandle,
} from './ports.ts'
import { exportSnapshot, importSnapshot, type RoomSnapshot, type SeatSecret } from './snapshot.ts'

/** Close codes outside the application range: the socket protocol's own (RFC 6455, section 7.4.1). */
const SOCKET_CLOSE = {
  /** The seat left the room. */
  normal: 1000,
  /** No frame for 60 s: the socket is dead. */
  goingAway: 1001,
  /** The first frame was not a valid `hello`, or none came in time. */
  policy: 1008,
  /** A frame above 16 KB. */
  tooBig: 1009,
  /** A bug while handling the frame. */
  internal: 1011,
  /** The table is full in both roles, or the store did not answer. */
  tryLater: 1013,
} as const

export type RuntimeOptions = {
  /** The server's build, sent in `welcome`. */
  readonly build: string
  /** `RUNTIME_LIMITS.graceMs` unless given: a test on real sockets does not wait out the production grace. */
  readonly graceMs?: number
  /**
   * Faults the simulator plants to prove it finds them. `voteAnyRound` moves every vote to the current round, as if
   * the reducer's round id check were switched off. Never set outside a test.
   */
  readonly faults?: { readonly voteAnyRound?: boolean }
}

export type AccessChange = {
  readonly access: Access
  readonly code: AccessCode | null
  /** The seat that changed it: it stays seated when the others must enter again. */
  readonly by: SeatIndex | null
  /**
   * Everyone else enters again: the access epoch goes up and their sockets are closed before the change is published,
   * with 4005 where the room is locked and 4004 where it is open.
   */
  readonly reseat: boolean
}

export type RoomRuntime = {
  /** A socket opened for a room; nothing is sent until its `hello`. */
  readonly open: (
    conn: ConnectionId,
    at: {
      readonly room: RoomKey
      /** The client the address limits count, or null where the transport cannot tell one apart. */
      readonly ip: string | null
      /** Called once, when the socket has taken a seat: an upgrade alone is no visit. */
      readonly seated?: () => void
    },
  ) => void
  /** A text frame arrived. Resolves when it has been handled, a claim of the room included. */
  readonly receive: (conn: ConnectionId, text: string) => Promise<void>
  /** The socket closed, by the client, the network or the runtime. */
  readonly closed: (conn: ConnectionId) => void
  /** The lock changed over HTTP. A room that is not loaded learns it from its row at the next claim. */
  readonly setAccess: (
    room: RoomKey,
    change: AccessChange,
  ) =>
    | { readonly ok: true; readonly accessEpoch: number }
    | { readonly ok: false; readonly reason: 'not_loaded' | NackReason }
  /** The room's primary address changed over HTTP. */
  readonly setSlug: (room: RoomKey, slug: Slug) => boolean
  /** The seat a token proves in a loaded room: what an HTTP route checks before it acts for a seat. */
  readonly seatOf: (room: RoomKey, token: string) => SeatIndex | undefined
  /** Closes every socket with 4002, writes every room a last time and gives it up. */
  readonly drain: () => Promise<void>
  /** What a gauge samples: the open sockets and the rooms loaded in this process. */
  readonly stats: () => { readonly connections: number; readonly rooms: number }
  /** The room as the store would receive it now, for tests and the simulator. */
  readonly inspect: (room: RoomKey) => RoomSnapshot | undefined
}

type Phase = 'hello' | 'joining' | 'seated'

type Conn = {
  readonly id: ConnectionId
  readonly room: RoomKey
  readonly ip: string | null
  readonly seated: (() => void) | undefined
  /** Closes the socket when no `hello` has come; a socket that is gone or has said it cancels it. */
  readonly unheard: TimerHandle
  phase: Phase
  seat: SeatIndex | null
  /** The device id of `hello`: handed to history with a seat's first vote of a day, and nowhere else. */
  device: string | null
  /** This socket last said its page is hidden (`seat.setPresence`). */
  away: boolean
  bucket: Bucket
  strikes: number[]
  heard: number
}

type Live = {
  readonly key: RoomKey
  state: RoomState
  seq: number
  accessEpoch: number
  readonly secrets: Map<SeatIndex, SeatSecret>
  /** Every socket of the room, from its `hello` on. */
  readonly conns: Set<ConnectionId>
  /** The seated sockets of each seat; one seat may hold several (two tabs share a token). */
  readonly seated: Map<SeatIndex, Set<ConnectionId>>
  readonly timers: Map<Timer, { readonly round: string; readonly handle: TimerHandle }>
  /** A lost seat's two timers: `reconnecting` after the grace, `gone` after the hold. */
  readonly holds: Map<SeatIndex, { readonly grace: TimerHandle; readonly gone: TimerHandle }>
  readonly lastFx: Map<SeatIndex, number>
  attempts: Attempts
  // oxlint-disable-next-line typescript/no-redundant-type-constituents -- TimerHandle is opaque: null marks no timer
  save: TimerHandle | null
  // oxlint-disable-next-line typescript/no-redundant-type-constituents -- TimerHandle is opaque: null marks no timer
  unload: TimerHandle | null
}

const BASE64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

/** Bytes as unpadded base64url: a seat token is 32 bytes, 43 characters. */
function base64url(bytes: Uint8Array): string {
  let out = ''
  for (let index = 0; index < bytes.length; index += 3) {
    const a = bytes[index] ?? 0
    const b = bytes[index + 1]
    const c = bytes[index + 2]
    const n = (a << 16) | ((b ?? 0) << 8) | (c ?? 0)
    out += BASE64URL[(n >> 18) & 63]! + BASE64URL[(n >> 12) & 63]!
    if (b !== undefined) out += BASE64URL[(n >> 6) & 63]!
    if (c !== undefined) out += BASE64URL[n & 63]!
  }
  return out
}

/** The UTC calendar day of an instant, `YYYY-MM-DD`. */
const utcDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

const TOKEN_BYTES = 32

/** The code a seat removed by a reseat is closed with: a locked room asks for its password, an open one for nothing. */
const removedCode = (access: Access) =>
  access === 'locked' ? CLOSE_CODES.access_required : CLOSE_CODES.expired

const accepted = (result: StepResult | 'internal'): boolean => result !== 'internal' && result.ok

/** An event that changes what the room's row or its queue hold. */
const writesThrough = (event: Event): boolean =>
  event.type.startsWith('room.') || event.type.startsWith('topic.')

export function createRoomRuntime(ports: RuntimePorts, options: RuntimeOptions): RoomRuntime {
  const { transport, clock, ids, secrets, store, history, telemetry } = ports
  const conns = new Map<ConnectionId, Conn>()
  const rooms = new Map<RoomKey, Live>()
  const claiming = new Map<RoomKey, Promise<Live | null>>()
  const releasing = new Map<RoomKey, Promise<unknown>>()
  const addresses = new Map<string, Attempts>()
  // oxlint-disable-next-line typescript/no-redundant-type-constituents -- TimerHandle is opaque: null marks no timer
  let tick: TimerHandle | null = null
  let draining = false

  const ctx = (): Ctx => ({ now: clock.now(), newId: ids.newId })

  const failed = (error: unknown, action: RuntimeAction) => telemetry.failure(error, { action })

  /** Runs a port call whose promise nobody waits for; its failure is recorded, not thrown. */
  const detach = (action: RuntimeAction, call: () => Promise<unknown> | void) => {
    try {
      const result = call()
      if (result instanceof Promise) result.catch((error: unknown) => failed(error, action))
    } catch (error) {
      failed(error, action)
    }
  }

  // Applying a step.

  function commit(room: Live, result: Extract<StepResult, { ok: true }>) {
    room.state = result.state
    for (const event of result.events) {
      room.seq += 1
      const frame = { frame: 'evt', seq: room.seq, ...event } as ServerFrame
      telemetry.fanout(() => transport.publish(room.key, frame))
      after(room, event)
    }
    // The row and the queue reach history before a round or a decision of the same step, which name its topic.
    if (result.events.some(writesThrough)) persistRoom(room)
    for (const effect of result.effects) run(room, effect)
    if (result.events.length > 0) dirty(room)
  }

  /**
   * One input through the reducer; a throw is a bug, recorded once, and the room stays as it was. `before` runs
   * once the input is accepted and before any event of it is published.
   */
  function apply(
    room: Live,
    input: Input,
    action: RuntimeAction,
    before?: () => void,
  ): StepResult | 'internal' {
    let result: StepResult
    try {
      result = step(room.state, input, ctx())
    } catch (error) {
      failed(error, action)
      return 'internal'
    }
    if (result.ok && !result.duplicate) {
      before?.()
      commit(room, result)
    }
    return result
  }

  /** The room's row and queue as history keeps them, so a room whose snapshot expired starts from them. */
  function persistRoom(room: Live) {
    const entry = {
      room: room.state.room,
      accessEpoch: room.accessEpoch,
      topics: room.state.topics,
    }
    detach('history', () => history.room(room.key, entry))
  }

  const serverStep = (room: Live, command: ServerCommand) =>
    apply(room, { by: 'server', command }, 'timer')

  const seatStep = (room: Live, seat: SeatIndex, command: Command, id: string = ids.newId()) =>
    apply(room, { by: seat, id, command }, 'cmd')

  /** What an event means beyond the state: a seat that left loses its secret and its sockets. */
  function after(room: Live, event: Event) {
    if (event.type === 'poker.revealed') telemetry.event('round_revealed')
    if (event.type === 'seat.joined') telemetry.event('seat_joined')
    if (event.type !== 'seat.left' && event.type !== 'seat.kicked') return
    telemetry.event(event.type === 'seat.kicked' ? 'seat_kicked' : 'seat_left')
    const seat = event.payload.seat
    room.secrets.delete(seat)
    room.lastFx.delete(seat)
    cancelHold(room, seat)
    const code = event.type === 'seat.kicked' ? CLOSE_CODES.kicked : SOCKET_CLOSE.normal
    for (const id of Array.from(room.seated.get(seat) ?? [])) {
      const conn = conns.get(id)
      if (conn) refuse(conn, code)
    }
  }

  function run(room: Live, effect: Effect) {
    switch (effect.type) {
      case 'schedule': {
        const running = room.timers.get(effect.timer)
        if (running) clock.cancel(running.handle)
        const handle = clock.schedule(effect.at, () => elapsed(room, effect.timer, effect.round))
        room.timers.set(effect.timer, { round: effect.round, handle })
        return
      }
      case 'cancel': {
        const running = room.timers.get(effect.timer)
        if (running === undefined || running.round !== effect.round) return
        clock.cancel(running.handle)
        room.timers.delete(effect.timer)
        return
      }
      case 'persistRound':
        detach('history', () =>
          history.round(room.key, { result: effect.result, round: effect.round }),
        )
        return
      case 'persistDecision':
        detach('history', () => history.decision(room.key, effect.result))
        return
    }
  }

  function elapsed(room: Live, timer: Timer, round: string) {
    if (rooms.get(room.key) !== room) return
    const running = room.timers.get(timer)
    if (running?.round === round) room.timers.delete(timer)
    serverStep(room, {
      type: timer === 'countdown' ? 'poker.countdownElapsed' : 'poker.timerElapsed',
      payload: { round },
    })
  }

  function startTimers(room: Live) {
    const round = roundOf(room.state.activity, room.state.activity.current)
    if (round === undefined || round.state !== 'voting') return
    if (round.countdown !== null)
      run(room, {
        type: 'schedule',
        timer: 'countdown',
        round: round.id,
        at: round.countdown.endsAt,
      })
    if (round.timerEndsAt !== null)
      run(room, { type: 'schedule', timer: 'timer', round: round.id, at: round.timerEndsAt })
  }

  // Presence: a seat whose last socket is lost is held, then gone.

  function cancelHold(room: Live, seat: SeatIndex) {
    const hold = room.holds.get(seat)
    if (hold === undefined) return
    clock.cancel(hold.grace)
    clock.cancel(hold.gone)
    room.holds.delete(seat)
  }

  /** A seat that loses its last socket stays active for the grace, then turns reconnecting; `holdMs` counts from the loss. */
  function holdSeat(room: Live, seat: SeatIndex) {
    const current = seatIn(room.state, seat)
    if (current === undefined || current.presence === 'gone') return
    cancelHold(room, seat)
    const grace = clock.schedule(clock.now() + (options.graceMs ?? RUNTIME_LIMITS.graceMs), () => {
      if (rooms.get(room.key) !== room) return
      serverStep(room, { type: 'seat.setConnection', payload: { seat, presence: 'reconnecting' } })
    })
    const gone = clock.schedule(clock.now() + RUNTIME_LIMITS.holdMs, () => {
      if (rooms.get(room.key) !== room) return
      telemetry.scope('hold', room.key, () => {
        room.holds.delete(seat)
        const result = serverStep(room, {
          type: 'seat.setConnection',
          payload: { seat, presence: 'gone' },
        })
        if (result !== 'internal' && result.ok && result.events.length > 0)
          telemetry.event('seat_left')
      })
    })
    room.holds.set(seat, { grace, gone })
  }

  /** A seat comes back to the table. A gone player who finds it full comes back as a spectator. */
  function back(room: Live, seat: SeatIndex): boolean {
    cancelHold(room, seat)
    const current = seatIn(room.state, seat)
    if (current === undefined) return false
    if (current.presence !== 'reconnecting' && current.presence !== 'gone') return true
    if (!reactivate(room, seat, current.role)) return false
    telemetry.event('seat_reconnected')
    return true
  }

  /** Makes a lost seat active again; a gone player whose table is full comes back as a spectator. */
  function reactivate(room: Live, seat: SeatIndex, role: string): boolean {
    const active = { type: 'seat.setConnection', payload: { seat, presence: 'active' } } as const
    if (accepted(serverStep(room, active))) return true
    if (role !== 'player') return false
    const demoted = seatStep(room, seat, {
      type: 'seat.setRole',
      payload: { seat, role: 'spectator' },
    })
    return accepted(demoted) && accepted(serverStep(room, active))
  }

  // Rooms: claimed on the first hello, written after each change, released when idle.

  function start(key: RoomKey, claim: RoomClaim): Live | null {
    const base = {
      key,
      conns: new Set<ConnectionId>(),
      seated: new Map<SeatIndex, Set<ConnectionId>>(),
      timers: new Map<Timer, { round: string; handle: TimerHandle }>(),
      holds: new Map<SeatIndex, { readonly grace: TimerHandle; readonly gone: TimerHandle }>(),
      lastFx: new Map<SeatIndex, number>(),
      attempts: NO_ATTEMPTS,
      save: null,
      unload: null,
    }
    if (claim.kind === 'missing') return null
    const snapshot = claim.snapshot === null ? undefined : importSnapshot(claim.snapshot)
    if (snapshot === undefined) {
      if (claim.snapshot !== null) failed(new Error('a live snapshot could not be read'), 'store')
      const { slug, name, access, code, settings, accessEpoch, topics, rounds } = claim.room
      const state = initialState(
        {
          slug,
          name,
          access,
          code,
          settings,
          ...(topics === undefined ? {} : { topics }),
          ...(rounds === undefined ? {} : { rounds }),
        },
        ctx(),
      )
      const cold: Live = { ...base, state, seq: 0, accessEpoch, secrets: new Map() }
      persistRoom(cold)
      return cold
    }
    const room: Live = {
      ...base,
      state: snapshot.state,
      seq: snapshot.seq,
      accessEpoch: snapshot.accessEpoch,
      secrets: new Map(snapshot.seats.map((secret) => [secret.seat, secret])),
    }
    rooms.set(key, room)
    startTimers(room)
    // Nobody is connected to a room just claimed: every seat at the table counts as a lost socket.
    for (const seat of room.state.seats) if (seat.presence !== 'gone') holdSeat(room, seat.index)
    return room
  }

  /**
   * A claim must not overtake the release before it, whose snapshot it would fence off. The store retries a release
   * for as long as it is away, so the wait ends after `graceMs` as a room that cannot be loaded now.
   */
  function released(key: RoomKey): Promise<void> {
    const release = releasing.get(key)
    if (release === undefined) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const giveUp = clock.schedule(clock.now() + RUNTIME_LIMITS.graceMs, () =>
        reject(new Error('the room is still being released')),
      )
      void release.finally(() => {
        clock.cancel(giveUp)
        resolve()
      })
    })
  }

  function load(key: RoomKey): Promise<Live | null> {
    const live = rooms.get(key)
    if (live) return Promise.resolve(live)
    const pending = claiming.get(key)
    if (pending) return pending
    const promise = (async () => {
      await released(key)
      const room = start(key, await store.claim(key))
      if (room) {
        rooms.set(key, room)
        telemetry.event('room_loaded')
      }
      return room
    })().finally(() => claiming.delete(key))
    claiming.set(key, promise)
    return promise
  }

  function dirty(room: Live) {
    if (room.save !== null) return
    room.save = clock.schedule(clock.now() + RUNTIME_LIMITS.snapshotDebounceMs, () => {
      room.save = null
      if (rooms.get(room.key) !== room) return
      void save(room)
    })
  }

  async function save(room: Live) {
    try {
      const ownership = await store.write(room.key, exportSnapshot(room))
      if (ownership === 'lost' && rooms.get(room.key) === room) lose(room)
    } catch (error) {
      failed(error, 'store')
    }
  }

  function stopTimers(room: Live) {
    for (const { handle } of room.timers.values()) clock.cancel(handle)
    for (const hold of room.holds.values()) {
      clock.cancel(hold.grace)
      clock.cancel(hold.gone)
    }
    if (room.save !== null) clock.cancel(room.save)
    if (room.unload !== null) clock.cancel(room.unload)
    room.timers.clear()
    room.holds.clear()
    room.save = null
    room.unload = null
  }

  /** Another process owns the room now: its sockets reconnect to that one. */
  function lose(room: Live) {
    rooms.delete(room.key)
    stopTimers(room)
    telemetry.roomEnded(room.state.seats.length)
    telemetry.event('room_lost')
    for (const id of Array.from(room.conns)) {
      const conn = conns.get(id)
      if (conn) refuse(conn, CLOSE_CODES.draining)
    }
  }

  function release(room: Live): Promise<unknown> {
    return telemetry.scope('release', room.key, () => {
      rooms.delete(room.key)
      stopTimers(room)
      telemetry.roomEnded(room.state.seats.length)
      telemetry.event('room_released')
      const done = store
        .release(room.key, exportSnapshot(room))
        .catch((error: unknown) => failed(error, 'store'))
        .finally(() => {
          if (releasing.get(room.key) === done) releasing.delete(room.key)
        })
      releasing.set(room.key, done)
      return done
    })
  }

  function idle(room: Live) {
    if (room.conns.size > 0 || room.unload !== null || draining) return
    room.unload = clock.schedule(clock.now() + RUNTIME_LIMITS.unloadMs, () => {
      room.unload = null
      if (rooms.get(room.key) === room && room.conns.size === 0) void release(room)
    })
  }

  // Connections.

  function heartbeat() {
    if (tick !== null || conns.size === 0) return
    tick = clock.schedule(clock.now() + RUNTIME_LIMITS.pingIntervalMs, () => {
      tick = null
      const now = clock.now()
      for (const conn of Array.from(conns.values())) {
        if (now - conn.heard >= RUNTIME_LIMITS.silenceMs) refuse(conn, SOCKET_CLOSE.goingAway)
        else if (conn.phase === 'seated') transport.send(conn.id, { frame: 'ping' })
      }
      heartbeat()
    })
  }

  /** Forgets a socket. A seat that loses its last one is held, unless the room is draining. */
  function forget(conn: Conn) {
    conns.delete(conn.id)
    clock.cancel(conn.unheard)
    const room = rooms.get(conn.room)
    if (room === undefined) return
    room.conns.delete(conn.id)
    if (conn.phase === 'seated' && conn.seat !== null) {
      transport.unsubscribe(conn.id, room.key)
      const sockets = room.seated.get(conn.seat)
      sockets?.delete(conn.id)
      if (sockets !== undefined && sockets.size === 0) {
        room.seated.delete(conn.seat)
        if (!draining) holdSeat(room, conn.seat)
      } else if (!draining) settlePresence(room, conn.seat)
    }
    idle(room)
  }

  function refuse(conn: Conn, code: number, reason?: string) {
    if (conns.get(conn.id) !== conn) return
    forget(conn)
    transport.close(conn.id, code, reason)
    telemetry.closed(code)
  }

  function send(conn: Conn, frame: ServerFrame) {
    if (conns.get(conn.id) === conn) transport.send(conn.id, frame)
  }

  /** A refused frame; the tenth within 10 s closes the socket. */
  function strike(conn: Conn) {
    conn.strikes = within(conn.strikes, clock.now(), RUNTIME_LIMITS.strikeWindowMs)
    if (conn.strikes.length >= RUNTIME_LIMITS.strikes) refuse(conn, CLOSE_CODES.rate_limited)
  }

  /** A seat is away only while every one of its sockets says so: one visible tab keeps it at the table. */
  function presenceBySockets(room: Live, index: SeatIndex): 'active' | 'away' {
    const sockets = Array.from(room.seated.get(index) ?? [])
    return sockets.every((id) => conns.get(id)?.away === true) ? 'away' : 'active'
  }

  /** Brings a connected seat's presence up to date after one of its sockets came or went. */
  function settlePresence(room: Live, index: SeatIndex) {
    const current = seatIn(room.state, index)?.presence
    // A seat that is reconnecting or gone is the connection's to change, not a tab's.
    if (current !== 'active' && current !== 'away') return
    const presence = presenceBySockets(room, index)
    if (presence !== current)
      seatStep(room, index, { type: 'seat.setPresence', payload: { presence } })
  }

  function welcomeSeat(room: Live, conn: Conn, index: SeatIndex, token: string) {
    conn.phase = 'seated'
    conn.seat = index
    const sockets = room.seated.get(index) ?? new Set<ConnectionId>()
    sockets.add(conn.id)
    room.seated.set(index, sockets)
    // Before it subscribes: the welcome's view already says what its arrival changed.
    settlePresence(room, index)
    transport.subscribe(conn.id, room.key)
    send(conn, {
      frame: 'welcome',
      v: PROTOCOL_VERSION,
      build: options.build,
      seat: index,
      seatToken: token,
      seq: room.seq,
      view: project(room.state, index),
      serverNow: clock.now(),
      ...(tookBack(room.state, index) ? { cleared: true as const } : {}),
    })
    if (conn.seated !== undefined) detach('hello', conn.seated)
  }

  function mint(room: Live, index: SeatIndex, votedOn: string | null): string {
    const token = base64url(ids.bytes(TOKEN_BYTES))
    room.secrets.set(index, {
      seat: index,
      hash: secrets.hash(token),
      epoch: room.accessEpoch,
      votedOn,
    })
    dirty(room)
    return token
  }

  const secretOf = (room: Live, token: string): SeatSecret | undefined => {
    const hash = secrets.hash(token)
    for (const secret of room.secrets.values()) if (secret.hash === hash) return secret
    return undefined
  }

  /**
   * Raises the access epoch: every seat but `keep` loses its sockets and, with its secret now old, its way back. It
   * hears nothing the room publishes afterwards.
   */
  function reseat(room: Live, keep: SeatIndex | null, access: Access) {
    room.accessEpoch += 1
    const kept = keep === null ? undefined : room.secrets.get(keep)
    if (kept) room.secrets.set(kept.seat, { ...kept, epoch: room.accessEpoch })
    for (const [index, sockets] of Array.from(room.seated)) {
      if (index === keep) continue
      for (const id of Array.from(sockets)) {
        const conn = conns.get(id)
        if (conn === undefined) continue
        // Not `seated` any more: its loss holds no seat.
        conn.phase = 'joining'
        transport.unsubscribe(id, room.key)
        refuse(conn, removedCode(access))
      }
      room.seated.delete(index)
    }
  }

  function resume(room: Live, conn: Conn, token: string) {
    const secret = secretOf(room, token)
    if (secret === undefined || seatIn(room.state, secret.seat) === undefined)
      return refuse(conn, CLOSE_CODES.expired)
    // Removed by a reseat. The `code` of this hello is not compared, so it counts as no attempt.
    if (secret.epoch < room.accessEpoch) return refuse(conn, removedCode(room.state.room.access))
    if (!back(room, secret.seat)) return refuse(conn, SOCKET_CLOSE.tryLater)
    welcomeSeat(room, conn, secret.seat, token)
    telemetry.resumed()
  }

  /** Whether a new seat may enter a locked room: a missing or wrong code, or a pause, is refused. */
  function admitted(room: Live, conn: Conn, code: string | undefined): boolean {
    const lock = room.state.room.code
    if (room.state.room.access !== 'locked' || lock === null) return true
    const now = clock.now()
    const address = (conn.ip === null ? undefined : addresses.get(conn.ip)) ?? NO_ATTEMPTS
    // During a pause nothing is compared, so a correct code waits too.
    if (code === undefined || isBlocked(room.attempts, now) || isBlocked(address, now)) return false
    const typed = parseAccessCode(code)
    if (typed !== undefined && sameAccessCode(typed, lock)) return true
    room.attempts = countWrong(room.attempts, now, RUNTIME_LIMITS.roomAttempts)
    if (conn.ip !== null)
      addresses.set(conn.ip, countWrong(address, now, RUNTIME_LIMITS.addressAttempts))
    if (addresses.size > 1024)
      for (const [ip, attempts] of addresses) if (isSpent(attempts, now)) addresses.delete(ip)
    return false
  }

  /** What a 4005 says besides its code: how long the pause on this room or address still runs, if one does. */
  function pauseOf(room: Live, ip: string | null): string | undefined {
    const address = ip === null ? undefined : addresses.get(ip)
    const left = Math.max(room.attempts.blockedUntil, address?.blockedUntil ?? 0) - clock.now()
    return left > 0 ? pauseReason(Math.ceil(left / 1000)) : undefined
  }

  function enter(room: Live, conn: Conn, hello: HelloFrame) {
    if (!admitted(room, conn, hello.code))
      return refuse(conn, CLOSE_CODES.access_required, pauseOf(room, conn.ip))

    // A lost seat is taken back by name: its index and name, never its hidden vote or its old secret.
    // A seat still in its grace has no socket either: it is taken back the same way.
    const lost = room.state.seats.find(
      (candidate) =>
        (normaliseSeatName(candidate.name) === hello.name ||
          // A device that kept the name from before the rules sends it cleaned (use-room.ts).
          cleanSeatName(candidate.name) === hello.name) &&
        (candidate.presence === 'reconnecting' ||
          candidate.presence === 'gone' ||
          !room.seated.has(candidate.index)),
    )
    if (lost !== undefined) {
      // Before the seat is active again: its return can complete the vote and reveal the round at once.
      const round = roundOf(room.state.activity, room.state.activity.current)
      if (round?.state === 'voting' && round.votes.some((vote) => vote.seat === lost.index))
        seatStep(room, lost.index, { type: 'poker.clearVote', payload: { round: round.id } })
      if (!back(room, lost.index)) return refuse(conn, SOCKET_CLOSE.tryLater)
      const token = mint(room, lost.index, room.secrets.get(lost.index)?.votedOn ?? null)
      return welcomeSeat(room, conn, lost.index, token)
    }

    const join = (role: 'player' | 'spectator') =>
      serverStep(room, {
        type: 'seat.join',
        payload: { name: hello.name, avatar: hello.avatar, role },
      })
    let joined = join('player')
    if (joined !== 'internal' && !joined.ok && joined.reason === 'players_full')
      joined = join('spectator')
    if (joined === 'internal' || !joined.ok) return refuse(conn, SOCKET_CLOSE.tryLater)
    const event = joined.events[0]
    if (event?.type !== 'seat.joined') throw new Error('seat.join without seat.joined')
    const index = event.payload.seat.index
    welcomeSeat(room, conn, index, mint(room, index, null))
  }

  /** A socket's first frame, in one span: the room's claim and load, and the join or the reconnect. */
  function onHello(conn: Conn, raw: Record<string, unknown>) {
    return telemetry.scope('hello', conn.room, () => greet(conn, raw))
  }

  async function greet(conn: Conn, raw: Record<string, unknown>) {
    if (raw['v'] !== PROTOCOL_VERSION) return refuse(conn, CLOSE_CODES.version_unsupported)
    const parsed = HelloFrameSchema.safeParse(raw)
    if (!parsed.success) return refuse(conn, SOCKET_CLOSE.policy)
    const frame = parsed.data
    conn.phase = 'joining'
    clock.cancel(conn.unheard)
    let room: Live | null
    try {
      room = await load(conn.room)
    } catch (error) {
      failed(error, 'store')
      return refuse(conn, SOCKET_CLOSE.tryLater)
    }
    if (conns.get(conn.id) !== conn) {
      if (room !== null) idle(room)
      return
    }
    if (draining) return refuse(conn, CLOSE_CODES.draining)
    if (room === null) return refuse(conn, CLOSE_CODES.expired)
    room.conns.add(conn.id)
    if (room.unload !== null) {
      clock.cancel(room.unload)
      room.unload = null
    }
    conn.device = frame.device ?? null
    if (frame.seatToken !== undefined) return resume(room, conn, frame.seatToken)
    return enter(room, conn, frame)
  }

  /** A seat's first vote of a UTC day reaches history with the device id, once. */
  function estimating(room: Live, conn: Conn, index: SeatIndex) {
    const secret = room.secrets.get(index)
    if (secret === undefined) return
    const day = utcDay(clock.now())
    if (secret.votedOn === day) return
    room.secrets.set(index, { ...secret, votedOn: day })
    dirty(room)
    const device = conn.device
    if (device !== null) detach('history', () => history.estimatingDay({ day, device }))
  }

  /** The seat's other sockets (its other tabs), never the sender and never another seat. */
  function tellOthers(room: Live, sender: Conn, index: SeatIndex, frame: ServerFrame) {
    for (const id of room.seated.get(index) ?? []) if (id !== sender.id) transport.send(id, frame)
  }

  function onCommand(room: Live, conn: Conn, index: SeatIndex, raw: Record<string, unknown>) {
    const parsed = CmdFrameSchema.safeParse(raw)
    if (!parsed.success) {
      const id = raw['id']
      if (typeof id === 'string' && id.length > 0 && id.length <= 64)
        send(conn, { frame: 'nack', id, reason: 'invalid' })
      telemetry.rejected('invalid')
      return strike(conn)
    }
    const { id } = parsed.data
    let order = { type: parsed.data.type, payload: parsed.data.payload } as Command
    if (options.faults?.voteAnyRound === true && order.type === 'poker.vote')
      order = { ...order, payload: { ...order.payload, round: room.state.activity.current } }
    if (order.type === 'seat.setPresence') {
      conn.away = order.payload.presence === 'away'
      order = { ...order, payload: { presence: presenceBySockets(room, index) } }
    }
    const info = {
      type: order.type,
      room: room.key,
      seat: index,
      traceparent: parsed.data.traceparent,
    }
    telemetry.command(info, (): CommandOutcome => {
      const result = seatStep(room, index, order, id)
      if (result === 'internal') {
        send(conn, { frame: 'nack', id, reason: 'internal' })
        return { ok: false, reason: 'internal' }
      }
      if (!result.ok) {
        send(conn, { frame: 'nack', id, reason: result.reason })
        return { ok: false, reason: result.reason }
      }
      // Only a vote that was applied: a repeat of an older one must not put its card back in the seat's other sockets.
      const voted =
        !result.duplicate &&
        order.type === 'poker.vote' &&
        result.events.some((event) => event.type === 'poker.voted')
          ? order.payload
          : null
      if (voted !== null) estimating(room, conn, index)
      send(conn, { frame: 'ack', id })
      if (voted !== null) tellOthers(room, conn, index, { frame: 'own', ...voted })
      if (result.duplicate && order.type === 'poker.vote')
        tellHeld(room, conn, index, order.payload.round as RoundId)
      return { ok: true }
    })
  }

  /**
   * A repeat was applied once, long ago perhaps: its sender, who is about to take the ack for the room's answer, is
   * told what the room holds for the seat now.
   */
  function tellHeld(room: Live, conn: Conn, index: SeatIndex, round: RoundId) {
    const { activity } = room.state
    const current = roundOf(activity, activity.current)
    if (current === undefined || current.id !== round || current.state !== 'voting') return
    const card = current.votes.find((vote) => vote.seat === index)?.card.label ?? null
    send(conn, { frame: 'own', round, card })
  }

  function onFx(room: Live, conn: Conn, index: SeatIndex, raw: Record<string, unknown>) {
    const parsed = FxFrameSchema.safeParse(raw)
    if (!parsed.success) return strike(conn)
    const now = clock.now()
    const last = room.lastFx.get(index)
    if (last !== undefined && now - last < RUNTIME_LIMITS.fxIntervalMs) return strike(conn)
    room.lastFx.set(index, now)
    // The room switched reactions off. No strike: a seat may throw one before it learns of the switch.
    if (parsed.data.type === 'seat.react' && room.state.room.settings.reactions === false) return
    transport.publish(room.key, { ...parsed.data, seat: index })
  }

  function seated(conn: Conn, raw: Record<string, unknown>) {
    const room = rooms.get(conn.room)
    const index = conn.seat
    if (room === undefined || index === null) return
    const taken = take(conn.bucket, clock.now())
    conn.bucket = taken.bucket
    if (!taken.ok) {
      const id = raw['id']
      if (raw['frame'] === 'cmd' && typeof id === 'string' && id.length > 0 && id.length <= 64)
        send(conn, { frame: 'nack', id, reason: 'rate_limited' })
      telemetry.rejected('rate_limited')
      return strike(conn)
    }
    switch (raw['frame']) {
      case 'cmd':
        return onCommand(room, conn, index, raw)
      case 'fx':
        return onFx(room, conn, index, raw)
      case 'ping':
        return send(conn, { frame: 'pong' })
      case 'pong':
        return
      default:
        return strike(conn)
    }
  }

  async function receive(id: ConnectionId, text: string) {
    const conn = conns.get(id)
    if (conn === undefined) return
    conn.heard = clock.now()
    if (text.length > RUNTIME_LIMITS.maxFrame) return refuse(conn, SOCKET_CLOSE.tooBig)
    let raw: unknown
    try {
      raw = JSON.parse(text)
    } catch {
      raw = undefined
    }
    const action: RuntimeAction = conn.phase === 'hello' ? 'hello' : 'cmd'
    try {
      if (conn.phase === 'hello') {
        if (!isRecord(raw) || raw['frame'] !== 'hello') return refuse(conn, SOCKET_CLOSE.policy)
        return await onHello(conn, raw)
      }
      if (conn.phase === 'joining') return
      if (!isRecord(raw)) return strike(conn)
      return seated(conn, raw)
    } catch (error) {
      failed(error, action)
      refuse(conn, SOCKET_CLOSE.internal)
    }
  }

  return {
    open(id, at) {
      const now = clock.now()
      const conn: Conn = {
        id,
        room: at.room,
        ip: at.ip,
        seated: at.seated,
        unheard: clock.schedule(now + RUNTIME_LIMITS.helloMs, () =>
          refuse(conn, SOCKET_CLOSE.policy),
        ),
        phase: 'hello',
        seat: null,
        device: null,
        away: false,
        bucket: fullBucket(now),
        strikes: [],
        heard: now,
      }
      conns.set(id, conn)
      if (draining) return refuse(conn, CLOSE_CODES.draining)
      heartbeat()
    },
    receive,
    closed(id) {
      const conn = conns.get(id)
      if (conn) forget(conn)
    },
    setAccess(key, change) {
      const room = rooms.get(key)
      if (room === undefined) return { ok: false, reason: 'not_loaded' }
      const result = apply(
        room,
        {
          by: 'server',
          command: {
            type: 'room.setAccess',
            payload: { access: change.access, code: change.code },
          },
        },
        'timer',
        change.reseat ? () => reseat(room, change.by, change.access) : undefined,
      )
      if (result === 'internal') return { ok: false, reason: 'internal' }
      if (!result.ok) return { ok: false, reason: result.reason }
      if (change.reseat) {
        for (const { index, presence } of room.state.seats) {
          if (index === change.by) continue
          cancelHold(room, index)
          if (presence !== 'gone')
            serverStep(room, {
              type: 'seat.setConnection',
              payload: { seat: index, presence: 'gone' },
            })
        }
        persistRoom(room)
        dirty(room)
      }
      return { ok: true, accessEpoch: room.accessEpoch }
    },
    setSlug(key, slug) {
      const room = rooms.get(key)
      if (room === undefined) return false
      return accepted(serverStep(room, { type: 'room.setSlug', payload: { slug } }))
    },
    seatOf(key, token) {
      const room = rooms.get(key)
      if (room === undefined) return undefined
      const secret = secretOf(room, token)
      if (secret === undefined || secret.epoch < room.accessEpoch) return undefined
      return seatIn(room.state, secret.seat)?.index
    },
    stats() {
      return { connections: conns.size, rooms: rooms.size }
    },
    async drain() {
      const began = clock.now()
      draining = true
      if (tick !== null) clock.cancel(tick)
      tick = null
      for (const conn of Array.from(conns.values())) refuse(conn, CLOSE_CODES.draining)
      await Promise.all([...claiming.values()].map((claim) => claim.catch(() => null)))
      await Promise.all([...rooms.values()].map(release))
      telemetry.handoff(clock.now() - began)
    },
    inspect(key) {
      const room = rooms.get(key)
      return room === undefined ? undefined : exportSnapshot(room)
    },
  }
}
