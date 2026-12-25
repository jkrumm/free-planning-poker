/**
 * The room runtime's rules one by one (docs/plan.yaml, v9-room-runtime): the handshake, seat tokens, the lock and its
 * limits, reclaim by name, resume, presence, the rate limits, the heartbeat, the device id, snapshots. Each test runs
 * the runtime on the in-memory adapters of `@fpp/room-core/sim` and a transport that records every frame.
 */
import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { check } from '../src/check.ts'
import { DECKS } from '../src/decks.ts'
import { DEFAULT_SETTINGS } from '../src/room.ts'
import { project } from '../src/project.ts'
import type { Command, ServerFrame, Topic, View } from '../src/protocol/types.ts'
import { RUNTIME_LIMITS } from '../src/runtime/limits.ts'
import type { Transport } from '../src/runtime/ports.ts'
import { createRoomRuntime, type RuntimeOptions } from '../src/runtime/runtime.ts'
import { importSnapshot, type RoomSnapshot } from '../src/runtime/snapshot.ts'
import {
  memoryHistory,
  memoryIds,
  memorySecrets,
  memoryStore,
  random,
  scheduler,
  sha256,
  telemetryRecorder,
  type MemoryStore,
} from '../src/sim/sim.entry.ts'
import { parseAccessCode, parseSlug, type SeatIndex } from '../src/values.ts'
import snapshotFixture from './snapshot-fixture.json'

const ROOM = '1'

/** The presence a seat's frames announced, in order. */
const presenceChanges = (frames: ServerFrame[]) =>
  frames.flatMap((frame) =>
    frame.frame === 'evt' && frame.type === 'seat.presenceChanged' ? [frame.payload.presence] : [],
  )
const presenceOf = (room: ReturnType<typeof harness>, name: string) =>
  room.state().seats.find((seat) => seat.name === name)!.presence

function harness(
  options: { code?: string; store?: MemoryStore; runtime?: Partial<RuntimeOptions> } = {},
) {
  const clock = scheduler()
  const rng = random(7)
  const frames = new Map<string, ServerFrame[]>()
  const closes = new Map<string, number>()
  const reasons = new Map<string, string | undefined>()
  const topics = new Map<string, Set<string>>()
  const push = (conn: string, frame: ServerFrame) =>
    frames.set(conn, [
      ...(frames.get(conn) ?? []),
      JSON.parse(JSON.stringify(frame)) as ServerFrame,
    ])
  const transport: Transport = {
    send: push,
    subscribe: (conn, room) => topics.set(room, new Set([...(topics.get(room) ?? []), conn])),
    unsubscribe: (conn, room) => topics.get(room)?.delete(conn),
    publish: (room, frame) => {
      for (const conn of topics.get(room) ?? []) push(conn, frame)
    },
    close: (conn, code, reason) => {
      closes.set(conn, code)
      reasons.set(conn, reason)
      for (const topic of topics.values()) topic.delete(conn)
    },
  }
  const store = options.store ?? memoryStore()
  if (!store.rows.has(ROOM))
    store.rows.set(ROOM, {
      slug: parseSlug('482913')!,
      name: 'Team Alpha',
      access: options.code === undefined ? 'open' : 'locked',
      code: options.code === undefined ? null : parseAccessCode(options.code)!,
      settings: DEFAULT_SETTINGS,
      accessEpoch: 0,
    })
  const history = memoryHistory()
  const telemetry = telemetryRecorder()
  const runtime = createRoomRuntime(
    {
      transport,
      clock,
      ids: memoryIds(clock.now, rng.bits),
      secrets: memorySecrets,
      store,
      history,
      telemetry,
    },
    { build: 'test', ...options.runtime },
  )
  let count = 0

  async function connect(hello: Record<string, unknown> = {}, ip: string | null = '192.0.2.1') {
    count += 1
    const conn = `c${count}`
    runtime.open(conn, { room: ROOM, ip })
    await runtime.receive(
      conn,
      JSON.stringify({ frame: 'hello', v: 1, build: 'test', name: 'Ada', avatar: 'ada', ...hello }),
    )
    return conn
  }
  const of = (conn: string) => frames.get(conn) ?? []
  const welcome = (conn: string) => {
    const found = of(conn).findLast((frame) => frame.frame === 'welcome')
    if (found?.frame !== 'welcome') throw new Error(`no welcome for ${conn}`)
    return found
  }
  let ids = 0
  async function send(conn: string, command: Command, id = `m${(ids += 1)}`) {
    await runtime.receive(conn, JSON.stringify({ frame: 'cmd', id, ...command }))
    return of(conn).findLast(
      (frame) => (frame.frame === 'ack' || frame.frame === 'nack') && frame.id === id,
    )
  }
  const advance = (ms: number) =>
    clock.run(
      clock.now() + ms,
      () => {},
      () => false,
    )
  const state = () => runtime.inspect(ROOM)!.state
  const current = () => state().activity.current
  return {
    clock,
    runtime,
    store,
    history,
    telemetry,
    frames,
    closes,
    reasons,
    connect,
    of,
    welcome,
    send,
    advance,
    state,
    current,
  }
}

/** A store whose release stays unwritten until `finish` is called, as the real one does while Postgres is away. */
function heldRelease() {
  const memory = memoryStore()
  const held = { claims: 0, finish: () => {} }
  const store: MemoryStore = {
    ...memory,
    claim: (key) => {
      held.claims += 1
      return memory.claim(key)
    },
    release: (key, snapshot) =>
      new Promise((resolve) => {
        held.finish = () => resolve(memory.release(key, snapshot))
      }),
  }
  return { store, held }
}

/** A room whose last socket left long enough ago that it is being released, and a new socket's hello for it. */
async function helloDuringRelease() {
  const { store, held } = heldRelease()
  const room = harness({ store })
  room.runtime.closed(await room.connect())
  await room.advance(RUNTIME_LIMITS.unloadMs)
  room.runtime.open('late', { room: ROOM, ip: '192.0.2.1' })
  const answered = room.runtime.receive(
    'late',
    JSON.stringify({ frame: 'hello', v: 1, build: 'test', name: 'Ada', avatar: 'ada' }),
  )
  return { room, held, answered }
}

describe('a hello for a room still being released', () => {
  test('waits for the release before it claims the room again', async () => {
    const { room, held, answered } = await helloDuringRelease()
    await room.advance(RUNTIME_LIMITS.graceMs - 1)
    expect(held.claims).toBe(1)
    held.finish()
    await answered
    expect(held.claims).toBe(2)
    expect(room.welcome('late').view.room.name).toBe('Team Alpha')
  })

  test('is closed 1013 after the grace when the release does not end, and claims nothing', async () => {
    const { room, held, answered } = await helloDuringRelease()
    await room.advance(RUNTIME_LIMITS.graceMs)
    expect(room.closes.get('late')).toBe(1013)
    await answered
    expect(held.claims).toBe(1)
    expect(room.telemetry.failures.map((failure) => failure.action)).toEqual(['store'])

    held.finish()
    expect(room.welcome(await room.connect()).view.room.name).toBe('Team Alpha')
  })
})

/** The current round's votes as [seat, card label]. */
const labels = (view: View) =>
  view.activity.rounds.at(-1)!.votes.map((vote) => [vote.seat, vote.card?.label ?? null])

const vote = (round: string, card = '5'): Command => ({
  type: 'poker.vote',
  payload: { round, card },
})

describe('the handshake', () => {
  test('a hello is answered with a welcome: seat, a 43-character token, seq and project(state, seat)', async () => {
    const room = harness()
    const conn = await room.connect()
    const welcome = room.welcome(conn)
    expect(welcome.seat).toBe(0 as SeatIndex)
    expect(welcome.seatToken).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(welcome.seq).toBe(room.runtime.inspect(ROOM)!.seq)
    expect(welcome.view).toEqual(project(room.state(), welcome.seat))
  })

  test("a welcome carries the runtime clock's time as serverNow", async () => {
    const room = harness()
    await room.advance(5_000)
    expect(room.welcome(await room.connect()).serverNow).toBe(room.clock.now())
  })

  test('another protocol version is closed with 4001, a first frame that is no hello with 1008', async () => {
    const room = harness()
    const old = await room.connect({ v: 2 })
    expect(room.closes.get(old)).toBe(4001)
    room.runtime.open('raw', { room: ROOM, ip: '192.0.2.1' })
    await room.runtime.receive('raw', JSON.stringify({ frame: 'ping' }))
    expect(room.closes.get('raw')).toBe(1008)
    expect(room.of('raw')).toEqual([])
  })

  test('a room the store does not know is closed with 4004', async () => {
    const room = harness()
    room.store.rows.clear()
    room.runtime.open('x', { room: 'nowhere', ip: '192.0.2.1' })
    await room.runtime.receive(
      'x',
      JSON.stringify({ frame: 'hello', v: 1, build: 't', name: 'Ada', avatar: 'a' }),
    )
    expect(room.closes.get('x')).toBe(4004)
  })
})

describe('seat tokens and resume', () => {
  test('the room keeps the SHA-256 of a token, never the token', async () => {
    const room = harness()
    const { seatToken, seat } = room.welcome(await room.connect())
    const snapshot = room.runtime.inspect(ROOM)!
    const secret = snapshot.seats.find((entry) => entry.seat === seat)!
    expect(secret.hash).toBe(createHash('sha256').update(seatToken).digest('hex'))
    expect(sha256(seatToken)).toBe(secret.hash)
    expect(JSON.stringify(snapshot)).not.toContain(seatToken)
  })

  test('resume by token returns the seat, its hidden vote and the full view; an unknown token is closed 4004', async () => {
    const room = harness()
    const first = await room.connect()
    const { seatToken, seat } = room.welcome(first)
    await room.send(first, vote(room.current(), '8'))
    room.runtime.closed(first)
    await room.advance(RUNTIME_LIMITS.graceMs)
    expect(room.state().seats[0]!.presence).toBe('reconnecting')
    const again = await room.connect({ seatToken, lastSeq: 1 })
    const welcome = room.welcome(again)
    expect(welcome.seat).toBe(seat)
    expect(welcome.seatToken).toBe(seatToken)
    expect(welcome.view).toEqual(project(room.state(), seat))
    expect(labels(welcome.view)).toEqual([[seat, '8']])
    expect(room.state().seats[0]!.presence).toBe('active')
    const stranger = await room.connect({ seatToken: 'x'.repeat(43) })
    expect(room.closes.get(stranger)).toBe(4004)
  })

  test('one seat may hold two sockets; it is reconnecting only when the last one is lost', async () => {
    const room = harness()
    const first = await room.connect()
    const second = await room.connect({ seatToken: room.welcome(first).seatToken })
    room.runtime.closed(first)
    expect(room.state().seats[0]!.presence).toBe('active')
    room.runtime.closed(second)
    await room.advance(RUNTIME_LIMITS.graceMs)
    expect(room.state().seats[0]!.presence).toBe('reconnecting')
  })
})

describe('one seat, several sockets', () => {
  const own = (frames: ServerFrame[]) => frames.filter((frame) => frame.frame === 'own')

  test("a vote is told to the seat's other sockets, never to the sender or another seat", async () => {
    const room = harness()
    const first = await room.connect()
    const second = await room.connect({ seatToken: room.welcome(first).seatToken })
    const watcher = await room.connect({ name: 'Bo' })
    const round = room.current()
    await room.send(first, vote(round, '5'), 'v1')
    expect(own(room.of(second))).toEqual([{ frame: 'own', round, card: '5' }])
    // After the event, so a tab holds the seat's vote when the card arrives.
    expect(
      room
        .of(second)
        .map((frame) => frame.frame)
        .slice(-2),
    ).toEqual(['evt', 'own'])
    expect(own(room.of(first))).toEqual([])
    await room.send(second, vote(round, '8'))
    expect(own(room.of(first))).toEqual([{ frame: 'own', round, card: '8' }])
    // A repeat is applied once: its old card reaches nobody, and its sender learns the card the room holds now.
    await room.send(first, vote(round, '5'), 'v1')
    expect(own(room.of(second))).toHaveLength(1)
    expect(own(room.of(first)).at(-1)).toEqual({ frame: 'own', round, card: '8' })
    await room.send(second, { type: 'poker.clearVote', payload: { round } })
    await room.send(first, vote(round, '5'), 'v1')
    expect(own(room.of(first)).at(-1)).toEqual({ frame: 'own', round, card: null })
    expect(own(room.of(watcher))).toEqual([])
  })

  test('a seat with one socket, and a refused vote, send no own frame', async () => {
    const room = harness()
    const first = await room.connect()
    await room.send(first, vote(room.current()))
    expect(own(room.of(first))).toEqual([])
    const second = await room.connect({ seatToken: room.welcome(first).seatToken })
    await room.send(first, vote(room.current(), 'nope'))
    expect(own(room.of(second))).toEqual([])
  })
})

describe('a welcome says that the seat took its card back', () => {
  const clearVote = (round: string): Command => ({ type: 'poker.clearVote', payload: { round } })
  const role = (seat: SeatIndex, to: 'player' | 'spectator'): Command => ({
    type: 'seat.setRole',
    payload: { seat, role: to },
  })
  async function seat() {
    const store = memoryStore()
    const room = harness({ store })
    const first = await room.connect()
    const { seatToken, seat } = room.welcome(first)
    const again = async (on = room) => on.welcome(await on.connect({ seatToken })).cleared
    return { store, room, first, seatToken, seat, again }
  }

  test('from the clear until the next vote or round, to that seat alone', async () => {
    const { room, first, again } = await seat()
    const other = await room.connect({ name: 'Bo' })
    expect(await again()).toBeUndefined()
    await room.send(first, vote(room.current()))
    expect(await again()).toBeUndefined()
    await room.send(first, clearVote(room.current()))
    expect(await again()).toBe(true)
    const { seatToken } = room.welcome(other)
    expect(room.welcome(await room.connect({ seatToken })).cleared).toBeUndefined()
    await room.send(first, vote(room.current()))
    expect(await again()).toBeUndefined()
    await room.send(first, clearVote(room.current()))
    await room.send(first, { type: 'poker.reset', payload: { round: room.current() } })
    expect(await again()).toBeUndefined()
  })

  test('a vote dropped by turning spectator counts, a switch without a card does not', async () => {
    const { room, first, seat: self, again } = await seat()
    await room.send(first, role(self, 'spectator'))
    await room.send(first, role(self, 'player'))
    expect(await again()).toBeUndefined()
    await room.send(first, vote(room.current()))
    await room.send(first, role(self, 'spectator'))
    await room.send(first, role(self, 'player'))
    expect(await again()).toBe(true)
  })

  test('the next process reads it from the snapshot', async () => {
    const { store, room, first, again } = await seat()
    await room.send(first, vote(room.current()))
    await room.send(first, clearVote(room.current()))
    await room.runtime.drain()
    expect(await again(harness({ store }))).toBe(true)
  })
})

describe('away is a seat whose every socket is hidden', () => {
  const say = (presence: 'active' | 'away'): Command => ({
    type: 'seat.setPresence',
    payload: { presence },
  })
  async function twoTabs() {
    const room = harness()
    const first = await room.connect()
    const { seatToken } = room.welcome(first)
    const second = await room.connect({ seatToken })
    const watcher = await room.connect({ name: 'Bo' })
    const mark = room.of(watcher).length
    const changes = () => presenceChanges(room.of(watcher).slice(mark))
    return { room, first, second, seatToken, changes }
  }

  test('one hidden tab of two leaves the seat active and publishes nothing', async () => {
    const { room, first, changes } = await twoTabs()
    expect(await room.send(first, say('away'))).toMatchObject({ frame: 'ack' })
    expect(presenceOf(room, 'Ada')).toBe('active')
    expect(changes()).toEqual([])
  })

  test('both tabs hidden turn the seat away once, one back turns it active', async () => {
    const { room, first, second, changes } = await twoTabs()
    await room.send(first, say('away'))
    await room.send(second, say('away'))
    expect(presenceOf(room, 'Ada')).toBe('away')
    expect(changes()).toEqual(['away'])
    await room.send(first, say('active'))
    expect(changes()).toEqual(['away', 'active'])
  })

  test('closing the visible tab leaves the hidden one: the seat turns away', async () => {
    const { room, first, second, changes } = await twoTabs()
    await room.send(first, say('away'))
    room.runtime.closed(second)
    expect(presenceOf(room, 'Ada')).toBe('away')
    expect(changes()).toEqual(['away'])
  })

  test('a socket welcomed while the seat is away turns it active, its welcome saying so', async () => {
    const { room, first, second, seatToken, changes } = await twoTabs()
    await room.send(first, say('away'))
    await room.send(second, say('away'))
    const third = await room.connect({ seatToken })
    expect(presenceOf(room, 'Ada')).toBe('active')
    expect(changes()).toEqual(['away', 'active'])
    expect(room.welcome(third).view).toEqual(project(room.state(), room.welcome(third).seat))
  })
})

describe('presence and the heartbeat', () => {
  test('a lost seat stays active for the 3 s grace: at 2_999 ms it is active and nothing is published', async () => {
    const room = harness()
    const first = await room.connect()
    const watcher = await room.connect({ name: 'Bo' })
    const mark = room.of(watcher).length
    room.runtime.closed(first)
    await room.advance(RUNTIME_LIMITS.graceMs - 1)
    expect(presenceOf(room, 'Ada')).toBe('active')
    expect(presenceChanges(room.of(watcher).slice(mark))).toEqual([])
  })

  test('a runtime given its own grace turns a lost seat reconnecting after it', async () => {
    const room = harness({ runtime: { graceMs: 50 } })
    const first = await room.connect()
    await room.connect({ name: 'Bo' })
    room.runtime.closed(first)
    await room.advance(50)
    expect(presenceOf(room, 'Ada')).toBe('reconnecting')
  })

  test('a socket back with its token within the grace gets a welcome; its seat stays active and no presence changes', async () => {
    const room = harness()
    const first = await room.connect()
    const watcher = await room.connect({ name: 'Bo' })
    const { seatToken } = room.welcome(first)
    const mark = room.of(watcher).length
    room.runtime.closed(first)
    await room.advance(2_000)
    const again = await room.connect({ seatToken })
    expect(room.welcome(again).seatToken).toBe(seatToken)
    expect(presenceOf(room, 'Ada')).toBe('active')
    expect(presenceChanges(room.of(watcher).slice(mark))).toEqual([])
  })

  test('at 3 s the lost seat turns reconnecting, and it is gone 120 s after the loss', async () => {
    const room = harness()
    const first = await room.connect()
    const watcher = await room.connect({ name: 'Bo' })
    const mark = room.of(watcher).length
    room.runtime.closed(first)
    await room.advance(RUNTIME_LIMITS.graceMs)
    expect(presenceOf(room, 'Ada')).toBe('reconnecting')
    expect(presenceChanges(room.of(watcher).slice(mark))).toEqual(['reconnecting'])
    await room.advance(RUNTIME_LIMITS.holdMs - RUNTIME_LIMITS.graceMs)
    expect(presenceOf(room, 'Ada')).toBe('gone')
  })

  test('a hello by the name of a seat still within its grace takes that seat back, not a new one', async () => {
    const room = harness()
    const first = await room.connect()
    const seat = room.welcome(first).seat
    room.runtime.closed(first)
    await room.advance(1_000)
    const again = await room.connect()
    expect(room.welcome(again).seat).toBe(seat)
    expect(room.state().seats).toHaveLength(1)
    expect(presenceOf(room, 'Ada')).toBe('active')
  })

  test('a lost socket holds its seat 120 s, then the seat is gone', async () => {
    const room = harness()
    const conn = await room.connect()
    room.runtime.closed(conn)
    await room.advance(RUNTIME_LIMITS.holdMs - 1)
    expect(room.state().seats[0]!.presence).toBe('reconnecting')
    await room.advance(1)
    expect(room.state().seats[0]!.presence).toBe('gone')
  })

  test('the server pings every 25 s and closes a socket silent for 60 s with 1001', async () => {
    const room = harness()
    const quiet = await room.connect()
    const talker = await room.connect({ name: 'Bo' })
    await room.advance(RUNTIME_LIMITS.pingIntervalMs)
    expect(room.of(quiet).at(-1)).toEqual({ frame: 'ping' })
    for (let beat = 0; beat < 3; beat += 1) {
      await room.runtime.receive(talker, JSON.stringify({ frame: 'pong' }))
      await room.advance(RUNTIME_LIMITS.pingIntervalMs)
    }
    expect(room.closes.get(quiet)).toBe(1001)
    expect(room.closes.has(talker)).toBe(false)
    expect(room.state().seats.find((seat) => seat.name === 'Ada')!.presence).toBe('reconnecting')
  })
})

describe('a socket that has not said hello', () => {
  test('is closed with 1008 after 10 s, whatever room it asked for, and is no seat', async () => {
    const room = harness()
    room.runtime.open('mute', { room: ROOM, ip: null })
    await room.advance(9_999)
    expect(room.closes.has('mute')).toBe(false)
    await room.advance(1)
    expect(room.closes.get('mute')).toBe(1008)
    expect(room.runtime.stats()).toEqual({ connections: 0, rooms: 0 })
  })

  test('a hello within the 10 s keeps it, and a socket that left is not closed again', async () => {
    const room = harness()
    const ada = await room.connect()
    room.runtime.open('left', { room: ROOM, ip: null })
    room.runtime.closed('left')
    await room.advance(RUNTIME_LIMITS.helloMs)
    expect(room.closes.size).toBe(0)
    expect(room.welcome(ada).seat).toBe(0 as SeatIndex)
  })

  test('only a socket that takes a seat reports one: a join and a resume, no upgrade and no refusal', async () => {
    const room = harness({ code: 'Kröte' })
    const seated: string[] = []
    const say = async (conn: string, hello?: Record<string, unknown>) => {
      room.runtime.open(conn, { room: ROOM, ip: null, seated: () => seated.push(conn) })
      if (hello !== undefined)
        await room.runtime.receive(
          conn,
          JSON.stringify({
            frame: 'hello',
            v: 1,
            build: 'test',
            name: 'Ada',
            avatar: 'a',
            ...hello,
          }),
        )
    }
    await say('mute')
    await say('stranger', { code: 'guess' })
    expect(seated).toEqual([])
    await say('join', { code: 'Kröte' })
    await say('resume', { seatToken: room.welcome('join').seatToken })
    expect(seated).toEqual(['join', 'resume'])
  })
})

describe('the lock', () => {
  test('a missing and a wrong code are closed with 4005, and the unseated socket hears nothing', async () => {
    const room = harness({ code: 'Kröte' })
    const missing = await room.connect()
    const wrong = await room.connect({ code: 'frosch' })
    expect(room.closes.get(missing)).toBe(4005)
    expect(room.closes.get(wrong)).toBe(4005)
    expect(room.of(missing)).toEqual([])
    expect(room.of(wrong)).toEqual([])
  })

  test("the code matches in any case and after NFKC, and a seated seat's view holds it", async () => {
    const room = harness({ code: 'Kröte' })
    const conn = await room.connect({ code: '  KRÖTE ' })
    const welcome = room.welcome(conn)
    expect(welcome.view.room.code).toBe(parseAccessCode('Kröte')!)
    const decomposed = await room.connect({ name: 'Bo', code: 'kro\u0308te' })
    expect(room.welcome(decomposed).seat).toBe(1 as SeatIndex)
  })

  test('the sixth attempt of one address within a minute is refused without a comparison', async () => {
    const room = harness({ code: 'Kröte' })
    for (let attempt = 0; attempt < RUNTIME_LIMITS.addressAttempts; attempt += 1)
      expect(room.closes.get(await room.connect({ code: `guess ${attempt}` }, '192.0.2.9'))).toBe(
        4005,
      )
    const sixth = await room.connect({ code: 'Kröte' }, '192.0.2.9')
    expect(room.closes.get(sixth)).toBe(4005)
    expect(room.reasons.get(sixth)).toBe('paused:60')
    const elsewhere = await room.connect({ code: 'Kröte' }, '192.0.2.10')
    expect(room.welcome(elsewhere).seat).toBe(0 as SeatIndex)
    await room.advance(RUNTIME_LIMITS.attemptBlockMs)
    const later = await room.connect({ name: 'Bo', code: 'Kröte' }, '192.0.2.9')
    expect(room.welcome(later).seat).toBe(1 as SeatIndex)
  })

  test('a socket with no client address counts against the room alone', async () => {
    const room = harness({ code: 'Kröte' })
    for (let attempt = 0; attempt < RUNTIME_LIMITS.addressAttempts; attempt += 1)
      await room.connect({ code: 'guess' }, null)
    const right = await room.connect({ code: 'Kröte' }, null)
    expect(room.welcome(right).seat).toBe(0 as SeatIndex)
  })

  test('sixty wrong codes in a minute pause the room for every address', async () => {
    const room = harness({ code: 'Kröte' })
    for (let attempt = 0; attempt < RUNTIME_LIMITS.roomAttempts; attempt += 1)
      expect(room.reasons.get(await room.connect({ code: 'guess' }, `198.51.100.${attempt}`))).toBe(
        attempt === 59 ? 'paused:60' : undefined,
      )
    await room.advance(RUNTIME_LIMITS.attemptBlockMs - 41_500)
    const right = await room.connect({ code: 'Kröte' }, '192.0.2.21')
    expect(room.closes.get(right)).toBe(4005)
    expect(room.reasons.get(right)).toBe('paused:42')
  })

  test('only a 4005 during a pause names one, from the refusal that starts it', async () => {
    const room = harness({ code: 'Kröte' })
    const refused: (string | undefined)[] = []
    for (let attempt = 0; attempt < RUNTIME_LIMITS.addressAttempts; attempt += 1)
      refused.push(room.reasons.get(await room.connect({ code: 'guess' }, '192.0.2.9')))
    expect(refused).toEqual([undefined, undefined, undefined, undefined, 'paused:60'])
    expect(room.reasons.get(await room.connect({}, '192.0.2.10'))).toBeUndefined()
  })

  test('raising the access epoch closes the other seats with 4005 and keeps the one who locked', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const boToken = room.welcome(bo).seatToken
    const result = room.runtime.setAccess(ROOM, {
      access: 'locked',
      code: parseAccessCode('neu')!,
      by: room.welcome(ada).seat,
      reseat: true,
    })
    expect(result).toEqual({ ok: true, accessEpoch: 1 })
    expect(room.closes.get(bo)).toBe(4005)
    expect(room.closes.has(ada)).toBe(false)
    expect(room.state().seats[1]!.presence).toBe('gone')
    expect(room.closes.get(await room.connect({ name: 'Bo', seatToken: boToken }))).toBe(4005)
    const back = await room.connect({ seatToken: room.welcome(ada).seatToken })
    expect(room.welcome(back).seat).toBe(0 as SeatIndex)
    // With the new code Bo takes the old place back by name.
    expect(room.welcome(await room.connect({ name: 'Bo', code: 'NEU' })).seat).toBe(1 as SeatIndex)
  })

  test('a removed seat is never sent the new code, and its resumes count as no attempt', async () => {
    const room = harness({ code: 'alt' })
    const ada = await room.connect({ code: 'alt' })
    const bo = await room.connect({ name: 'Bo', code: 'alt' })
    const { seatToken } = room.welcome(bo)
    room.runtime.setAccess(ROOM, {
      access: 'locked',
      code: parseAccessCode('neu')!,
      by: room.welcome(ada).seat,
      reseat: true,
    })
    expect(JSON.stringify(room.of(bo))).not.toContain('neu')
    expect(JSON.stringify(room.of(ada))).toContain('neu')
    // The old password beside the old token is not compared: no pause, however often.
    for (let attempt = 0; attempt < RUNTIME_LIMITS.roomAttempts; attempt += 1) {
      const again = await room.connect({ name: 'Bo', seatToken, code: 'alt' })
      expect(room.closes.get(again)).toBe(4005)
    }
    expect(room.welcome(await room.connect({ name: 'Cy', code: 'neu' })).seat).toBe(2 as SeatIndex)
  })

  test('a removed seat of a room that is open since sits down again', async () => {
    const room = harness({ code: 'alt' })
    const ada = await room.connect({ code: 'alt' })
    const bo = await room.connect({ name: 'Bo', code: 'alt' })
    const { seatToken } = room.welcome(bo)
    room.runtime.setAccess(ROOM, {
      access: 'open',
      code: null,
      by: room.welcome(ada).seat,
      reseat: true,
    })
    expect(room.closes.get(bo)).toBe(4004)
    expect(room.closes.get(await room.connect({ name: 'Bo', seatToken }))).toBe(4004)
  })
})

describe('reclaim by name', () => {
  test('a seat that is reconnecting is taken back by name: same index, no hidden vote, a new token', async () => {
    const room = harness()
    const first = await room.connect({ name: 'Cem' })
    const { seat, seatToken } = room.welcome(first)
    await room.connect({ name: 'Dana' })
    await room.send(first, vote(room.current(), '3'))
    room.runtime.closed(first)
    await room.advance(RUNTIME_LIMITS.graceMs)
    const again = await room.connect({ name: 'Cem' })
    const welcome = room.welcome(again)
    expect(welcome.seat).toBe(seat)
    expect(welcome.seatToken).not.toBe(seatToken)
    expect(welcome.view.activity.rounds.at(-1)!.votes).toEqual([])
    expect(room.state().activity.rounds.at(-1)!.votes).toEqual([])
    expect(room.state().seats.find((s) => s.index === seat)!.presence).toBe('active')
    expect(room.closes.get(await room.connect({ name: 'Cem', seatToken }))).toBe(4004)
  })

  test('a reclaim that makes the seat the only active player reveals nothing, its old vote is gone', async () => {
    const room = harness()
    const cem = await room.connect({ name: 'Cem' })
    const dana = await room.connect({ name: 'Dana' })
    await room.send(dana, {
      type: 'room.setSettings',
      payload: { autoReveal: true, revealCountdown: 0 },
    })
    await room.send(cem, vote(room.current(), '3'))
    room.runtime.closed(cem)
    await room.advance(RUNTIME_LIMITS.graceMs)
    await room.send(dana, {
      type: 'seat.setRole',
      payload: { seat: room.welcome(dana).seat, role: 'spectator' },
    })
    const welcome = room.welcome(await room.connect({ name: 'Cem' }))
    expect(welcome.cleared).toBe(true)
    expect(room.state().activity.rounds.at(-1)).toMatchObject({ state: 'voting', votes: [] })
    expect(room.history.rounds).toHaveLength(0)
  })

  test('an active seat is never taken by name: the same name gets a new seat', async () => {
    const room = harness()
    await room.connect({ name: 'Cem' })
    expect(room.welcome(await room.connect({ name: 'Cem' })).seat).toBe(1 as SeatIndex)
  })
})

describe('limits', () => {
  test('a burst of ten passes, the eleventh is nacked rate_limited, the tenth refusal closes 4008', async () => {
    const room = harness()
    const conn = await room.connect()
    const answers: string[] = []
    for (let i = 0; i < 20; i += 1) {
      const answer = await room.send(conn, { type: 'seat.rename', payload: { name: `Ada ${i}` } })
      answers.push(answer?.frame === 'nack' ? answer.reason : (answer?.frame ?? 'none'))
    }
    expect(answers.slice(0, 10)).toEqual(Array(10).fill('ack'))
    expect(answers.slice(10)).toEqual(Array(10).fill('rate_limited'))
    expect(room.closes.get(conn)).toBe(4008)
  })

  test('a pong costs a token like any frame', async () => {
    const room = harness()
    const conn = await room.connect()
    for (let i = 0; i < 10; i += 1)
      await room.runtime.receive(conn, JSON.stringify({ frame: 'pong' }))
    expect((await room.send(conn, vote(room.current())))?.frame).toBe('nack')
    for (let i = 0; i < 9; i += 1)
      await room.runtime.receive(conn, JSON.stringify({ frame: 'pong' }))
    expect(room.closes.get(conn)).toBe(4008)
  })

  test('the bucket refills at five per second', async () => {
    const room = harness()
    const conn = await room.connect()
    for (let i = 0; i < 10; i += 1)
      await room.send(conn, {
        type: 'seat.setPresence',
        payload: { presence: i % 2 ? 'active' : 'away' },
      })
    expect((await room.send(conn, vote(room.current())))?.frame).toBe('nack')
    await room.advance(200)
    expect((await room.send(conn, vote(room.current())))?.frame).toBe('ack')
  })

  test('one fx per seat in 2 s; the server names the sender', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const react = JSON.stringify({
      frame: 'fx',
      seat: 7,
      type: 'seat.react',
      payload: { emoji: '👍', to: null },
    })
    await room.runtime.receive(ada, react)
    await room.runtime.receive(ada, react)
    await room.advance(RUNTIME_LIMITS.fxIntervalMs)
    await room.runtime.receive(ada, react)
    const fx = room.of(bo).filter((frame) => frame.frame === 'fx')
    expect(fx).toHaveLength(2)
    expect(fx[0]).toEqual({
      frame: 'fx',
      seat: 0 as SeatIndex,
      type: 'seat.react',
      payload: { emoji: '👍', to: null },
    })
  })

  test('with reactions switched off the room drops them and strikes nobody', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const react = JSON.stringify({
      frame: 'fx',
      type: 'seat.react',
      payload: { emoji: '👍', to: null },
    })
    const fxOf = () => room.of(bo).filter((frame) => frame.frame === 'fx')
    const reactions = (on: boolean) =>
      room.send(ada, { type: 'room.setSettings', payload: { reactions: on } })
    expect((await reactions(false))?.frame).toBe('ack')
    // Twelve throws, two seconds apart: more than the strikes that close a socket.
    for (let i = 0; i < 12; i += 1) {
      await room.runtime.receive(ada, react)
      await room.advance(RUNTIME_LIMITS.fxIntervalMs)
    }
    expect(fxOf()).toHaveLength(0)
    expect((await reactions(true))?.frame).toBe('ack')
    await room.runtime.receive(ada, react)
    expect(fxOf()).toHaveLength(1)
  })
})

describe('the poke', () => {
  test("reaches the room from a spectator's seat, with its sender, and shares the fx limit", async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    await room.send(ada, {
      type: 'seat.setRole',
      payload: { seat: 0 as SeatIndex, role: 'spectator' },
    })
    await room.runtime.receive(
      ada,
      JSON.stringify({ frame: 'fx', type: 'seat.poke', payload: { to: 1 } }),
    )
    await room.runtime.receive(
      ada,
      JSON.stringify({ frame: 'fx', type: 'seat.react', payload: { emoji: '👍', to: null } }),
    )
    expect(room.of(bo).filter((frame) => frame.frame === 'fx')).toEqual([
      { frame: 'fx', seat: 0 as SeatIndex, type: 'seat.poke', payload: { to: 1 as SeatIndex } },
    ])
  })
})

describe('rounds and timers', () => {
  test('auto reveal counts down on the clock port and a player can cancel it', async () => {
    const room = harness()
    const ada = await room.connect()
    await room.send(ada, {
      type: 'room.setSettings',
      payload: { autoReveal: true, revealCountdown: 3 },
    })
    await room.send(ada, vote(room.current(), '5'))
    const round = () => room.state().activity.rounds.at(-1)!
    expect(round().countdown?.endsAt).toBe(room.clock.now() + 3000)
    await room.send(ada, { type: 'poker.cancelReveal', payload: { round: round().id } })
    await room.advance(5000)
    expect(round().state).toBe('voting')
    await room.send(ada, { type: 'topic.next', payload: { round: round().id } })
    await room.send(ada, vote(room.current(), '8'))
    await room.advance(3000)
    expect(round().state).toBe('revealed')
    expect(room.history.rounds).toHaveLength(1)
  })
})

describe('the device id', () => {
  test("reaches history with a seat's first vote of a day, once, and no frame or snapshot", async () => {
    const room = harness()
    const device = 'device-7f3a'
    const ada = await room.connect({ device })
    await room.send(ada, vote(room.current(), '3'))
    await room.send(ada, vote(room.current(), '5'))
    expect(room.history.days).toEqual([`2026-01-01|${device}`])
    await room.advance(24 * 3600 * 1000)
    const again = await room.connect({ device, seatToken: room.welcome(ada).seatToken })
    await room.send(again, vote(room.current(), '8'))
    expect(room.history.days).toEqual([`2026-01-01|${device}`, `2026-01-02|${device}`])
    const everything =
      JSON.stringify([...room.frames.values()]) + JSON.stringify(room.runtime.inspect(ROOM))
    expect(everything).not.toContain(device)
  })
})

describe('snapshots', () => {
  test('a drained room is claimed by the next process from its snapshot and resumes every seat', async () => {
    const store = memoryStore()
    const before = harness({ store })
    const ada = await before.connect()
    const { seatToken, seat } = before.welcome(ada)
    await before.send(ada, vote(before.current(), '13'))
    const seq = before.runtime.inspect(ROOM)!.seq
    await before.runtime.drain()
    expect(before.closes.get(ada)).toBe(4002)

    const after = harness({ store })
    const back = await after.connect({ seatToken })
    const welcome = after.welcome(back)
    expect(welcome.seat).toBe(seat)
    // Back within the grace of the claim: the seat never turned reconnecting, so no event moved the seq.
    expect(welcome.seq).toBe(seq)
    expect(labels(welcome.view)).toEqual([[seat, '13']])
  })

  test('a snapshot an earlier build wrote mid-round is read, shown and revealed (snapshot-fixture.json)', async () => {
    const deck = DECKS.fibonacci
    const checkout = '00000000-0000-7000-8000-000000000001'
    const search = '00000000-0000-7000-8000-000000000003'
    const [first, second] = [
      '00000000-0000-7000-8000-000000000002',
      '00000000-0000-7000-8000-000000000007',
    ]
    const five = { label: '5', value: 5 }
    const plain = { url: null, ref: null, final: null }
    const ran = { attempt: 1, deck, timerEndsAt: null, countdown: null, armed: true }

    const snapshot = importSnapshot(snapshotFixture)
    expect(snapshot).toBeDefined()
    const store = memoryStore()
    store.snapshots.set(ROOM, snapshot!)
    const room = harness({ store, code: 'k7m2qx' })
    const ada = await room.connect({ seatToken: 'fixture-token-ada' })
    expect(room.telemetry.failures).toEqual([])
    expect(room.welcome(ada).view as unknown).toEqual({
      self: 0,
      room: {
        slug: 'team-alpha',
        name: 'Team Alpha',
        access: 'locked',
        code: 'k7m2qx',
        settings: { deck, autoReveal: false, revealCountdown: 3, timer: 0 },
      },
      seats: [
        { index: 0, name: 'Ada', avatar: 'ada', role: 'player', presence: 'active' },
        { index: 1, name: 'Bo', avatar: 'bo', role: 'player', presence: 'active' },
        { index: 2, name: 'Cy', avatar: 'cy', role: 'spectator', presence: 'active' },
      ],
      topics: [
        {
          id: checkout,
          title: 'Checkout',
          url: 'https://example.com/browse/SHOP-1',
          ref: { source: 'jira', id: '10001', key: 'SHOP-1', site: 'example.com' },
          state: 'done',
          final: { ...five, decidedBy: 'agreed', round: first },
        },
        { ...plain, id: search, title: 'Search', state: 'active' },
        {
          ...plain,
          id: '00000000-0000-7000-8000-000000000004',
          title: 'Login',
          state: 'queued',
        },
      ],
      activity: {
        kind: 'poker',
        current: second,
        rounds: [
          {
            ...ran,
            id: first,
            topic: checkout,
            no: 1,
            state: 'revealed',
            startedAt: 1_800_000_001_000,
            revealedAt: 1_800_000_009_000,
            votes: [
              { seat: 0, card: five },
              { seat: 1, card: five },
            ],
          },
          {
            ...ran,
            id: second,
            topic: search,
            no: 2,
            state: 'voting',
            startedAt: 1_800_000_010_000,
            revealedAt: null,
            votes: [
              { seat: 0, card: { label: '3', value: 3 } },
              { seat: 1, card: null },
            ],
          },
        ],
      },
    })

    const reveal: Command = { type: 'poker.reveal', payload: { round: second } }
    expect(await room.send(ada, reveal, 'reveal')).toEqual({ frame: 'ack', id: 'reveal' })
    expect(labels(project(room.state(), 0 as SeatIndex)) as unknown).toEqual([
      [0, '3'],
      [1, '8'],
    ])
    expect(check(room.state())).toEqual([])
  })

  test('a snapshot no longer readable starts the room cold from its row, and says so once', async () => {
    const store = memoryStore()
    const room = harness({ store })
    store.snapshots.set(ROOM, { v: 99 } as unknown as RoomSnapshot)
    const ada = await room.connect({ seatToken: 'from-an-older-build' })
    expect(room.closes.get(ada)).toBe(4004)
    const fresh = await room.connect()
    expect(room.welcome(fresh).view.room.name).toBe('Team Alpha')
    expect(room.telemetry.failures.map((failure) => failure.action)).toEqual(['store'])
  })

  test('a snapshot whose state check cannot even read also starts the room cold', async () => {
    const store = memoryStore()
    const room = harness({ store })
    const odd = { v: 1, state: { seats: [] }, seq: 3, accessEpoch: 0, seats: [] }
    store.snapshots.set(ROOM, odd as unknown as RoomSnapshot)
    const fresh = await room.connect()
    expect(room.welcome(fresh).seq).toBe(1)
    expect(room.telemetry.failures.map((failure) => failure.action)).toEqual(['store'])
  })

  test("a write that finds another owner closes the room's sockets with 4002", async () => {
    const room = harness()
    const ada = await room.connect()
    room.store.steal(ROOM)
    await room.send(ada, vote(room.current()))
    await room.advance(RUNTIME_LIMITS.snapshotDebounceMs)
    expect(room.closes.get(ada)).toBe(4002)
    expect(room.runtime.inspect(ROOM)).toBeUndefined()
  })

  test('nothing the runtime ran failed', async () => {
    const room = harness()
    const ada = await room.connect()
    await room.send(ada, vote(room.current()))
    await room.runtime.receive(ada, '{not json')
    await room.runtime.receive(
      ada,
      JSON.stringify({ frame: 'cmd', id: 'z', type: 'poker.nothing', payload: {} }),
    )
    expect(room.of(ada).at(-1)).toEqual({ frame: 'nack', id: 'z', reason: 'invalid' })
    expect(room.telemetry.failures).toEqual([])
  })
})

describe('what the runtime reports to telemetry', () => {
  test('a command runs inside its span with its type, the room key, the seat index and its traceparent', async () => {
    const room = harness()
    const conn = await room.connect()
    const traceparent = '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01'
    await room.runtime.receive(
      conn,
      JSON.stringify({ frame: 'cmd', id: 't1', traceparent, ...vote(room.current()) }),
    )
    expect(room.telemetry.commands).toEqual([
      {
        info: { type: 'poker.vote', room: ROOM, seat: 0 as SeatIndex, traceparent },
        outcome: { ok: true },
      },
    ])
  })

  test('a refused command carries its reason, and a frame refused before it is a command is counted apart', async () => {
    const room = harness()
    const conn = await room.connect()
    await room.send(conn, vote('00000000-0000-7000-8000-000000000000'))
    await room.runtime.receive(conn, JSON.stringify({ frame: 'cmd', id: 'bad', type: 'nope' }))
    expect(room.telemetry.commands.map((entry) => entry.outcome)).toEqual([
      { ok: false, reason: 'round_unknown' },
    ])
    expect(room.telemetry.rejections).toEqual(['invalid'])
  })

  test('a resume, the reveal, a room loaded and released, its seats and the drain are reported', async () => {
    const room = harness()
    const first = await room.connect()
    const { seatToken } = room.welcome(first)
    await room.send(first, vote(room.current()))
    await room.send(first, { type: 'poker.reveal', payload: { round: room.current() } })
    room.runtime.closed(first)
    await room.connect({ seatToken })
    expect(room.telemetry.resumes.count).toBe(1)
    expect(room.runtime.stats()).toEqual({ connections: 1, rooms: 1 })
    await room.runtime.drain()
    expect(room.telemetry.events).toEqual([
      'room_loaded',
      'seat_joined',
      'round_revealed',
      'room_released',
    ])
    expect(room.telemetry.ended).toEqual([1])
    expect(room.telemetry.handoffs.length).toBe(1)
  })
})

describe('the work outside a command runs in a scope', () => {
  const kinds = (room: ReturnType<typeof harness>) =>
    room.telemetry.scopes.map((scope) => scope.kind)

  test("a first hello runs in a scope of its own, with the room's key", async () => {
    const room = harness()
    await room.connect()
    expect(room.telemetry.scopes).toEqual([{ kind: 'hello', room: ROOM }])
  })

  test('the release of an idle room runs in one', async () => {
    const room = harness()
    room.runtime.closed(await room.connect())
    await room.advance(RUNTIME_LIMITS.unloadMs)
    expect(room.telemetry.scopes.at(-1)).toEqual({ kind: 'release', room: ROOM })
  })

  test('a hold that ends runs in one', async () => {
    const room = harness()
    const ada = await room.connect()
    room.runtime.closed(await room.connect({ name: 'Bo' }))
    for (
      let elapsed = 0;
      elapsed < RUNTIME_LIMITS.holdMs;
      elapsed += RUNTIME_LIMITS.pingIntervalMs
    ) {
      await room.advance(RUNTIME_LIMITS.pingIntervalMs)
      await room.runtime.receive(ada, JSON.stringify({ frame: 'pong' }))
    }
    expect(kinds(room)).toEqual(['hello', 'hello', 'hold'])
  })
})

describe('seat presence in telemetry', () => {
  const seatEvents = (room: ReturnType<typeof harness>) =>
    room.telemetry.events.filter((event) => event.startsWith('seat_'))
  const presenceOf = (room: ReturnType<typeof harness>, seat: number) =>
    room.state().seats.find((candidate) => candidate.index === seat)?.presence

  /** Advances the clock, answering each ping for `conn` so that its socket stays heard and only other holds run out. */
  async function keepAlive(room: ReturnType<typeof harness>, conn: string, ms: number) {
    for (let elapsed = 0; elapsed < ms; elapsed += RUNTIME_LIMITS.pingIntervalMs) {
      await room.advance(RUNTIME_LIMITS.pingIntervalMs)
      await room.runtime.receive(conn, JSON.stringify({ frame: 'pong' }))
    }
  }

  test('a first hello records seat_joined once, and a resume with its token records none', async () => {
    const room = harness()
    const ada = await room.connect()
    const { seatToken } = room.welcome(ada)
    expect(seatEvents(room)).toEqual(['seat_joined'])
    room.runtime.closed(ada)
    await room.connect({ seatToken })
    expect(seatEvents(room)).toEqual(['seat_joined'])
  })

  test('a seat that leaves records seat_left', async () => {
    const room = harness()
    await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    await room.send(bo, { type: 'seat.leave', payload: {} })
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_left'])
  })

  test('a hold that ends records seat_left once', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    room.runtime.closed(bo)
    await keepAlive(room, ada, RUNTIME_LIMITS.holdMs)
    expect(presenceOf(room, 1)).toBe('gone')
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_left'])
    await keepAlive(room, ada, RUNTIME_LIMITS.holdMs)
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_left'])
  })

  test('a seat that resumes and then leaves records seat_left once, and no hold adds another', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const { seatToken } = room.welcome(bo)
    room.runtime.closed(bo)
    await room.advance(RUNTIME_LIMITS.graceMs)
    const again = await room.connect({ seatToken })
    await room.send(again, { type: 'seat.leave', payload: {} })
    await keepAlive(room, ada, RUNTIME_LIMITS.holdMs)
    expect(seatEvents(room).filter((event) => event === 'seat_left')).toHaveLength(1)
  })

  test('a seat kicked with no socket records seat_kicked', async () => {
    const room = harness()
    const ada = await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    room.runtime.closed(bo)
    await room.send(ada, { type: 'seat.kick', payload: { seat: 1 as SeatIndex } })
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_kicked'])
  })

  test('a seat that came back after it showed reconnecting records seat_reconnected, by its token', async () => {
    const room = harness()
    await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const { seatToken } = room.welcome(bo)
    room.runtime.closed(bo)
    await room.advance(RUNTIME_LIMITS.graceMs)
    expect(presenceOf(room, 1)).toBe('reconnecting')
    await room.connect({ seatToken })
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_reconnected'])
  })

  test('a seat that came back after it showed reconnecting records seat_reconnected, by its name', async () => {
    const room = harness()
    await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    room.runtime.closed(bo)
    await room.advance(RUNTIME_LIMITS.graceMs)
    await room.connect({ name: 'Bo' })
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined', 'seat_reconnected'])
  })

  test('a seat back inside the grace records nothing', async () => {
    const room = harness()
    await room.connect()
    const bo = await room.connect({ name: 'Bo' })
    const { seatToken } = room.welcome(bo)
    room.runtime.closed(bo)
    await room.advance(RUNTIME_LIMITS.graceMs - 1)
    await room.connect({ seatToken })
    expect(seatEvents(room)).toEqual(['seat_joined', 'seat_joined'])
  })
})

const topicOf = (id: string, title: string, state: 'queued' | 'active') =>
  ({ id, title, url: null, ref: null, state, final: null }) as Topic

describe('the row and the queue written through', () => {
  test('a queue change and an access epoch change reach history with the whole queue', async () => {
    const room = harness()
    const ada = await room.connect()
    expect(room.history.latest.get(ROOM)?.topics).toHaveLength(1)
    await room.send(ada, {
      type: 'topic.add',
      payload: { topics: [{ title: 'Checkout', url: null, ref: null }] },
    })
    const written = room.history.latest.get(ROOM)!
    expect(written.topics.map((topic) => [topic.title, topic.state])).toEqual([
      [null, 'active'],
      ['Checkout', 'queued'],
    ])
    expect(written.accessEpoch).toBe(0)
    const seat = room.welcome(ada).seat
    room.runtime.setAccess(ROOM, {
      access: 'locked',
      code: parseAccessCode('k7m2qx')!,
      by: seat,
      reseat: true,
    })
    expect(room.history.latest.get(ROOM)).toMatchObject({
      accessEpoch: 1,
      room: { access: 'locked', code: 'k7m2qx' },
    })
  })

  test('a cold room resumes its open topics and continues its round numbers', async () => {
    const store = memoryStore()
    store.rows.set(ROOM, {
      slug: parseSlug('482913')!,
      name: 'Team Alpha',
      access: 'open',
      code: null,
      settings: DEFAULT_SETTINGS,
      accessEpoch: 0,
      topics: [
        topicOf('00000000-0000-7000-8000-00000000000a', 'Queued', 'queued'),
        topicOf('00000000-0000-7000-8000-00000000000b', 'Active', 'active'),
      ],
      rounds: { no: 4, attempt: 2 },
    })
    const room = harness({ store })
    await room.connect()
    expect(room.state().topics.map((entry) => [entry.title, entry.state])).toEqual([
      ['Queued', 'queued'],
      ['Active', 'active'],
    ])
    const round = room.state().activity.rounds.find((entry) => entry.id === room.current())
    expect(round).toMatchObject({
      no: 5,
      attempt: 3,
      topic: '00000000-0000-7000-8000-00000000000b',
    })
  })

  describe('a cold room whose active topic was decided', () => {
    const TOPIC = '00000000-0000-7000-8000-00000000000d'
    const final = {
      label: '8',
      value: 8,
      decidedBy: 'agreed' as const,
      round: '00000000-0000-7000-8000-00000000000e',
    }
    /** The room started from its row, with Ada seated and a card played in the topic's new round. */
    async function decidedRoom() {
      const store = memoryStore()
      store.rows.set(ROOM, {
        slug: parseSlug('482913')!,
        name: 'Team Alpha',
        access: 'open',
        code: null,
        settings: DEFAULT_SETTINGS,
        accessEpoch: 0,
        topics: [{ ...topicOf(TOPIC, 'Checkout', 'active'), final }],
        rounds: { no: 1, attempt: 1 },
      })
      const room = harness({ store })
      const ada = await room.connect()
      await room.send(ada, vote(room.current(), '5'))
      return { store, room, ada, seatToken: room.welcome(ada).seatToken }
    }

    test('is sound, and keeps its seat token over an idle unload and reload', async () => {
      const { room, ada, seatToken } = await decidedRoom()
      expect(room.state().topics[0]!.final).toMatchObject(final)
      expect(check(room.state())).toEqual([])
      room.runtime.closed(ada)
      await room.advance(RUNTIME_LIMITS.unloadMs)
      expect(room.runtime.inspect(ROOM)).toBeUndefined()
      const back = await room.connect({ seatToken })
      expect(room.closes.get(back)).toBeUndefined()
      expect(room.welcome(back).seat).toBe(0 as SeatIndex)
      expect(room.telemetry.failures).toEqual([])
    })

    test('keeps its seats and votes over a restart', async () => {
      const { store, room, seatToken } = await decidedRoom()
      await room.runtime.drain()
      const next = harness({ store })
      const back = await next.connect({ seatToken })
      expect(next.closes.get(back)).toBeUndefined()
      expect(labels(next.welcome(back).view) as unknown).toEqual([[0, '5']])
      expect(next.telemetry.failures).toEqual([])
    })

    test('closes the topic as done when the room moves on, and stays sound', async () => {
      const { room, ada } = await decidedRoom()
      await room.send(ada, { type: 'topic.next', payload: { round: room.current() } })
      expect(room.state().topics.map((topic) => [topic.title, topic.state])).toEqual([
        ['Checkout', 'done'],
        [null, 'active'],
      ])
      expect(check(room.state())).toEqual([])
    })
  })

  test('a cold room without an active topic makes its first queued one active, at its first attempt', async () => {
    const store = memoryStore()
    store.rows.set(ROOM, {
      slug: parseSlug('482913')!,
      name: 'Team Alpha',
      access: 'open',
      code: null,
      settings: DEFAULT_SETTINGS,
      accessEpoch: 0,
      topics: [
        {
          id: '00000000-0000-7000-8000-00000000000c',
          title: 'Next',
          url: null,
          ref: null,
          state: 'queued',
          final: null,
        } as Topic,
      ],
      rounds: { no: 9, attempt: 0 },
    })
    const room = harness({ store })
    await room.connect()
    expect(room.state().topics.map((entry) => [entry.title, entry.state])).toEqual([
      ['Next', 'active'],
    ])
    const round = room.state().activity.rounds.find((entry) => entry.id === room.current())
    expect(round).toMatchObject({ no: 10, attempt: 1 })
  })
})

describe('text the store cannot hold', () => {
  test('is refused at the door, so no snapshot carries it', async () => {
    const room = harness()
    expect(room.closes.get(await room.connect({ avatar: 'a\0' }))).toBe(1008)
    const ada = await room.connect()
    const add: Command = {
      type: 'topic.add',
      payload: { topics: [{ title: 'Pay\uD800', url: null, ref: null }] },
    }
    expect(await room.send(ada, add)).toMatchObject({ frame: 'nack', reason: 'invalid' })
    expect(await room.send(ada, vote(room.current()), 'm\0')).toMatchObject({
      frame: 'nack',
      reason: 'invalid',
    })
    expect(room.state().topics).toHaveLength(1)
    expect(room.state().applied).toEqual([])
  })
})

describe('names (docs/v9/evidence/room-verdict-2.md, Name rules)', () => {
  test('a hello takes the name as the room keeps it: tidied, first letter capital', async () => {
    const room = harness()
    const conn = await room.connect({ name: '  ada   lovelace ' })
    expect(room.welcome(conn).view.seats.map((seat) => seat.name)).toEqual(['Ada lovelace'])
  })

  test.each([
    ['a bidirectional override', 'Ada\u202Ebo'],
    ['a zero-width space', 'Ada\u200Bbo'],
    ['a control character', 'Ada\u0007'],
    ['more than 24 characters', 'A'.repeat(25)],
    ['only whitespace', '   '],
    ['a character outside the set', 'Ada_bo'],
  ])('a hello with %s is closed with 1008 and seats nobody', async (_, name) => {
    const room = harness()
    const conn = await room.connect({ name })
    expect(room.closes.get(conn)).toBe(1008)
    expect(room.of(conn)).toEqual([])
    const next = await room.connect({ name: 'Bo' })
    expect(room.welcome(next).seat).toBe(0 as SeatIndex)
    expect(room.state().seats).toHaveLength(1)
  })

  test('a rename is held to the same rule: a bad name is nacked invalid, a good one is tidied', async () => {
    const room = harness()
    const conn = await room.connect()
    for (const name of ['Bo\u202Ex', 'B'.repeat(25), ' ', 'Bo_x'])
      expect(await room.send(conn, { type: 'seat.rename', payload: { name } })).toMatchObject({
        frame: 'nack',
        reason: 'invalid',
      })
    expect(
      await room.send(conn, { type: 'seat.rename', payload: { name: ' bo   jr ' } }),
    ).toMatchObject({
      frame: 'ack',
    })
    expect(room.state().seats[0]!.name).toBe('Bo jr')
  })

  test('a display name is held to its rule: a bad one is nacked invalid, a good one is tidied and keeps its case', async () => {
    const room = harness()
    const conn = await room.connect()
    for (const name of ['Sprint\u202E 1', 'S'.repeat(61), 'Sprint_1'])
      expect(await room.send(conn, { type: 'room.setTitle', payload: { name } })).toMatchObject({
        frame: 'nack',
        reason: 'invalid',
      })
    await room.send(conn, { type: 'room.setTitle', payload: { name: ' sprint   42 ' } })
    expect(room.state().room.name).toBe('sprint 42')
  })

  test('a name stored before the rules is shown normalised, matched by its normalised form, and left as it is in storage', async () => {
    const store = memoryStore()
    const before = harness({ store })
    await before.connect({ name: 'Zed' })
    await before.runtime.drain()
    const snapshot = store.snapshots.get(ROOM)!
    const stored = { ...snapshot.state.seats[0]!, name: 'zed.x\u202E' }
    store.snapshots.set(ROOM, {
      ...snapshot,
      state: {
        ...snapshot.state,
        seats: [stored],
        room: { ...snapshot.state.room, name: 'old\u200B room' },
      },
    })
    const after = harness({ store })
    const first = await after.connect({ name: 'Other' })
    const view = after.welcome(first).view
    expect(view.seats.map((seat) => seat.name)).toEqual(['Zed.x', 'Other'])
    expect(view.room.name).toBe('old room')
    // The stored seat is taken back by the name people read.
    after.runtime.closed(first)
    const back = await after.connect({ name: 'Zed.x' })
    expect(after.welcome(back).seat).toBe(stored.index)
    expect(after.state().seats[0]!.name).toBe('zed.x\u202E')
  })

  test('a device that kept a name from before the rules reclaims its seat by the name it cleaned', async () => {
    const store = memoryStore()
    const before = harness({ store })
    await before.connect({ name: 'Zed' })
    await before.runtime.drain()
    const snapshot = store.snapshots.get(ROOM)!
    const stored = { ...snapshot.state.seats[0]!, name: 'jo_hn' }
    store.snapshots.set(ROOM, { ...snapshot, state: { ...snapshot.state, seats: [stored] } })
    const after = harness({ store })
    // The client sends cleanSeatName('jo_hn'): the underscore is outside the set.
    const back = await after.connect({ name: 'John' })
    expect(after.welcome(back).seat).toBe(stored.index)
    expect(after.state().seats).toHaveLength(1)
  })
})
