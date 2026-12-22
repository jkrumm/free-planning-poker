/**
 * The client against the simulator's lossy transport (docs/plan.yaml, v9-room-client, acceptance 1 and 4): bots built
 * on the real client sit at the real runtime while the network drops, repeats, reorders and cuts; the client's view
 * is the server's projection whenever it is caught up, and once the network calms every client is.
 */
import { describe, expect, test } from 'bun:test'
import { PROFILES, SIM_ROOM } from '@fpp/room-core/sim'
import { project } from '@fpp/room-core/server'
import { parseAccessCode } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import { startBots } from '../src/bots.ts'
import { WAITS } from '../src/backoff.ts'
import {
  createRoomClient,
  EFFECT_TTL_MS,
  type ClientPorts,
  type RoomClient,
  type SocketLike,
} from '../src/index.ts'
import { ADDRESS, playBots, world } from './sim-harness.ts'
import { memoryStorage } from '@fpp/test-kit/storage'

// 100 in every push; the nightly workflow runs 2000 through CLIENT_SIM_SEEDS.
const SEEDS = Number(Bun.env['CLIENT_SIM_SEEDS'] || 100)
// A hang guard, not a budget: the nightly's seeds on a loaded runner take minutes.
const HANG_GUARD_MS = 600_000

describe('the client on the simulator', () => {
  test(
    `${SEEDS} seeds of connect, vote, drop and resume end with the view equal to the projection`,
    async () => {
      let compared = 0
      let reveals = 0
      let resumes = 0
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const { w, bots } = await playBots({ seed })
        const room = w.inspect()!
        const problems = [...w.check.violations, ...w.violations]
        for (const client of bots.clients) {
          const state = client.state.getSnapshot()
          if (state.status !== 'live') problems.push(`a client ends ${state.status}`)
          else if (state.seq !== room.seq || state.pending.length > 0)
            problems.push(
              `a client ends at seq ${state.seq} of ${room.seq} with ${state.pending.length} pending`,
            )
          else if (!Bun.deepEquals(state.view, project(room.state, state.view!.self), true))
            problems.push('a client ends with a view that is not the projection')
        }
        if (problems.length > 0) throw new Error(`seed ${seed}:\n  ${problems.join('\n  ')}`)
        compared += w.caughtUp()
        reveals += w.check.stats.reveals
        resumes += w.check.stats.resumes
        bots.stop()
      }
      // The comparison ran a great many times, over rounds that were revealed.
      expect(compared).toBeGreaterThan(SEEDS * 20)
      expect(reveals).toBeGreaterThan(SEEDS * 2)
      expect(resumes).toBeGreaterThan(SEEDS * 3)
      console.log(
        `${SEEDS} seeds: ${compared} caught-up views equal the projection, ${reveals} reveals`,
      )
    },
    HANG_GUARD_MS,
  )

  test('seed 1 is a pure function of its seed', async () => {
    const first = await playBots({ seed: 1 })
    const second = await playBots({ seed: 1 })
    expect(JSON.stringify(first.w.inspect()!.state)).toBe(JSON.stringify(second.w.inspect()!.state))
    first.bots.stop()
    second.bots.stop()
  })
})

// Every frame takes the same time, so the events of one command arrive 1 ms apart: one tick. Connections are cut often.
const ONE_TICK = {
  name: 'one-tick',
  drop: 0,
  duplicate: 0,
  reorder: 0,
  delay: [20, 20],
  spike: 0,
  spikeDelay: [0, 0],
  cut: 0.005,
} as const

describe('a command reaches the screen whole', () => {
  test(
    'no subscriber sees the topic closed and the next round not started, when both arrived in one tick',
    async () => {
      let commands = 0
      let cuts = 0
      const halves: string[] = []
      for (let seed = 1; seed <= 20; seed += 1) {
        const w = world(seed, ONE_TICK, (line) => {
          if (line.includes(' cut')) cuts += 1
        })
        /** What each client's socket received, by its number. */
        const arrived: { readonly at: number; readonly type: string; readonly seq: number }[][] = []
        const portsFor = (n: number): ClientPorts => {
          const ports = w.portsFor(n)
          const frames = (arrived[n] ??= [])
          const Socket = ports.WebSocket
          const tapped = function (url: string) {
            const socket = new Socket(url)
            let handle: typeof socket.onmessage = null
            Object.defineProperty(socket, 'onmessage', {
              get: () =>
                handle === null
                  ? null
                  : (message: { readonly data: unknown }) => {
                      const { type, seq } = JSON.parse(String(message.data))
                      frames.push({ at: w.clock.now(), type, seq })
                      handle?.(message)
                    },
              set: (run: typeof handle) => {
                handle = run
              },
            })
            return socket
          }
          return { ...ports, WebSocket: tapped as unknown as typeof Socket }
        }
        const bots = startBots({
          origin: 'http://sim.test',
          room: ADDRESS,
          seats: 4,
          behaviour: 'mixed',
          speed: 4,
          portsFor,
          random: w.rng.next,
          until: w.clock.now() + 30_000,
        })
        /** Every view a subscriber saw with the current topic closed: between the two events of a command. */
        const seen: { readonly n: number; readonly seq: number }[] = []
        const subscribed = new Set<unknown>()
        for (let slice = 0; slice < 300; slice += 1) {
          await w.advance(100)
          for (const [n, client] of bots.clients.entries()) {
            if (subscribed.has(client)) continue
            subscribed.add(client)
            client.state.subscribe(() => {
              const { view, seq } = client.state.getSnapshot()
              if (view === null) return
              const current = view.activity.rounds.find(({ id }) => id === view.activity.current)
              const topic = view.topics.find(({ id }) => id === current?.topic)
              if (topic?.state === 'done' || topic?.state === 'skipped') seen.push({ n, seq })
            })
          }
        }
        for (const [n, frames] of arrived.entries())
          for (const closed of frames.filter(({ type }) => type === 'topic.closed')) {
            const started = frames.find(
              (frame) =>
                frame.type === 'poker.roundStarted' &&
                frame.at - closed.at < WAITS.notifyQuietMs &&
                frame.seq > closed.seq,
            )
            if (started === undefined) continue
            commands += 1
            for (const view of seen)
              if (view.n === n && view.seq >= closed.seq && view.seq < started.seq)
                halves.push(`seed ${seed}, client ${n}, seq ${view.seq}`)
          }
        bots.stop()
      }
      expect(halves).toEqual([])
      expect(commands).toBeGreaterThan(20)
      expect(cuts).toBeGreaterThan(20)
    },
    HANG_GUARD_MS,
  )
})

describe('effects through the runtime', () => {
  test('a poke reaches every seat with its sender, is dropped after a while, and one per 2 s leaves', async () => {
    const w = world(12, PROFILES.calm)
    const ask = (n: number, name: string) =>
      createRoomClient({
        slug: ADDRESS,
        profile: { name, avatar: name },
        origin: 'http://sim.test',
        ports: w.portsFor(n),
      })
    const ada = ask(0, 'Ada')
    await w.advance(500)
    const bo = ask(1, 'Bo')
    w.watched.push(ada, bo)
    await w.advance(1000)
    const to = bo.state.getSnapshot().view!.self
    const from = ada.state.getSnapshot().view!.self

    expect(ada.sendFx({ type: 'seat.poke', payload: { to } })).toBe(true)
    expect(ada.sendFx({ type: 'seat.poke', payload: { to } })).toBe(false)
    await w.advance(500)
    for (const client of [ada, bo])
      expect(client.state.getSnapshot().effects).toEqual([
        expect.objectContaining({ type: 'seat.poke', payload: { to }, from }),
      ])
    await w.advance(EFFECT_TTL_MS)
    expect(bo.state.getSnapshot().effects).toEqual([])
    expect(ada.sendFx({ type: 'seat.react', payload: { emoji: '👍', to: null } })).toBe(true)
    await w.advance(500)
    expect(bo.state.getSnapshot().effects.map((effect) => effect.type)).toEqual(['seat.react'])
    expect(w.check.violations).toEqual([])
    ada.dispose()
    bo.dispose()
    expect(ada.sendFx({ type: 'seat.poke', payload: { to } })).toBe(false)
  })
})

describe('a round through the runtime', () => {
  test('two seats vote, reveal and settle, each seeing the other only after the reveal', async () => {
    const w = world(11, PROFILES.calm)
    const ask = (n: number, name: string) =>
      createRoomClient({
        slug: ADDRESS,
        profile: { name, avatar: name },
        origin: 'http://sim.test',
        ports: w.portsFor(n),
      })
    const ada = ask(0, 'Ada')
    const bo = ask(1, 'Bo')
    w.watched.push(ada, bo)
    await w.advance(1000)
    expect(ada.state.getSnapshot().status).toBe('live')
    expect(bo.state.getSnapshot().status).toBe('live')
    expect(ada.state.getSnapshot().view!.seats).toHaveLength(2)

    const round = ada.state.getSnapshot().view!.activity.current
    const voted = Promise.all([
      ada.send({ type: 'poker.vote', payload: { round, card: '5' } }),
      bo.send({ type: 'poker.vote', payload: { round, card: '8' } }),
    ])
    expect(ada.state.getSnapshot().ownVote).toEqual({
      round,
      card: '5',
      pending: true,
      unsent: false,
    })
    await w.advance(1000)
    expect(await voted).toEqual([{ ok: true }, { ok: true }])

    const hidden = ada.state.getSnapshot().view!.activity.rounds[0]!
    expect(hidden.state).toBe('voting')
    // oxlint-disable-next-line typescript/require-array-sort-compare -- labels sort as strings
    expect(hidden.votes.map((vote) => vote.card?.label ?? null).toSorted()).toEqual(['5', null])
    expect(ada.state.getSnapshot().ownVote).toEqual({
      round,
      card: '5',
      pending: false,
      unsent: false,
    })

    const revealed = ada.send({ type: 'poker.reveal', payload: { round } })
    await w.advance(1000)
    expect(await revealed).toEqual({ ok: true })
    for (const client of [ada, bo]) {
      const shown = client.state.getSnapshot().view!.activity.rounds[0]!
      expect(shown.state).toBe('revealed')
      // oxlint-disable-next-line typescript/require-array-sort-compare -- labels sort as strings
      expect(shown.votes.map((vote) => vote.card?.label).toSorted()).toEqual(['5', '8'])
    }

    const settled = bo.send({ type: 'poker.settle', payload: { round, card: '8' } })
    await w.advance(1000)
    expect(await settled).toEqual({ ok: true })
    const topic = ada.state.getSnapshot().view!.topics[0]!
    expect(topic.final).toMatchObject({ label: '8', decidedBy: 'settled' })
    expect(w.check.violations).toEqual([])
    expect(w.violations).toEqual([])
    ada.dispose()
    bo.dispose()
  })

  test('a seat that loses its connection comes back to the same seat with its vote', async () => {
    const w = world(12, PROFILES.calm)
    const ada = createRoomClient({
      slug: ADDRESS,
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://sim.test',
      ports: w.portsFor(0),
    })
    w.watched.push(ada)
    await w.advance(1000)
    const seat = ada.state.getSnapshot().view!.self
    const round = ada.state.getSnapshot().view!.activity.current
    void ada.send({ type: 'poker.vote', payload: { round, card: '3' } })
    await w.advance(1000)
    w.signals[0]!.goOnline()
    await w.advance(2000)
    const view = ada.state.getSnapshot().view!
    expect(view.self).toBe(seat)
    expect(view.seats).toHaveLength(1)
    expect(view.activity.rounds[0]!.votes[0]).toMatchObject({ seat, card: { label: '3' } })
    expect(w.violations).toEqual([])
    ada.dispose()
  })
})

/** A socket port whose line can be cut: from then on nothing crosses it, and only a loud cut tells the client. */
function cuttable(ports: ClientPorts) {
  const Socket = ports.WebSocket
  let down = false
  const open = new Set<SocketLike>()
  const tapped = function (url: string): SocketLike {
    if (down)
      return {
        onopen: null,
        onmessage: null,
        onclose: null,
        onerror: null,
        send: () => {},
        close: () => {},
      }
    const socket = new Socket(url)
    open.add(socket)
    const send = socket.send.bind(socket)
    let handle: SocketLike['onmessage'] = null
    socket.send = (data) => (down ? undefined : send(data))
    Object.defineProperty(socket, 'onmessage', {
      get: () =>
        handle === null ? null : (message: never) => (down ? undefined : handle?.(message)),
      set: (run: typeof handle) => {
        handle = run
      },
    })
    return socket
  }
  return {
    ports: { ...ports, WebSocket: tapped as unknown as typeof Socket },
    cut: (loud: boolean) => {
      down = true
      if (loud) for (const socket of open) socket.onclose?.({ code: 1006 })
      open.clear()
    },
    restore: () => {
      down = false
    },
  }
}

/** How many cards a client shows on the table in the open round, its own one included unless it says it is unsent. */
function countOf(client: RoomClient): number {
  const { view, ownVote } = client.state.getSnapshot()
  if (view === null) return 0
  const { votes, id } = currentRound(view)
  const held = votes.some((vote) => vote.seat === view.self)
  return votes.length + (ownVote?.round === id && !ownVote.unsent && !held ? 1 : 0)
}

describe('a vote on a cut line', () => {
  const SEEDS_CUT = 20
  test(`${SEEDS_CUT} seeds: the voter counts no more cards than the others see for over 2 s`, async () => {
    const STEP_MS = 50
    let votesHeldBack = 0
    for (let seed = 1; seed <= SEEDS_CUT; seed += 1) {
      const w = world(seed, PROFILES.calm)
      const line = cuttable(w.portsFor(0))
      const ask = (ports: ClientPorts, name: string) =>
        createRoomClient({
          slug: ADDRESS,
          profile: { name, avatar: name },
          origin: 'http://sim.test',
          ports,
        })
      const ada = ask(line.ports, 'Ada')
      const bo = ask(w.portsFor(1), 'Bo')
      const cy = ask(w.portsFor(2), 'Cy')
      await w.advance(1000)
      const round = bo.state.getSnapshot().view!.activity.current
      void bo.send({ type: 'poker.vote', payload: { round, card: '5' } })
      await w.advance(500)
      expect(countOf(ada)).toBe(1)

      line.cut(w.rng.int(0, 1) === 1)
      if (w.rng.int(0, 1) === 1) w.signals[0]!.goOffline()
      // The vote comes right after the cut or well into it, and some people try a second card.
      const voteAt = w.rng.pick([0, 1000, 2500, 4000])
      const again = w.rng.int(0, 1) === 1 ? voteAt + 1500 : null
      let ahead = 0
      for (let at = 0; at < 40_000; at += STEP_MS) {
        if (at === voteAt) void ada.send({ type: 'poker.vote', payload: { round, card: '8' } })
        if (at === again) void ada.send({ type: 'poker.vote', payload: { round, card: '3' } })
        await w.advance(STEP_MS)
        ahead = countOf(ada) > countOf(bo) ? ahead + STEP_MS : 0
        if (ahead > 2000) throw new Error(`seed ${seed}: ahead for ${ahead} ms at ${at} ms`)
      }
      if (ada.state.getSnapshot().ownVote?.unsent === true) votesHeldBack += 1

      line.restore()
      w.signals[0]!.goOnline()
      await w.advance(2000)
      expect([countOf(ada), countOf(bo), countOf(cy)]).toEqual([2, 2, 2])
      expect(ada.state.getSnapshot().ownVote).toMatchObject({ pending: false, unsent: false })
      expect(w.check.violations).toEqual([])
      for (const client of [ada, bo, cy]) client.dispose()
    }
    expect(votesHeldBack).toBe(SEEDS_CUT)
  })
})

const withCode = (name: string, ports: ClientPorts, code: string) =>
  createRoomClient({
    slug: ADDRESS,
    profile: { name, avatar: name },
    origin: 'http://sim.test',
    ports,
    code,
  })

describe('the pause after wrong passwords', () => {
  test('a pause other devices started holds for the right password too, which is not refused', async () => {
    const w = world(14, PROFILES.calm)
    const row = w.store.rows.get('1')!
    w.store.rows.set('1', { ...row, access: 'locked', code: parseAccessCode('blue-sky')! })
    // A wrong password from each of sixty addresses within a minute pauses the room for every address.
    for (let n = 1; n <= 60; n += 1) {
      const link = w.net.connect(
        { frame: () => {}, close: () => {} },
        { room: SIM_ROOM, ip: `198.51.100.${n}`, perfect: true },
      )
      const hello = { frame: 'hello', v: 1, build: 'sim', name: 'Ada', avatar: 'a', code: 'wrong' }
      w.net.send(link, hello)
    }
    await w.advance(500)

    const cleo = withCode('Cleo', w.portsFor(2), 'blue-sky')
    await w.advance(500)
    const state = cleo.state.getSnapshot()
    expect(state).toMatchObject({ status: 'locked', codeRefused: false, view: null })
    expect(state.pausedUntil).toBeGreaterThan(w.clock.now())
    cleo.dispose()
  })
})

describe('everyone enters again', () => {
  test('a removed seat never receives the new password and sends the old one no more', async () => {
    const w = world(13, PROFILES.calm)
    const row = w.store.rows.get('1')!
    w.store.rows.set('1', { ...row, access: 'locked', code: parseAccessCode('old-word')! })
    /** What Bo's page sends and receives, as text. */
    const traffic = { sent: [] as string[], received: [] as string[] }
    const storage = memoryStorage()
    const bosPorts = { ...w.portsFor(1), storage }
    const Socket = bosPorts.WebSocket
    /* oxlint-disable unicorn/prefer-add-event-listener -- the tap stands in the socket's own handlers */
    const tapped = function (url: string) {
      const socket = new Socket(url)
      let handle: typeof socket.onmessage = null
      return {
        send: (data: string) => {
          traffic.sent.push(data)
          socket.send(data)
        },
        close: (code?: number) => socket.close(code),
        set onopen(run: typeof socket.onopen) {
          socket.onopen = run
        },
        set onclose(run: typeof socket.onclose) {
          socket.onclose = run
        },
        set onerror(run: typeof socket.onerror) {
          socket.onerror = run
        },
        set onmessage(run: typeof socket.onmessage) {
          handle = run
          socket.onmessage = (message) => {
            traffic.received.push(String(message.data))
            handle?.(message)
          }
        },
      }
    } as unknown as typeof Socket
    /* oxlint-enable unicorn/prefer-add-event-listener */
    const ada = withCode('Ada', w.portsFor(0), 'old-word')
    await w.advance(500)
    const bo = withCode('Bo', { ...bosPorts, WebSocket: tapped }, 'old-word')
    await w.advance(1000)
    expect(bo.state.getSnapshot().status).toBe('live')
    const sentBefore = traffic.sent.length

    w.setAccess({
      access: 'locked',
      code: parseAccessCode('new-word')!,
      by: ada.state.getSnapshot().view!.self,
      reseat: true,
    })
    await w.advance(5000)

    expect(bo.state.getSnapshot()).toMatchObject({
      status: 'locked',
      codeRefused: false,
      view: null,
    })
    expect(traffic.received.join('')).toContain('old-word')
    expect(traffic.received.join('')).not.toContain('new-word')
    expect(traffic.sent.slice(sentBefore).join('')).not.toContain('old-word')
    expect(storage.items.get('fpp:v9:recent')).not.toContain('-word')

    bo.submitCode('new-word')
    await w.advance(1000)
    expect(bo.state.getSnapshot().status).toBe('live')
    expect(w.check.violations).toEqual([])
    ada.dispose()
    bo.dispose()
  })
})

describe('the bots entry', () => {
  test('twelve bots seated through it see a reveal', async () => {
    const w = world(21, PROFILES.calm)
    const bots = startBots({
      origin: 'http://sim.test',
      room: ADDRESS,
      seats: 12,
      behaviour: 'quick',
      speed: 4,
      portsFor: w.portsFor,
      random: w.rng.next,
    })
    const revealed = () =>
      bots.clients.filter((client) =>
        client.state
          .getSnapshot()
          .view?.activity.rounds.some((round) => round.state === 'revealed'),
      )
    for (let second = 0; second < 120 && revealed().length === 0; second += 1) {
      await w.advance(1000)
      for (const client of bots.clients) if (!w.watched.includes(client)) w.watched.push(client)
    }
    expect(bots.clients).toHaveLength(12)
    expect(revealed().length).toBeGreaterThan(0)
    expect(w.inspect()!.state.seats).toHaveLength(12)
    await w.advance(2000)
    expect(
      bots.clients.filter((client) => client.state.getSnapshot().status === 'live'),
    ).toHaveLength(12)
    expect(w.check.violations).toEqual([])
    expect(w.violations).toEqual([])
    bots.stop()
  })
})
