/**
 * The client's connection machine on a fake clock and sockets driven by hand (docs/plan.yaml, v9-room-client,
 * acceptance 2): when it says reconnecting, what each close code ends in, and how a vote waits and returns.
 */
import { describe, expect, test } from 'bun:test'
import { createRoomClient, EFFECT_TTL_MS, type ClientPorts, type RoomLookup } from '../src/index.ts'
import { WAITS } from '../src/backoff.ts'
import { fakeClock, fakeSockets, portsOf, signalsOf, SLUG, table, welcomeFrame } from './support.ts'
import { memoryStorage, type MemoryStorage } from '@fpp/test-kit/storage'
import type { Command, RoundId } from '@fpp/room-core/types'

type Start = {
  readonly storage?: MemoryStorage
  readonly code?: string
  readonly lookup?: ClientPorts['lookup']
  readonly room?: ReturnType<typeof table>
  readonly lock?: ClientPorts['lock']
}

function start(options: Start = {}) {
  const clock = fakeClock()
  const sockets = fakeSockets()
  const storage = options.storage ?? memoryStorage()
  const signal = signalsOf()
  const room = options.room ?? table()
  const client = createRoomClient({
    slug: SLUG,
    profile: { name: 'Ada', avatar: 'ada' },
    origin: 'http://fpp.test',
    ports: portsOf(sockets, clock, storage, {
      signals: signal.signals,
      ...(options.lookup === undefined ? {} : { lookup: options.lookup }),
      ...(options.lock === undefined ? {} : { lock: options.lock }),
    }),
    ...(options.code === undefined ? {} : { code: options.code }),
  })
  const statuses: string[] = []
  client.state.subscribe(() => {
    const status = client.state.getSnapshot().status
    if (statuses.at(-1) !== status) statuses.push(status)
  })
  const status = () => client.state.getSnapshot().status
  /** The socket opens and the server welcomes the seat. */
  const join = (seq = 1, token = 'token-1') => {
    sockets.last.open()
    sockets.last.serve(welcomeFrame(room.view(0), seq, token))
  }
  return { clock, sockets, storage, signal, room, client, statuses, status, join }
}

const flush = () => Promise.resolve().then(() => Promise.resolve())

/** A device whose seat a reseat removed while it was away. */
const seatedBefore = () =>
  memoryStorage({
    [`fpp:v9:seat:${SLUG}`]: JSON.stringify({ v: 1, token: 'token-0' }),
    'fpp:v9:recent': JSON.stringify({
      v: 1,
      rooms: [
        {
          slug: SLUG,
          name: 'Team Alpha',
          createdAt: null,
          code: 'old-word',
          pinned: false,
          visitedAt: 1_700_000_000_000,
        },
      ],
    }),
  })

describe('connecting', () => {
  test("hello carries the protocol version, the profile, the device id and the link's code", () => {
    const t = start({ code: 'k7m2qx' })
    expect(t.sockets.last.url).toBe(`ws://fpp.test/api/ws/${SLUG}`)
    t.sockets.last.open()
    const hello = t.sockets.last.hello!
    expect(hello).toMatchObject({
      frame: 'hello',
      v: 1,
      name: 'Ada',
      avatar: 'ada',
      code: 'k7m2qx',
    })
    expect(typeof hello['device']).toBe('string')
    expect(hello).not.toHaveProperty('seatToken')
    expect(t.status()).toBe('connecting')
  })

  test('a welcome makes it live and its token, room and view are kept', () => {
    const t = start()
    t.join(5)
    const state = t.client.state.getSnapshot()
    expect(state.status).toBe('live')
    expect(state.seq).toBe(5)
    expect(state.view?.self).toBe(t.room.view(0).self)
    expect(JSON.parse(t.storage.items.get(`fpp:v9:seat:${SLUG}`)!)).toEqual({
      v: 1,
      token: 'token-1',
    })
    const recent = JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
      rooms: { slug: string; name: string }[]
    }
    expect(recent.rooms[0]).toMatchObject({ slug: SLUG, name: 'Team Alpha', pinned: false })
  })

  test('a stored token resumes the seat on the next visit', () => {
    const storage = memoryStorage({
      [`fpp:v9:seat:${SLUG}`]: JSON.stringify({ v: 1, token: 'old-token' }),
    })
    const t = start({ storage })
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ seatToken: 'old-token' })
    expect(t.sockets.last.hello).not.toHaveProperty('lastSeq')
  })

  test('an address that is neither a number nor a name ends in no-room without a socket', () => {
    const sockets = fakeSockets()
    const client = createRoomClient({
      slug: 'No Way!',
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://fpp.test',
      ports: portsOf(sockets, fakeClock(), memoryStorage()),
    })
    expect(client.state.getSnapshot().status).toBe('no-room')
    expect(sockets.sockets).toHaveLength(0)
  })
})

describe('losing the connection', () => {
  test('a gap of 2 s never reports reconnecting', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1006)
    t.clock.advance(2000)
    expect(t.status()).toBe('live')
    t.join(1)
    expect(t.statuses).toEqual(['live'])
  })

  test('a gap of 4 s does, from the third second on', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1006)
    t.clock.advance(2999)
    expect(t.status()).toBe('live')
    t.clock.advance(1)
    expect(t.status()).toBe('reconnecting')
    t.clock.advance(1000)
    t.join(1)
    expect(t.statuses).toEqual(['live', 'reconnecting', 'live'])
  })

  test('the view stays while the connection is lost', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1006)
    t.clock.advance(4000)
    expect(t.client.state.getSnapshot().view).not.toBeNull()
  })

  test('the wait grows by full jitter up to 30 s and a stable minute starts it over', () => {
    const clock = fakeClock()
    const sockets = fakeSockets()
    const client = createRoomClient({
      slug: SLUG,
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://fpp.test',
      ports: portsOf(sockets, clock, memoryStorage(), { random: () => 0.9999 }),
    })
    const table1 = table()
    const waits: number[] = []
    for (let loss = 0; loss < 8; loss += 1) {
      const before = sockets.sockets.length
      sockets.last.end(1006)
      let waited = 0
      while (sockets.sockets.length === before) {
        clock.advance(100)
        waited += 100
      }
      waits.push(waited)
    }
    // 500 * 2^n, rounded up to the 100 ms of the test's step, capped at 30 s.
    expect(waits.slice(0, 6)).toEqual([500, 1000, 2000, 4000, 8000, 16000])
    expect(waits[6]).toBe(30_000)
    expect(waits[7]).toBe(30_000)
    // A connection that stays 60 s counts the next loss as a first one.
    sockets.last.open()
    sockets.last.serve(welcomeFrame(table1.view(0), 1))
    // A frame every 8 s answers each of the client's pings.
    for (let beat = 0; beat < 8; beat += 1) {
      clock.advance(8000)
      sockets.last.serve({ frame: 'ping' })
    }
    const before = sockets.sockets.length
    sockets.last.end(1006)
    clock.advance(500)
    expect(sockets.sockets.length).toBe(before + 1)
    expect(client.state.getSnapshot().status).toBe('live')
  })

  test('a gap in seq replaces the connection', () => {
    const t = start()
    t.join(1)
    const sockets = t.sockets.sockets.length
    t.sockets.last.serve({
      frame: 'evt',
      seq: 3,
      type: 'seat.renamed',
      payload: { seat: 0, name: 'x' },
    })
    t.clock.advance(500)
    expect(t.sockets.sockets.length).toBe(sockets + 1)
  })

  test('a welcomed connection pings every 15 s, and any frame within 8 s keeps it', () => {
    const t = start()
    t.join()
    const socket = t.sockets.last
    const pings = () => socket.sent.filter((frame) => frame['frame'] === 'ping').length
    t.clock.advance(14_999)
    expect(pings()).toBe(0)
    t.clock.advance(1)
    expect(pings()).toBe(1)
    t.clock.advance(7999)
    socket.serve({ frame: 'pong' })
    t.clock.advance(7001)
    expect(pings()).toBe(2)
    // Not a pong: the server's own ping is a sign of life too, and is answered.
    socket.serve({ frame: 'ping' })
    expect(socket.sent.at(-1)).toEqual({ frame: 'pong' })
    t.clock.advance(14_999)
    expect(t.sockets.sockets).toHaveLength(1)
    expect(t.status()).toBe('live')
  })

  test('no frame within 8 s of a ping replaces the socket; reconnecting is said 3 s later', () => {
    const t = start()
    t.join()
    const dead = t.sockets.last
    t.clock.advance(15_000 + 7999)
    expect(dead.closedWith).toBeNull()
    t.clock.advance(1)
    expect(dead.closedWith).toBe(1000)
    t.clock.advance(500)
    expect(t.sockets.sockets).toHaveLength(2)
    t.clock.advance(2499)
    expect(t.status()).toBe('live')
    t.clock.advance(1)
    expect(t.status()).toBe('reconnecting')
  })

  test('kickedSeats names the seats the room removed since the last welcome', () => {
    const t = start()
    t.join()
    const kicked = () => t.client.state.getSnapshot().kickedSeats
    expect(kicked()).toEqual([])
    const target = t.room.indexes[1]!
    const [event] = t.room.run(0, { type: 'seat.kick', payload: { seat: target } })
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...event })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(kicked()).toEqual([target])
    expect(t.client.state.getSnapshot().view?.seats.map((seat) => seat.index)).not.toContain(target)
    t.sockets.last.end(1006)
    t.clock.advance(2000)
    t.join(3)
    expect(kicked()).toEqual([])
  })

  test('welcomedAt is the clock of the latest welcome', () => {
    const t = start()
    expect(t.client.state.getSnapshot().welcomedAt).toBeNull()
    t.join()
    const first = t.clock.now()
    expect(t.client.state.getSnapshot().welcomedAt).toBe(first)
    t.sockets.last.end(1006)
    t.clock.advance(2000)
    expect(t.client.state.getSnapshot().welcomedAt).toBe(first)
    t.join()
    expect(t.client.state.getSnapshot().welcomedAt).toBe(first + 2000)
  })

  test("the clock offset is the server's time minus the middle of the hello's round trip", () => {
    const t = start()
    const offset = () => t.client.state.getSnapshot().clockOffset
    /** The server is 40 s behind the device and answers in the middle of a round trip of 200 ms. */
    const welcomeAfterRoundTrip = (behind: number | null) => {
      t.sockets.last.open()
      t.clock.advance(100)
      const serverNow = behind === null ? undefined : t.clock.now() - behind
      t.clock.advance(100)
      t.sockets.last.serve({
        ...welcomeFrame(t.room.view(0), 1),
        ...(serverNow === undefined ? {} : { serverNow }),
      })
    }
    const again = () => {
      const lost = t.sockets.last
      lost.end(1006)
      // To the next socket and no further: one left unopened is given up too.
      while (t.sockets.last === lost) t.clock.advance(100)
    }
    expect(offset()).toBe(0)
    welcomeAfterRoundTrip(40_000)
    expect(offset()).toBe(-40_000)
    again()
    welcomeAfterRoundTrip(-7_000)
    expect(offset()).toBe(7_000)
    again()
    // An older server during a deploy sends no time.
    welcomeAfterRoundTrip(null)
    expect(offset()).toBe(0)
  })

  test("forgetting the seat forgets the server's clock", () => {
    const t = start()
    t.sockets.last.open()
    t.sockets.last.serve({
      ...welcomeFrame(t.room.view(0), 1),
      serverNow: t.clock.now() - 40_000,
    })
    t.sockets.last.end(4003)
    expect(t.status()).toBe('kicked')
    expect(t.client.state.getSnapshot().clockOffset).toBe(0)
  })

  test('a socket that never welcomes is given up after 10 s', () => {
    const t = start()
    t.sockets.last.open()
    t.clock.advance(10_000)
    t.clock.advance(500)
    expect(t.sockets.sockets).toHaveLength(2)
  })

  test('a room whose socket never answers says that it is slow after 10 s, until it answers', () => {
    const t = start()
    const slow = () => t.client.state.getSnapshot().slow
    // Every socket opens and nothing comes back, as behind a proxy that swallows the upgrade.
    for (let second = 0; second < 9; second += 1) t.clock.advance(1000)
    expect(slow()).toBe(false)
    t.clock.advance(1000)
    expect(slow()).toBe(true)
    expect(t.status()).toBe('connecting')
    t.clock.advance(60_000)
    expect(slow()).toBe(true)
    expect(t.sockets.sockets.length).toBeGreaterThan(2)
    t.signal.goOnline()
    t.join()
    expect(t.client.state.getSnapshot()).toMatchObject({ status: 'live', slow: false })
  })

  test('a proxy that closes every socket counts as slow too, and a room that ends is not', () => {
    const t = start()
    for (let quarter = 0; quarter < 40; quarter += 1) {
      t.sockets.last.end(1006)
      t.clock.advance(250)
    }
    expect(t.client.state.getSnapshot()).toMatchObject({ status: 'connecting', slow: true })
    const ended = start()
    ended.sockets.last.end(4004)
    ended.clock.advance(20_000)
    expect(ended.client.state.getSnapshot()).toMatchObject({ status: 'no-room', slow: false })
  })

  test('the offline signal is a loss at once, without the 3 s, and online ends it', () => {
    const t = start()
    t.join()
    const dead = t.sockets.last
    t.signal.goOffline()
    expect(t.status()).toBe('reconnecting')
    expect(dead.closedWith).toBe(1000)
    t.signal.goOnline()
    t.join(1)
    expect(t.statuses).toEqual(['live', 'reconnecting', 'live'])
  })

  test('the offline signal ends the 3 s of a loss under way, and it keeps trying: the signal can be wrong', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1006)
    t.clock.advance(100)
    const sockets = t.sockets.sockets.length
    t.signal.goOffline()
    expect(t.status()).toBe('reconnecting')
    t.clock.advance(1000)
    expect(t.sockets.sockets.length).toBeGreaterThan(sockets)
  })

  test('the offline signal changes nothing before the first welcome or after the end', () => {
    const t = start()
    t.signal.goOffline()
    expect(t.status()).toBe('connecting')
    t.clock.advance(500)
    t.join()
    t.sockets.last.end(4003)
    t.signal.goOffline()
    t.clock.advance(60_000)
    expect(t.status()).toBe('kicked')
  })

  test('online reconnects at once, and a page that shows after a silence does too', () => {
    const t = start()
    t.join()
    t.signal.goOnline()
    expect(t.sockets.sockets).toHaveLength(2)
    t.join(1)
    t.signal.show()
    expect(t.sockets.sockets).toHaveLength(2)
    t.clock.advance(31_000)
    t.signal.show()
    expect(t.sockets.sockets).toHaveLength(3)
  })

  test('a visible page reconnects at once when it was waiting out a backoff', () => {
    const clock = fakeClock()
    const sockets = fakeSockets()
    const signal = signalsOf()
    createRoomClient({
      slug: SLUG,
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://fpp.test',
      ports: portsOf(sockets, clock, memoryStorage(), {
        signals: signal.signals,
        random: () => 0.9999,
      }),
    })
    for (let loss = 0; loss < 3; loss += 1) {
      sockets.last.end(1006)
      clock.advance(30_000)
    }
    sockets.last.end(1006)
    const before = sockets.sockets.length
    signal.show()
    expect(sockets.sockets.length).toBe(before + 1)
  })
})

describe('close codes', () => {
  test('4001 ends in reload-required and nothing reconnects', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4001)
    t.clock.advance(120_000)
    expect(t.status()).toBe('reload-required')
    expect(t.sockets.sockets).toHaveLength(1)
    expect(t.client.state.getSnapshot().closeCode).toBe(4001)
  })

  test('4003 ends in kicked with no reconnect and the token gone', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4003)
    t.clock.advance(120_000)
    expect(t.status()).toBe('kicked')
    expect(t.sockets.sockets).toHaveLength(1)
    expect(t.storage.items.has(`fpp:v9:seat:${SLUG}`)).toBe(false)
  })

  test('kicked and gone can ask for a new seat', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4003)
    t.client.rejoin()
    expect(t.sockets.sockets).toHaveLength(2)
    expect(t.sockets.last.hello).toBeUndefined()
    t.sockets.last.open()
    expect(t.sockets.last.hello).not.toHaveProperty('seatToken')
    t.sockets.last.serve(welcomeFrame(t.room.view(1), 2, 'token-2'))
    expect(t.status()).toBe('live')
  })

  test('4004 after a seat keeps the table while it joins as a new seat at once', () => {
    const t = start()
    t.join()
    const before = t.client.state.getSnapshot().view
    t.sockets.last.end(4004)
    expect(t.sockets.sockets).toHaveLength(2)
    expect(t.status()).toBe('live')
    expect(t.client.state.getSnapshot().view).toBe(before)
    t.sockets.last.open()
    expect(t.sockets.last.hello).not.toHaveProperty('seatToken')
    expect(t.sockets.last.hello).not.toHaveProperty('lastSeq')
    t.sockets.last.serve(welcomeFrame(t.room.view(1), 2, 'token-2'))
    expect(t.statuses).toEqual(['live'])
    expect(t.client.state.getSnapshot().view?.self).toBe(t.room.view(1).self)
    expect(JSON.parse(t.storage.items.get(`fpp:v9:seat:${SLUG}`)!)).toEqual({
      v: 1,
      token: 'token-2',
    })
  })

  test('a 4004 whose new seat takes over 3 s says reconnecting, the table still there', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4004)
    t.clock.advance(3000)
    expect(t.status()).toBe('reconnecting')
    expect(t.client.state.getSnapshot().view).not.toBeNull()
  })

  test('a locked room that refuses the new seat after a 4004 shows no old table', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4004)
    t.sockets.last.open()
    t.sockets.last.end(4005)
    expect(t.status()).toBe('locked')
    expect(t.client.state.getSnapshot().view).toBeNull()
  })

  test('4004 for a first hello means the room is not there', () => {
    const t = start()
    t.sockets.last.open()
    t.sockets.last.end(4004)
    expect(t.status()).toBe('no-room')
    expect(t.sockets.sockets).toHaveLength(1)
  })

  test('4002 shows draining and reconnects within 2 s', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4002)
    expect(t.status()).toBe('draining')
    t.clock.advance(2000)
    expect(t.sockets.sockets).toHaveLength(2)
    t.join(1)
    expect(t.statuses).toEqual(['live', 'draining', 'live'])
  })

  test('4008 backs off and reconnects', () => {
    const t = start()
    t.join()
    t.sockets.last.end(4008)
    t.clock.advance(500)
    expect(t.sockets.sockets).toHaveLength(2)
  })

  test('1000 without a leave is a lost connection: the token stays and it reconnects', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1000)
    t.clock.advance(500)
    expect(t.sockets.sockets).toHaveLength(2)
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ seatToken: 'token-1' })
    t.sockets.last.serve(welcomeFrame(t.room.view(0), 1))
    expect(t.statuses).toEqual(['live'])
  })

  test("1000 after the client's own seat.leave ends in gone", async () => {
    const t = start()
    t.join()
    const sent = t.client.send({ type: 'seat.leave', payload: {} })
    t.sockets.last.end(1000)
    expect(await sent).toEqual({ ok: false, reason: 'lost' })
    expect(t.status()).toBe('gone')
    expect(t.storage.items.has(`fpp:v9:seat:${SLUG}`)).toBe(false)
  })

  test("1000 after the seat's own seat.left, a leave from another tab, ends in gone", () => {
    const t = start()
    t.join(1)
    const seat = t.room.view(0).self
    t.sockets.last.serve({ frame: 'evt', seq: 2, type: 'seat.left', payload: { seat } })
    t.clock.advance(WAITS.notifyQuietMs)
    t.sockets.last.end(1000)
    expect(t.status()).toBe('gone')
    expect(t.storage.items.has(`fpp:v9:seat:${SLUG}`)).toBe(false)
  })

  test('a leave the room refused, or that a new welcome outlived, does not make a later 1000 one', () => {
    const t = start()
    t.join()
    void t.client.send({ type: 'seat.leave', payload: {} })
    const id = t.sockets.last.sent.at(-1)!['id']
    t.sockets.last.serve({ frame: 'nack', id, reason: 'rate_limited' })
    t.sockets.last.end(1000)
    expect(t.status()).toBe('live')
    t.clock.advance(500)
    t.join()
    void t.client.send({ type: 'seat.leave', payload: {} })
    t.sockets.last.end(1006)
    t.clock.advance(1000)
    t.join()
    t.sockets.last.end(1000)
    expect(t.status()).toBe('live')
  })

  test('4005 ends in locked until a code comes, then in live, and the code is kept', () => {
    const locked = table(['Ada'], { code: 'K7M2QX' })
    const t = start({ room: locked })
    t.sockets.last.open()
    t.sockets.last.end(4005)
    t.clock.advance(120_000)
    expect(t.status()).toBe('locked')
    expect(t.client.state.getSnapshot().codeRefused).toBe(false)
    expect(t.sockets.sockets).toHaveLength(1)
    t.client.submitCode('k7m2qx')
    expect(t.status()).toBe('connecting')
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'k7m2qx' })
    t.sockets.last.serve(welcomeFrame(locked.view(0), 1))
    expect(t.status()).toBe('live')
    const recent = JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
      rooms: { code: string }[]
    }
    expect(recent.rooms[0]!.code).toBe('K7M2QX')
  })

  test('a wrong code reports it was refused, and a stale stored code is dropped', () => {
    const storage = memoryStorage({
      'fpp:v9:recent': JSON.stringify({
        v: 1,
        rooms: [
          {
            slug: SLUG,
            name: 'Team Alpha',
            createdAt: null,
            code: 'old',
            pinned: false,
            visitedAt: 1_700_000_000_000,
          },
        ],
      }),
    })
    const t = start({ storage })
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'old' })
    t.sockets.last.end(4005)
    expect(t.status()).toBe('locked')
    expect(t.client.state.getSnapshot().codeRefused).toBe(true)
    const recent = JSON.parse(storage.items.get('fpp:v9:recent')!) as {
      rooms: { code: string | null }[]
    }
    expect(recent.rooms[0]!.code).toBeNull()
  })

  test('4005 during a pause says until when, refuses nothing and keeps the stored code', () => {
    const storage = memoryStorage({
      'fpp:v9:recent': JSON.stringify({
        v: 1,
        rooms: [
          {
            slug: SLUG,
            name: 'Team Alpha',
            createdAt: null,
            code: 'right',
            pinned: false,
            visitedAt: 1_700_000_000_000,
          },
        ],
      }),
    })
    const t = start({ storage })
    t.sockets.last.open()
    t.sockets.last.end(4005, 'paused:42')
    expect(t.client.state.getSnapshot()).toMatchObject({
      status: 'locked',
      codeRefused: false,
      pausedUntil: t.clock.now() + 42_000,
    })
    const recent = JSON.parse(storage.items.get('fpp:v9:recent')!) as {
      rooms: { code: string | null }[]
    }
    expect(recent.rooms[0]!.code).toBe('right')
    t.client.submitCode('right')
    expect(t.client.state.getSnapshot().pausedUntil).toBeNull()
  })

  test('4005 for a seat forgets its token and the old password, and says nothing was refused', () => {
    const locked = table(['Ada'], { code: 'K7M2QX' })
    const t = start({ room: locked, code: 'K7M2QX' })
    t.join()
    t.sockets.last.end(4005)
    t.clock.advance(120_000)
    expect(t.status()).toBe('locked')
    expect(t.client.state.getSnapshot().codeRefused).toBe(false)
    expect(t.sockets.sockets).toHaveLength(1)
    expect(t.storage.items.has(`fpp:v9:seat:${SLUG}`)).toBe(false)
    expect(t.storage.items.get('fpp:v9:recent')).not.toContain('K7M2QX')
    t.client.submitCode('new-word')
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'new-word' })
    expect(t.sockets.last.hello).not.toHaveProperty('seatToken')
  })

  test('a removed seat that opens a link with the new password enters with it', () => {
    const t = start({ storage: seatedBefore(), code: 'new-word' })
    t.sockets.last.open()
    expect(t.sockets.last.hello).not.toHaveProperty('code')
    t.sockets.last.end(4005)
    expect(t.status()).toBe('connecting')
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'new-word' })
    expect(t.sockets.last.hello).not.toHaveProperty('seatToken')
  })

  test('a removed seat that opens its old link again sends nothing of it', () => {
    const t = start({ storage: seatedBefore(), code: 'old-word' })
    t.sockets.last.open()
    t.sockets.last.end(4005)
    t.clock.advance(120_000)
    expect(t.status()).toBe('locked')
    expect(t.sockets.sockets).toHaveLength(1)
  })

  test('a removed seat under an address with no remembered password sends nothing of its link', () => {
    const storage = memoryStorage({
      [`fpp:v9:seat:${SLUG}`]: JSON.stringify({ v: 1, token: 'token-0' }),
    })
    const t = start({ storage, code: 'old-word' })
    t.sockets.last.open()
    t.sockets.last.end(4005)
    t.clock.advance(120_000)
    expect(t.status()).toBe('locked')
    expect(t.sockets.sockets).toHaveLength(1)
  })

  test('a hello that resumes a seat carries no password', () => {
    const t = start({ code: 'K7M2QX' })
    t.join()
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.sockets.last.open()
    expect(t.sockets.last.hello).toHaveProperty('seatToken')
    expect(t.sockets.last.hello).not.toHaveProperty('code')
  })

  test('a visit without the fragment sends the code the room is remembered with', () => {
    const storage = memoryStorage({
      'fpp:v9:recent': JSON.stringify({
        v: 1,
        rooms: [
          {
            slug: SLUG,
            name: 'Team Alpha',
            createdAt: null,
            code: 'K7M2QX',
            pinned: false,
            visitedAt: 1_700_000_000_000,
          },
        ],
      }),
    })
    const t = start({ storage })
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'K7M2QX' })
  })
})

const storedRoom = (storage: MemoryStorage) =>
  (
    JSON.parse(storage.items.get('fpp:v9:recent')!) as {
      rooms: { code: string | null; createdAt: number | null }[]
    }
  ).rooms[0]!

const deviceWith = (code: string) =>
  memoryStorage({
    'fpp:v9:recent': JSON.stringify({
      v: 1,
      rooms: [
        {
          slug: SLUG,
          name: 'Team Alpha',
          createdAt: null,
          code,
          pinned: false,
          visitedAt: 1_700_000_000_000,
        },
      ],
    }),
  })

describe('the password a tab holds', () => {
  const locked = (seq: number, code: string) => ({
    frame: 'evt',
    seq,
    type: 'room.accessChanged',
    payload: { access: 'locked', code },
  })

  /** The snapshot expired: the token is unknown, and the client sits down again. */
  const expire = (t: ReturnType<typeof start>) => {
    t.sockets.last.end(4004)
    t.sockets.last.open()
    return t.sockets.last.hello!
  }

  test('a room locked while the tab is in it: the next hello carries the password', () => {
    const t = start()
    t.join(1)
    t.sockets.last.serve(locked(2, 'K7M2QX'))
    expect(expire(t)).toMatchObject({ code: 'K7M2QX' })
  })

  test('a changed password: the next hello carries it and the stored one survives', () => {
    const t = start({ storage: deviceWith('OLDONE'), room: table(['Ada'], { code: 'OLDONE' }) })
    t.join(1)
    t.sockets.last.serve(locked(2, 'NEWONE'))
    expect(expire(t)).toMatchObject({ code: 'NEWONE' })
    expect(storedRoom(t.storage).code).toBe('NEWONE')
  })

  test('a room opened again takes the password from the tab', () => {
    const t = start({ code: 'K7M2QX' })
    t.join(1)
    t.sockets.last.serve({
      frame: 'evt',
      seq: 2,
      type: 'room.accessChanged',
      payload: { access: 'open', code: null },
    })
    expect(expire(t)).not.toHaveProperty('code')
  })

  test('a stale password in the link gives way to the remembered one, once', () => {
    const t = start({ storage: deviceWith('RIGHT1'), code: 'STALE1' })
    t.sockets.last.open()
    t.sockets.last.end(4005)
    expect(t.sockets.sockets).toHaveLength(2)
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'RIGHT1' })
    expect(storedRoom(t.storage).code).toBe('RIGHT1')
    t.sockets.last.end(4005)
    t.clock.advance(120_000)
    expect(t.status()).toBe('locked')
    expect(t.sockets.sockets).toHaveLength(2)
    expect(storedRoom(t.storage).code).toBeNull()
  })

  test('a tab that missed a change sends the newer password and leaves it stored', () => {
    const t = start({ storage: deviceWith('OLDONE'), room: table(['Ada'], { code: 'OLDONE' }) })
    t.join(1)
    // Another tab of this device saw the change.
    t.storage.items.set('fpp:v9:recent', deviceWith('NEWONE').items.get('fpp:v9:recent')!)
    expect(expire(t)).toMatchObject({ code: 'OLDONE' })
    t.sockets.last.end(4005)
    t.sockets.last.open()
    expect(t.sockets.last.hello).toMatchObject({ code: 'NEWONE' })
    expect(storedRoom(t.storage).code).toBe('NEWONE')
  })
})

describe('a remade room', () => {
  test('rejoin from no-room forgets the dead room’s date', async () => {
    const t = start({ storage: remembered(1000), lookup: async () => found(1000) })
    await flush()
    t.join()
    t.sockets.last.end(4004)
    t.sockets.last.open()
    t.sockets.last.end(4004)
    expect(t.status()).toBe('no-room')
    t.client.rejoin()
    t.join(1, 'token-2')
    expect(storedRoom(t.storage).createdAt).toBeNull()
  })

  test('a new seat after a kick keeps the date', async () => {
    const t = start({ lookup: async () => found(1000) })
    await flush()
    t.join()
    t.sockets.last.end(4003)
    t.client.rejoin()
    t.join(1, 'token-2')
    expect(storedRoom(t.storage).createdAt).toBe(1000)
  })
})

const found = (createdAt: number): RoomLookup => ({
  kind: 'room',
  createdAt,
  name: 'Team Alpha',
  access: 'open',
})
const remembered = (createdAt: number) =>
  memoryStorage({
    'fpp:v9:recent': JSON.stringify({
      v: 1,
      rooms: [
        {
          slug: SLUG,
          name: 'Team Alpha',
          createdAt,
          code: 'old',
          pinned: true,
          visitedAt: 1_700_000_000_000,
        },
      ],
    }),
  })

describe('the way in', () => {
  test('a room created at another time ends in changed-hands before any socket', async () => {
    const t = start({ storage: remembered(1000), lookup: async () => found(2000) })
    expect(t.status()).toBe('connecting')
    await flush()
    expect(t.status()).toBe('changed-hands')
    expect(t.client.state.getSnapshot().changedHands).toEqual({ remembered: 1000, found: 2000 })
    expect(t.sockets.sockets).toHaveLength(0)
    t.clock.advance(60_000)
    t.signal.goOnline()
    expect(t.sockets.sockets).toHaveLength(0)
  })

  test('accepting the new room replaces the entry, drops its code and joins', async () => {
    const t = start({ storage: remembered(1000), lookup: async () => found(2000) })
    await flush()
    t.client.acceptNewRoom()
    expect(t.sockets.sockets).toHaveLength(1)
    t.sockets.last.open()
    expect(t.sockets.last.hello).not.toHaveProperty('code')
    t.sockets.last.serve(welcomeFrame(t.room.view(0), 1))
    const recent = JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
      rooms: { createdAt: number; pinned: boolean }[]
    }
    expect(recent.rooms).toHaveLength(1)
    expect(recent.rooms[0]).toMatchObject({ createdAt: 2000, pinned: false })
  })

  test('the same creation time joins, and the time is kept', async () => {
    const t = start({ lookup: async () => found(2000) })
    await flush()
    expect(t.sockets.sockets).toHaveLength(1)
    t.join()
    const recent = JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
      rooms: { createdAt: number }[]
    }
    expect(recent.rooms[0]!.createdAt).toBe(2000)
  })

  test('a free address ends in no-room with no socket; a room made there is joined on rejoin', async () => {
    const t = start({ lookup: async () => ({ kind: 'free' }) })
    await flush()
    expect(t.status()).toBe('no-room')
    expect(t.sockets.sockets).toHaveLength(0)
    t.client.rejoin()
    expect(t.sockets.sockets).toHaveLength(1)
    t.join()
    expect(t.status()).toBe('live')
  })

  test('a lookup that fails does not keep anyone out', async () => {
    const t = start({ lookup: () => Promise.reject(new Error('offline')) })
    await flush()
    expect(t.sockets.sockets).toHaveLength(1)
  })

  test('nor does one that never answers, and an answer after the wait changes nothing', async () => {
    const answer = Promise.withResolvers<RoomLookup>()
    const t = start({ storage: remembered(1000), lookup: () => answer.promise })
    t.clock.advance(WAITS.lookupMs - 1)
    expect(t.sockets.sockets).toHaveLength(0)
    t.clock.advance(1)
    expect(t.sockets.sockets).toHaveLength(1)
    t.join()
    answer.resolve(found(2000))
    await flush()
    expect(t.status()).toBe('live')
    expect(t.sockets.sockets).toHaveLength(1)
  })
})

const vote = (round: string, card = '5') => ({
  type: 'poker.vote' as const,
  payload: { round, card },
})

const TRACEPARENT = /^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/

/** A start whose `random` walks through [0, 1) so that two draws never agree. */
function startAdvancing() {
  const clock = fakeClock()
  const sockets = fakeSockets()
  const room = table()
  let n = 0
  const client = createRoomClient({
    slug: SLUG,
    profile: { name: 'Ada', avatar: 'ada' },
    origin: 'http://fpp.test',
    ports: portsOf(sockets, clock, memoryStorage(), {
      random: () => {
        n += 1
        return (n * 0.6180339887) % 1
      },
    }),
  })
  const join = (seq = 1) => {
    sockets.last.open()
    sockets.last.serve(welcomeFrame(room.view(0), seq, 'token-1'))
  }
  return { clock, sockets, room, client, join }
}

describe('traceparent', () => {
  test('every cmd frame carries a W3C traceparent and no two commands share a trace id', () => {
    const t = startAdvancing()
    t.join()
    const round = t.room.round().id
    void t.client.send(vote(round, '3'))
    void t.client.send({ type: 'poker.reveal', payload: { round } })
    const [first, second] = t.sockets.last.commands()
    expect(first!['traceparent']).toMatch(TRACEPARENT)
    expect(second!['traceparent']).toMatch(TRACEPARENT)
    const traceId = (frame: Record<string, unknown>) => String(frame['traceparent']).split('-')[1]
    expect(traceId(first!)).not.toBe(traceId(second!))
  })

  test('a vote sent while offline keeps its traceparent from the pending entry to the frame', () => {
    const t = startAdvancing()
    t.join()
    t.sockets.last.end(1006)
    void t.client.send(vote(t.room.round().id, '8'))
    const pending = t.client.state.getSnapshot().pending
    expect(pending[0]!.traceparent).toMatch(TRACEPARENT)
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()[0]!['traceparent']).toBe(pending[0]!.traceparent)
  })

  test('a vote sent again after a loss keeps its traceparent', () => {
    const t = startAdvancing()
    t.join()
    void t.client.send(vote(t.room.round().id))
    const traceparent = t.sockets.last.commands()[0]!['traceparent']
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()[0]!['traceparent']).toBe(traceparent)
  })

  test('a constant random of 0 still gives ids that are not all zeros', () => {
    const clock = fakeClock()
    const sockets = fakeSockets()
    const room = table()
    const client = createRoomClient({
      slug: SLUG,
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://fpp.test',
      ports: portsOf(sockets, clock, memoryStorage(), { random: () => 0 }),
    })
    sockets.last.open()
    sockets.last.serve(welcomeFrame(room.view(0), 1, 'token-1'))
    void client.send(vote(room.round().id))
    expect(sockets.last.commands()[0]!['traceparent']).toBe(
      `00-${'0'.repeat(31)}1-${'0'.repeat(15)}1-01`,
    )
  })
})

describe('commands', () => {
  test("a vote is pending until acknowledged, then it is the seat's own card", async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const result = t.client.send(vote(round))
    const sent = t.sockets.last.commands()
    expect(sent).toHaveLength(1)
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '5',
      pending: true,
      unsent: false,
    })
    expect(t.client.state.getSnapshot().pending).toHaveLength(1)
    t.sockets.last.serve({ frame: 'ack', id: sent[0]!['id'] })
    expect(await result).toEqual({ ok: true })
    const acked = t.client.state.getSnapshot()
    expect(acked.ownVote).toEqual({
      round,
      card: '5',
      pending: false,
      unsent: false,
    })
    // The event of the vote has not come yet: the view keeps the server's order and holds no vote.
    expect(acked.view!.activity.rounds[0]!.votes).toEqual([])
    const event = t.room.run(0, vote(round))[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...event })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().view!.activity.rounds[0]!.votes).toEqual([
      { seat: t.room.indexes[0]!, card: expect.objectContaining({ label: '5' }) },
    ])
  })

  test('a vote shows as the own card from the moment it is sent, pending, and stays when its event comes first', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const result = t.client.send(vote(round, '8'))
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: true,
      unsent: false,
    })
    const event = t.room.run(0, vote(round, '8'))[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...event })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().view!.activity.rounds[0]!.votes[0]!.card).toMatchObject({
      label: '8',
    })
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    const state = t.client.state.getSnapshot()
    expect(state.ownVote).toEqual({
      round,
      card: '8',
      pending: false,
      unsent: false,
    })
    expect(state.view!.activity.rounds[0]!.votes[0]!.card).toMatchObject({ label: '8' })
  })

  test('subscribers hear the events of one tick once, with all of them applied', () => {
    const t = start({ room: table(['Ada', 'Bo']) })
    t.join()
    const seqs: number[] = []
    t.client.state.subscribe(() => seqs.push(t.client.state.getSnapshot().seq))
    const events = [
      ...t.room.run(1, vote(t.room.round().id, '3')),
      ...t.room.run(0, vote(t.room.round().id, '5')),
    ]
    for (const [n, event] of events.entries())
      t.sockets.last.serve({ frame: 'evt', seq: n + 2, ...event })
    expect(seqs).toEqual([])
    expect(t.client.state.getSnapshot().seq).toBe(1)
    t.clock.advance(WAITS.notifyQuietMs)
    expect(seqs).toEqual([events.length + 1])
  })

  test('the vote of this seat shows as its own card in the view within 50 ms of its event', () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    void t.client.send(vote(round))
    // The card in the hand is there at once; the card at the table follows the event.
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ card: '5' })
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...t.room.run(0, vote(round))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    t.clock.advance(45)
    expect(t.client.state.getSnapshot().view!.activity.rounds[0]!.votes[0]!.card).toMatchObject({
      label: '5',
    })
  })

  test('a nack comes back as the result with its reason', async () => {
    const t = start()
    t.join()
    const result = t.client.send({ type: 'poker.reveal', payload: { round: t.room.round().id } })
    t.sockets.last.serve({
      frame: 'nack',
      id: t.sockets.last.commands()[0]!['id'],
      reason: 'no_votes',
    })
    expect(await result).toEqual({ ok: false, reason: 'no_votes' })
    expect(t.client.state.getSnapshot().pending).toHaveLength(0)
  })

  test('an unacknowledged vote goes again with the same id after the resume', () => {
    const t = start()
    t.join()
    void t.client.send(vote(t.room.round().id))
    const id = t.sockets.last.commands()[0]!['id']
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()).toEqual([expect.objectContaining({ id, type: 'poker.vote' })])
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ pending: true })
  })

  test('a vote chosen while the connection is lost waits for it', () => {
    const t = start()
    t.join()
    t.sockets.last.end(1006)
    void t.client.send(vote(t.room.round().id, '8'))
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ card: '8', pending: true })
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()).toHaveLength(1)
  })

  test('a vote without an answer for 2 s is unsent, and no longer once it is acknowledged', () => {
    const t = start()
    t.join()
    const own = () => t.client.state.getSnapshot().ownVote
    void t.client.send(vote(t.room.round().id))
    t.clock.advance(1999)
    expect(own()).toMatchObject({ pending: true, unsent: false })
    t.clock.advance(1)
    expect(own()).toMatchObject({ card: '5', pending: true, unsent: true })
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    expect(own()).toMatchObject({ pending: false, unsent: false })
  })

  test('another card in the meantime does not start the 2 s over', () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    void t.client.send(vote(round, '3'))
    t.clock.advance(1500)
    void t.client.send(vote(round, '8'))
    t.clock.advance(500)
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ card: '8', unsent: true })
  })

  test('a vote is unsent at once while the line is not live, and a card the room holds never is', () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const own = () => t.client.state.getSnapshot().ownVote
    void t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    t.signal.goOffline()
    expect(own()).toMatchObject({ card: '3', unsent: false })
    void t.client.send(vote(round, '8'))
    expect(own()).toMatchObject({ card: '8', unsent: true })
    t.signal.goOnline()
    t.join(1)
    // The line is back and the vote is on its way: it has 2 s for its answer, as any other.
    expect(t.sockets.last.commands()).toHaveLength(1)
    expect(own()).toMatchObject({ card: '8', pending: true, unsent: false })
    t.clock.advance(2000)
    expect(own()).toMatchObject({ unsent: true })
  })

  const clearVote = (round: RoundId): Command => ({ type: 'poker.clearVote', payload: { round } })

  /** A vote or clear of this tab, acknowledged and applied by the room. */
  async function held(t: ReturnType<typeof start>, card: string) {
    const command = vote(t.room.round().id, card)
    const result = t.client.send(command)
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands().at(-1)!['id'] })
    await result
    t.room.run(0, command)
  }

  /** The line comes back and the room welcomes the seat with what it holds; returns what was sent after that. */
  function back(t: ReturnType<typeof start>) {
    t.clock.advance(500)
    t.sockets.last.open()
    t.sockets.last.serve(welcomeFrame(t.room.view(0), 2))
    return t.sockets.last.commands()
  }

  test('a card picked and taken back while offline is never sent, and neither promise is refused', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    t.sockets.last.end(1006)
    const picked = t.client.send(vote(round, '8'))
    const taken = t.client.send(clearVote(round))
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
    expect(back(t)).toEqual([])
    // No room saw them: ok, so nothing is refused, and unsent, so nobody counts them.
    expect(await picked).toEqual({ ok: true, unsent: true })
    expect(await taken).toEqual({ ok: true, unsent: true })
    expect(t.client.state.getSnapshot().pending).toEqual([])
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
  })

  test('of two cards picked while offline only the last is sent', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    t.sockets.last.end(1006)
    const first = t.client.send(vote(round, '5'))
    void t.client.send(vote(round, '8'))
    expect(await first).toEqual({ ok: true, unsent: true })
    expect(back(t)).toEqual([
      expect.objectContaining({ type: 'poker.vote', payload: { round, card: '8' } }),
    ])
  })

  test('a choice that ends at the card the room holds sends nothing', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    await held(t, '3')
    t.sockets.last.end(1006)
    void t.client.send(vote(round, '8'))
    const last = t.client.send(vote(round, '3'))
    expect(back(t)).toEqual([])
    expect(await last).toEqual({ ok: true, unsent: true })
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ card: '3', pending: false })
  })

  test('a card the room holds is still taken back after picking another while offline', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    await held(t, '3')
    t.sockets.last.end(1006)
    void t.client.send(vote(round, '8'))
    void t.client.send(clearVote(round))
    expect(back(t)).toEqual([expect.objectContaining({ type: 'poker.clearVote' })])
  })

  test('a clear the room has nothing for is dropped, and the lost card is not asserted again', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    // The room's welcome lacks the acknowledged card: a snapshot older than the acknowledgement.
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    t.sockets.last.end(1006)
    void t.client.send(clearVote(round))
    expect(back(t)).toEqual([])
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
  })

  test('a vote a socket carried is sent again with its id, and the clear after it', () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    void t.client.send(vote(round, '8'))
    const id = t.sockets.last.commands()[0]!['id']
    t.sockets.last.end(1006)
    void t.client.send(clearVote(round))
    expect(back(t)).toEqual([
      expect.objectContaining({ id, type: 'poker.vote' }),
      expect.objectContaining({ type: 'poker.clearVote' }),
    ])
  })

  test('a replaced card does not start the 2 s of an unsent one over', () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    t.sockets.last.end(1006)
    void t.client.send(vote(round, '3'))
    t.clock.advance(1500)
    void t.client.send(vote(round, '8'))
    expect(t.client.state.getSnapshot().pending).toEqual([
      expect.objectContaining({ sentAt: t.clock.now() - 1500 }),
    ])
  })

  test('another command is refused while offline and when its connection ended before the answer', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const waiting = t.client.send({ type: 'poker.reveal', payload: { round } })
    t.sockets.last.end(1006)
    expect(await t.client.send({ type: 'poker.reveal', payload: { round } })).toEqual({
      ok: false,
      reason: 'offline',
    })
    t.clock.advance(500)
    t.join(1)
    expect(await waiting).toEqual({ ok: false, reason: 'lost' })
    expect(t.sockets.last.commands()).toHaveLength(0)
  })

  test('before the first welcome nothing is sent', async () => {
    const t = start()
    expect(await t.client.send(vote(t.room.round().id))).toEqual({ ok: false, reason: 'offline' })
  })

  test('the own vote is asserted again when the welcome view of the same round lacks it', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    // The server came back from a snapshot older than the acknowledgement: its welcome holds no vote.
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    const again = t.sockets.last.commands()
    expect(again).toHaveLength(1)
    expect(again[0]).toMatchObject({ type: 'poker.vote', payload: { round, card: '3' } })
  })

  test('the own vote is not asserted when the welcome holds it', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    t.room.run(0, vote(round, '3'))
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.sockets.last.open()
    t.sockets.last.serve(welcomeFrame(t.room.view(0), 2))
    expect(t.sockets.last.commands()).toHaveLength(0)
  })

  test('a cleared vote is not asserted again', async () => {
    const t = start()
    t.join()
    const round = t.room.round().id
    const first = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await first
    const second = t.client.send({ type: 'poker.clearVote', payload: { round } })
    // A clear on its way already takes the card from the seat.
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[1]!['id'] })
    await second
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()).toHaveLength(0)
  })

  test('a vote another tab cleared while this one was away is not asserted again', async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    t.room.run(0, vote(round, '3'))
    t.sockets.last.end(1006)
    // The other tab takes the card back.
    t.room.run(0, { type: 'poker.clearVote', payload: { round } })
    t.clock.advance(500)
    t.sockets.last.open()
    t.sockets.last.serve({ ...welcomeFrame(t.room.view(0), 3), cleared: true })
    expect(t.sockets.last.commands()).toHaveLength(0)
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
    // A later welcome without the word, say from a snapshot older than the clear, brings it back no more.
    t.sockets.last.end(1006)
    t.clock.advance(30_000)
    t.join(1)
    expect(t.sockets.last.commands()).toHaveLength(0)
  })

  test('a new seat owns nothing of the old one: what it waited for is lost', async () => {
    const t = start()
    t.join()
    const waiting = t.client.send(vote(t.room.round().id))
    t.sockets.last.end(4004)
    expect(await waiting).toEqual({ ok: false, reason: 'lost' })
  })
})

describe('the own vote after events', () => {
  test('a vote the room dropped is not shown or asserted again', async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    const voted = t.room.run(0, vote(round, '3'))[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...voted })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().ownVote).toMatchObject({ card: '3' })
    // The seat becomes a spectator, which drops its vote, and a player again.
    const spectator = t.room.run(0, {
      type: 'seat.setRole',
      payload: { seat: t.room.indexes[0]!, role: 'spectator' },
    })[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 3, ...spectator })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
    const player = t.room.run(0, {
      type: 'seat.setRole',
      payload: { seat: t.room.indexes[0]!, role: 'player' },
    })[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 4, ...player })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.sockets.last.open()
    t.sockets.last.serve(welcomeFrame(t.room.view(0), 4))
    expect(t.sockets.last.commands()).toHaveLength(0)
  })

  test('a new vote whose event comes before its ack shows its own card, not the old one', async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const first = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await first
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...t.room.run(0, vote(round, '3'))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    const second = t.client.send(vote(round, '8'))
    t.sockets.last.serve({ frame: 'evt', seq: 3, ...t.room.run(0, vote(round, '8'))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(t.client.state.getSnapshot().view!.activity.rounds[0]!.votes[0]!.card).toMatchObject({
      label: '8',
    })
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[1]!['id'] })
    await second
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: false,
      unsent: false,
    })
  })
})

describe('two tabs, one seat', () => {
  const own = (round: string, card: string) => ({ frame: 'own', round, card })
  const cardOf = (t: ReturnType<typeof start>) => {
    const state = t.client.state.getSnapshot()
    return state.view!.activity.rounds[0]!.votes[0]?.card?.label ?? null
  }

  test('a vote of another tab shows as the own card, after its event or before it', () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...t.room.run(0, vote(round, '5'))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    expect(cardOf(t)).toBeNull()
    t.sockets.last.serve(own(round, '5'))
    expect(cardOf(t)).toBe('5')
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '5',
      pending: false,
      unsent: false,
    })
    // The other tab changes it.
    t.sockets.last.serve({ frame: 'evt', seq: 3, ...t.room.run(0, vote(round, '8'))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    t.sockets.last.serve(own(round, '8'))
    expect(cardOf(t)).toBe('8')

    const early = start()
    early.join(1)
    const id = early.room.round().id
    early.sockets.last.serve(own(id, '3'))
    expect(cardOf(early)).toBeNull()
    early.sockets.last.serve({ frame: 'evt', seq: 2, ...early.room.run(0, vote(id, '3'))[0]! })
    early.clock.advance(WAITS.notifyQuietMs)
    expect(cardOf(early)).toBe('3')
  })

  test('a vote of this tab that waits for its answer wins over an own frame', async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const result = t.client.send(vote(round, '8'))
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...t.room.run(0, vote(round, '5'))[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    t.sockets.last.serve(own(round, '5'))
    expect(cardOf(t)).toBe('8')
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: true,
      unsent: false,
    })
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: false,
      unsent: false,
    })
  })

  test("a welcome's card replaces what this tab last knew", async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    await result
    // While this tab was away another one voted 8.
    t.room.run(0, vote(round, '8'))
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(2)
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: false,
      unsent: false,
    })
  })

  test('a card only learnt is dropped when the welcome of its round lacks it', () => {
    const t = start()
    t.join(1)
    t.sockets.last.serve(own(t.room.round().id, '5'))
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
  })

  test('a resent vote the room had applied shows what the room holds now', async () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    const result = t.client.send(vote(round, '3'))
    // Applied, the answer lost; another tab votes 8 before this one is back.
    t.room.run(0, vote(round, '3'))
    t.sockets.last.end(1006)
    t.room.run(0, vote(round, '8'))
    t.clock.advance(500)
    t.join(3)
    t.sockets.last.serve({ frame: 'ack', id: t.sockets.last.commands()[0]!['id'] })
    t.sockets.last.serve(own(round, '8'))
    await result
    expect(t.client.state.getSnapshot().ownVote).toEqual({
      round,
      card: '8',
      pending: false,
      unsent: false,
    })
    expect(cardOf(t)).toBe('8')
    // Or none at all: the other tab cleared it.
    t.sockets.last.serve({ frame: 'own', round, card: null })
    expect(t.client.state.getSnapshot().ownVote).toBeNull()
  })

  test('a card another tab voted is never asserted by this one', () => {
    const t = start()
    t.join(1)
    const round = t.room.round().id
    t.sockets.last.serve(own(round, '5'))
    t.sockets.last.end(1006)
    t.clock.advance(500)
    t.join(1)
    expect(t.sockets.last.commands()).toHaveLength(0)
  })
})

describe('a first visit in two tabs', () => {
  /** `navigator.locks` in memory: one holder per name, the rest wait in order, an abort leaves the queue. */
  function fakeLocks() {
    const tails = new Map<string, Promise<unknown>>()
    const names: string[] = []
    const lock: NonNullable<ClientPorts['lock']> = (name, { signal }, task) => {
      names.push(name)
      const before = tails.get(name) ?? Promise.resolve()
      const run = new Promise<unknown>((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('AbortError')))
        void before.then(() => (signal.aborted ? undefined : resolve(task())))
      })
      tails.set(name, Promise.allSettled([before, run]))
      return run
    }
    return { lock, names }
  }
  const settle = async () => {
    for (let turn = 0; turn < 20; turn += 1) await Promise.resolve()
  }

  test('the second waits, then resumes the seat the first was given: one seat', async () => {
    const { lock, names } = fakeLocks()
    const storage = memoryStorage()
    const a = start({ storage, lock })
    const b = start({ storage, lock, room: a.room })
    await settle()
    expect(a.sockets.sockets).toHaveLength(1)
    expect(b.sockets.sockets).toHaveLength(0)
    expect(names).toEqual([`fpp:v9:seat:${SLUG}`, `fpp:v9:seat:${SLUG}`])
    a.join(1, 'token-a')
    await settle()
    b.sockets.last.open()
    expect(b.sockets.last.hello).toMatchObject({ seatToken: 'token-a' })
  })

  test('a token refused in two tabs is forgotten once: both end in the new seat', async () => {
    const { lock } = fakeLocks()
    const key = `fpp:v9:seat:${SLUG}`
    const storage = memoryStorage({ [key]: JSON.stringify({ v: 1, token: 'token-0' }) })
    const a = start({ storage, lock })
    const b = start({ storage, lock, room: a.room })
    a.sockets.last.open()
    b.sockets.last.open()
    a.sockets.last.end(4004)
    await settle()
    a.join(1, 'token-1')
    await settle()
    b.sockets.last.end(4004)
    await settle()
    b.sockets.last.open()
    expect(b.sockets.last.hello).toMatchObject({ seatToken: 'token-1' })
    // The new token refused in its turn is cleared as any other.
    b.sockets.last.end(4004)
    await settle()
    b.sockets.last.open()
    expect(b.sockets.last.hello).not.toHaveProperty('seatToken')
    expect(storage.items.has(key)).toBe(false)
  })

  test('a first hello that is closed gives the lock to the next', async () => {
    const { lock } = fakeLocks()
    const storage = memoryStorage()
    const a = start({ storage, lock })
    const b = start({ storage, lock })
    await settle()
    a.sockets.last.open()
    a.sockets.last.end(1006)
    await settle()
    b.sockets.last.open()
    expect(b.sockets.last.hello).not.toHaveProperty('seatToken')
  })

  test('after 10 s of waiting the client goes ahead unguarded', async () => {
    const { lock } = fakeLocks()
    const storage = memoryStorage()
    // Somebody else holds the lock and never gives it back.
    void lock(
      `fpp:v9:seat:${SLUG}`,
      { signal: new AbortController().signal },
      () => new Promise(() => {}),
    )
    const t = start({ storage, lock })
    await settle()
    t.clock.advance(9_999)
    await settle()
    expect(t.sockets.sockets).toHaveLength(0)
    t.clock.advance(1)
    await settle()
    expect(t.sockets.sockets).toHaveLength(1)
  })

  test('a page that is disposed or shown while it waits opens no second socket', async () => {
    const { lock } = fakeLocks()
    const storage = memoryStorage()
    const a = start({ storage, lock })
    const b = start({ storage, lock })
    const c = start({ storage, lock })
    await settle()
    b.signal.show()
    c.client.dispose()
    a.join(1, 'token-a')
    await settle()
    expect(b.sockets.sockets).toHaveLength(1)
    expect(c.sockets.sockets).toHaveLength(0)
  })

  test('a stored token needs no lock, and without a lock port nothing waits', async () => {
    const { lock, names } = fakeLocks()
    const storage = memoryStorage({
      [`fpp:v9:seat:${SLUG}`]: JSON.stringify({ v: 1, token: 'token-0' }),
    })
    const t = start({ storage, lock })
    expect(t.sockets.sockets).toHaveLength(1)
    expect(names).toEqual([])
    expect(start().sockets.sockets).toHaveLength(1)
  })
})

describe('events', () => {
  test('an event moves the view on, a repeat is ignored', () => {
    const t = start()
    t.join(1)
    const events = t.room.run(1, { type: 'seat.rename', payload: { name: 'Bob' } })
    const event = events[0]!
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...event })
    t.clock.advance(WAITS.notifyQuietMs)
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...event })
    t.clock.advance(WAITS.notifyQuietMs)
    const state = t.client.state.getSnapshot()
    expect(state.seq).toBe(2)
    expect(state.view!.seats.find((seat) => seat.index === t.room.indexes[1])!.name).toBe('Bob')
  })

  test('a room that is renamed or locked is remembered under its new state', () => {
    const t = start()
    t.join(1)
    const events = t.room.run(1, { type: 'room.setTitle', payload: { name: 'Sprint 12' } })
    t.sockets.last.serve({ frame: 'evt', seq: 2, ...events[0]! })
    t.clock.advance(WAITS.notifyQuietMs)
    const recent = JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
      rooms: { name: string }[]
    }
    expect(recent.rooms[0]!.name).toBe('Sprint 12')
  })

  test('a room that changes its address twice stays one entry, under the new one, with its pin', () => {
    const t = start()
    t.join(1)
    const rename = (seq: number, slug: string) =>
      t.sockets.last.serve({
        frame: 'evt',
        seq,
        type: 'room.slugChanged',
        payload: { slug },
      } as never)
    const rooms = () =>
      (
        JSON.parse(t.storage.items.get('fpp:v9:recent')!) as {
          rooms: { slug: string; pinned: boolean }[]
        }
      ).rooms
    rename(2, 'team-alpha')
    const first = rooms()
    t.storage.items.set(
      'fpp:v9:recent',
      JSON.stringify({ v: 1, rooms: first.map((room) => ({ ...room, pinned: true })) }),
    )
    rename(3, 'team-beta')
    expect(rooms()).toHaveLength(1)
    expect(rooms()[0]).toMatchObject({ slug: 'team-beta', pinned: true })

    // Renamed while the page was away: only the welcome after the reconnect says so.
    t.sockets.last.end(1006)
    t.clock.advance(30_000)
    t.sockets.last.open()
    const view = t.room.view(0)
    t.sockets.last.serve(
      welcomeFrame({ ...view, room: { ...view.room, slug: 'team-gamma' as never } }, 4),
    )
    expect(rooms()).toHaveLength(1)
    expect(rooms()[0]).toMatchObject({ slug: 'team-gamma', pinned: true })
  })
})

describe('effects', () => {
  test('a reaction cut by the effect cap clears its expiry: its moment sets no state', () => {
    const t = start()
    t.join(1)
    const react = () =>
      t.sockets.last.serve({
        frame: 'fx',
        seat: 2,
        type: 'seat.react',
        payload: { emoji: '👍', to: null },
      })
    react()
    const cut = t.client.state.getSnapshot().effects[0]!
    t.clock.advance(1_000)
    for (let n = 0; n < 50; n += 1) react()
    expect(t.client.state.getSnapshot().effects).toHaveLength(50)
    expect(t.client.state.getSnapshot().effects.map((effect) => effect.id)).not.toContain(cut.id)
    t.clock.advance(EFFECT_TTL_MS - 1_001)
    let notified = 0
    t.client.state.subscribe(() => {
      notified += 1
    })
    t.clock.advance(1)
    expect(notified).toBe(0)
    expect(t.client.state.getSnapshot().effects).toHaveLength(50)
  })
})

describe('away', () => {
  const presences = (t: ReturnType<typeof start>) =>
    t.sockets.sockets.flatMap((socket) =>
      socket
        .commands()
        .filter((command) => command['type'] === 'seat.setPresence')
        .map((command) => (command['payload'] as { presence: string }).presence),
    )
  /** Time on a live socket: every ping is answered, so the silence never drops it. */
  const sit = (t: ReturnType<typeof start>, ms: number) => {
    for (let left = ms; left > 0; left -= 1_000) {
      t.clock.advance(Math.min(left, 1_000))
      t.sockets.last.serve({ frame: 'pong' })
    }
  }

  test('a page hidden 30 s says away once, and active when it returns', () => {
    const t = start()
    t.join()
    t.signal.hide()
    sit(t, 29_000)
    expect(presences(t)).toEqual([])
    sit(t, 1_000)
    expect(presences(t)).toEqual(['away'])
    sit(t, 60_000)
    expect(presences(t)).toEqual(['away'])
    t.signal.show()
    expect(presences(t)).toEqual(['away', 'active'])
  })

  test('a page back before 30 s says nothing', () => {
    const t = start()
    t.join()
    t.signal.hide()
    sit(t, 29_000)
    t.signal.show()
    sit(t, 60_000)
    expect(presences(t)).toEqual([])
  })

  test('a page still hidden says away again after the welcome of a new socket', () => {
    const t = start()
    t.join()
    t.signal.hide()
    sit(t, 10_000)
    /** The socket is lost and the next one, not yet welcomed, is open. */
    const lose = () => {
      const opened = t.sockets.sockets.length
      t.sockets.last.end(1006)
      while (t.sockets.sockets.length === opened) t.clock.advance(100)
    }
    lose()
    // The wait ends while no welcome has come.
    sit(t, 20_000 - 100)
    t.clock.advance(100)
    expect(presences(t)).toEqual([])
    lose()
    t.join()
    expect(presences(t)).toEqual(['away'])
    lose()
    t.join()
    expect(presences(t)).toEqual(['away', 'away'])
  })
})

describe('the end', () => {
  test('dispose closes the socket and stops everything', () => {
    const t = start()
    t.join()
    const socket = t.sockets.last
    t.client.dispose()
    expect(socket.closedWith).toBe(1000)
    t.clock.advance(300_000)
    t.signal.goOnline()
    expect(t.sockets.sockets).toHaveLength(1)
  })
})
