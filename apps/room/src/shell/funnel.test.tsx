import { afterAll, beforeAll, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { unfoldSettings } from '../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { createWorld, openSeat, joinGuest } = await import('../../test/harness.tsx')
const { UMAMI } = await import('@fpp/telemetry/umami')
const { saved, anywhere, railTo } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('what the room tells Umami (docs/v9/ARCHITECTURE.md, Measurement; rule telemetry.md)', () => {
  // A round is played in two apps with marker strings as display names, slug, access code, topic title and every vote
  // value; every `umami.track` call is held against the registry: a known event, exactly its properties, each a boolean
  // or a value of its closed list, and no marker anywhere in it.
  const SLUG = 'marker-room-slug'
  const CODE = 'marker code'
  const NAMES = ['MarkerAnn', 'MarkerBen']
  const TOPIC = 'MarkerTopic'
  const VOTES = ['3', '8']
  const MARKERS = [
    SLUG,
    CODE,
    encodeURIComponent(CODE),
    TOPIC,
    ...NAMES,
    ...VOTES.map((vote) => `"${vote}"`),
  ]

  type Call = readonly [event: string, data: Record<string, unknown>]
  const calls: Call[] = []
  const host = globalThis as { umami?: unknown }

  beforeEach(() => {
    calls.length = 0
    host.umami = {
      track: (event: string, data: Record<string, unknown>) => {
        calls.push([event, data])
      },
    }
  })

  /** Every call is an event of the registry with exactly its properties, each a boolean or a value of its list. */
  function expectRegistered(): void {
    for (const [event, data] of calls) {
      expect(Object.keys(UMAMI)).toContain(event)
      const properties = UMAMI[event as keyof typeof UMAMI] as Record<string, unknown>
      expect(Object.keys(data).toSorted()).toEqual(Object.keys(properties).toSorted())
      for (const [name, value] of Object.entries(data)) {
        const allowed = properties[name]
        if (allowed === 'boolean') expect(typeof value).toBe('boolean')
        else expect(allowed as readonly unknown[]).toContain(value)
      }
    }
  }

  const createdRoom = async () => ({ status: 201, json: async () => ({ slug: SLUG }) })

  const cardOf = (seat: Awaited<ReturnType<typeof openSeat>>, label: string) =>
    seat.allById('card').find((element) => element.dataset['card'] === label)!
  const named = (event: string) => calls.filter(([name]) => name === event).map(([, data]) => data)

  test('a created, joined, voted and finished room sends the funnel and no marker', async () => {
    const world = createWorld({ slug: SLUG, code: CODE })
    const options = { hash: encodeURIComponent(CODE) }
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '198.51.100.1',
      profile: NAMES[0]!,
      fetch: createdRoom,
      ...options,
    })
    const ben = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.2',
      profile: NAMES[1]!,
      ...options,
    })
    await railTo(ann, 'topics')
    await ann.type(ann.byId('topic-paste'), TOPIC)
    await ann.submit(ann.byId('topic-add'))

    await ann.click(cardOf(ann, VOTES[0]!))
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, VOTES[1]!))
    await ann.click(ann.byId('centre-reveal'))

    const finished = { activity: 'poker', nth: 'first', votes: '2-4', consensus: false }
    expect(calls).toEqual([
      ['room_created', { activity: 'poker' }],
      ['room_joined', { activity: 'poker', seats: '1' }],
      ['room_joined', { activity: 'poker', seats: '2-4' }],
      ['table_filled', { activity: 'poker' }],
      ['vote_cast', { activity: 'poker' }],
      ['vote_cast', { activity: 'poker' }],
      ['round_finished', finished],
      ['round_finished', finished],
    ])
    expectRegistered()
    const sent = JSON.stringify(calls)
    for (const marker of MARKERS) expect(sent).not.toContain(marker)
    await ann.unmount()
    await ben.unmount()
  })

  test('every voter finishes each round, an automatic reveal included, and a reload sends no old one', async () => {
    const world = createWorld({ slug: SLUG, autoReveal: true })
    const open = (ip: string, profile: string, storage?: Readonly<Record<string, string>>) =>
      openSeat(world, {
        path: `/room/${SLUG}`,
        ip,
        profile,
        ...(storage === undefined ? {} : { storage }),
      })
    const ann = await open('198.51.100.3', NAMES[0]!)
    const ben = await open('198.51.100.4', NAMES[1]!)
    const playRound = async () => {
      await ann.click(cardOf(ann, VOTES[0]!))
      // The last vote reveals: no seat presses anything.
      await ben.click(cardOf(ben, VOTES[1]!))
      await world.advance(5000)
    }
    await playRound()
    await ann.click(ann.byId('revote'))
    await playRound()

    expect(named('round_finished').map((data) => data['nth'])).toEqual([
      'first',
      'first',
      'second',
      'second',
    ])
    // The last voter's own vote is counted before the round it finished, so the funnel reads them in order.
    const names = calls.map(([event]) => event)
    expect(names.indexOf('round_finished')).toBeGreaterThan(names.lastIndexOf('vote_cast'))
    expect(named('table_filled')).toHaveLength(1)

    const stored = Object.fromEntries(JSON.parse(ann.stored()) as [string, string][])
    await ann.unmount()
    calls.length = 0
    const again = await open('198.51.100.3', NAMES[0]!, stored)
    expect(again.byId('status').dataset['status']).toBe('live')
    expect(calls.map(([event]) => event)).toEqual(['room_joined'])
    expectRegistered()
    await again.unmount()
    await ben.unmount()
  })

  test('a card picked and taken back while the line is down counts as no vote', async () => {
    const world = createWorld({ slug: SLUG })
    const ann = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.12',
      profile: NAMES[0]!,
    })
    await world.cut()
    await world.advance(5000)
    await ann.click(cardOf(ann, VOTES[0]!))
    // The held card again takes it back.
    await ann.click(cardOf(ann, VOTES[0]!))
    world.restore()
    await world.advance(60_000)
    expect(named('vote_cast')).toEqual([])
    await ann.unmount()
  })

  test('the seat that arrived alone says once that company came; a joiner never does', async () => {
    const world = createWorld({ slug: SLUG })
    const ann = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.9',
      profile: NAMES[0]!,
    })
    expect(named('table_filled')).toEqual([])
    const ben = joinGuest(world, { name: NAMES[1]!, ip: '198.51.100.10' })
    await world.advance(1000)
    const cem = joinGuest(world, { name: 'MarkerCem', ip: '198.51.100.11' })
    await world.advance(1000)
    expect(named('table_filled')).toEqual([{ activity: 'poker' }])
    expectRegistered()
    ben.drop()
    cem.drop()
    await ann.unmount()
  })

  test('a marker password is in no request address, no tracked event and nothing the browser logs', async () => {
    const MARKER = 'MarkerPass #1 ü'
    const forms = [MARKER, encodeURIComponent(MARKER), 'MarkerPass']
    const logged: unknown[] = []
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((level) =>
      spyOn(console, level).mockImplementation((...args: unknown[]) => void logged.push(args)),
    )
    const beacons = spyOn(navigator, 'sendBeacon').mockImplementation((url, data) => {
      logged.push(url, data)
      return true
    })
    try {
      const world = createWorld({ slug: SLUG, code: MARKER })
      const ann = await openSeat(world, {
        path: `/room/${SLUG}`,
        ip: '198.51.100.6',
        profile: NAMES[0]!,
        hash: encodeURIComponent(MARKER),
        fetch: saved,
      })
      const ben = await openSeat(world, {
        path: `/room/${SLUG}`,
        ip: '198.51.100.7',
        profile: NAMES[1]!,
        fetch: saved,
      })
      await ben.type(ben.byId('code-input'), `${MARKER}x`)
      await ben.submit(ben.byId('code-submit'))
      await ben.type(ben.byId('code-input'), MARKER)
      await ben.submit(ben.byId('code-submit'))
      expect(ben.byId('status').dataset['status']).toBe('live')
      await ann.click(ann.byId('invite'))
      expect(ann.copied).toEqual([`http://test.example/room/${SLUG}#${encodeURIComponent(MARKER)}`])
      await ann.click(ann.byId('open-settings'))
      await unfoldSettings(ann)
      await ann.type(anywhere('lock-code'), MARKER)
      await ann.submit(anywhere('lock-typed'))

      expect(calls.map(([event]) => event)).toContain('invite_copied')
      expectRegistered()
      expect(ann.requests.map((request) => request.method)).toEqual(['PUT'])
      for (const seat of [ann, ben]) {
        seat.env.telemetry.flush()
        const outside = JSON.stringify([
          seat.requests.map((request) => [request.url, request.headers]),
          seat.sockets,
          seat.sent,
          calls,
          logged,
        ])
        expect(seat.sockets.length).toBeGreaterThan(0)
        for (const form of forms) expect(outside).not.toContain(form)
      }
      await ann.unmount()
      await ben.unmount()
    } finally {
      for (const spy of spies) spy.mockRestore()
      beacons.mockRestore()
    }
  })

  test('without the Umami script nothing is sent and nothing breaks', async () => {
    delete host.umami
    const world = createWorld({ slug: SLUG })
    const ann = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.5',
      profile: NAMES[0]!,
    })
    await ann.click(ann.allById('card')[0]!)
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(calls).toEqual([])
    await ann.unmount()
  })
})
