/** The way in before the seat (docs/v9/UX.md, Before the seat): the join screen's states, and `/room/new` as the same screen. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { httpLookup } from '@fpp/room-client'
import { parseSlug } from '@fpp/room-core/types'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { created, reply, tabVisibility } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

const path = `/room/${ADDRESS}`
const link = `http://test.example/room/${ADDRESS}`
const held = (over: Record<string, unknown> = {}) =>
  reply(200, {
    state: 'held',
    access: 'open',
    name: 'Team Alpha',
    createdAt: '2026-01-01T00:00:00.000Z',
    seats: { players: 2, spectators: 1 },
    ...over,
  })
type Tab = Awaited<ReturnType<typeof openSeat>>
/** The small table on screen: how many cards lie on it. */
const cards = (seat: Tab) =>
  Number(seat.container.querySelector<HTMLElement>('[data-people]')?.dataset['people'])

describe('the join screen', () => {
  test('names the room and counts who is there, never who; the count follows the room', async () => {
    const world = createWorld()
    let players = 2
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.30',
      fetch: async () => held({ seats: { players, spectators: 1 } }),
    })
    expect(ann.byId('join-screen').querySelector('h1')?.textContent).toBe('Team Alpha')
    expect(document.title).toBe('Team Alpha')
    expect(ann.byId('door').textContent).toBe('3 people at the table')
    expect(cards(ann)).toBe(3)
    // Looking takes no seat.
    expect(ann.sockets).toEqual([])
    players = 0
    await world.advance(10_500)
    expect(ann.byId('door').textContent).toBe('1 person at the table')
    await ann.unmount()
  })

  test('an empty room, one nobody visited for long, and a server that does not answer each say so', async () => {
    const world = createWorld()
    const cases = [
      [
        held({ name: null, seats: { players: 0, spectators: 0 } }),
        'open',
        'Nobody is at the table yet',
      ],
      [
        held({ state: 'released', name: null, seats: { players: 0, spectators: 0 } }),
        'released',
        'Quiet for a while, and still open',
      ],
      [reply(503, { error: 'unavailable' }), 'silent', 'The room does not answer yet'],
    ] as const
    for (const [index, [answer, state, words]] of cases.entries()) {
      const ann = await openSeat(world, {
        path,
        ip: `192.0.2.${31 + index}`,
        fetch: async () => answer,
      })
      expect(ann.byId('door').dataset['state']).toBe(state)
      expect(ann.byId('door').textContent).toBe(words)
      expect(ann.byId('join-screen').querySelector('h1')?.textContent).toBe(`Room ${ADDRESS}`)
      await ann.unmount()
    }
  })

  test('one failed poll keeps the last answer: a locked room keeps its password field', async () => {
    const world = createWorld({ code: 'blue sky' })
    let down = false
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.80',
      fetch: async () =>
        down
          ? reply(503, { error: 'unavailable' })
          : held({ access: 'locked', name: undefined, seats: undefined }),
    })
    down = true
    await world.advance(10_500)
    expect(ann.byId('door').dataset['state']).toBe('locked')
    expect(ann.byId('code-input')).toBeDefined()
    await ann.unmount()
  })

  test('a hidden tab gets its first answer and asks again only once it is seen', async () => {
    const world = createWorld()
    const tab = tabVisibility('hidden')
    let asked = 0
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.81',
      signals: tab.signals,
      fetch: async () => {
        asked += 1
        return held()
      },
    })
    await world.advance(30_000)
    expect(asked).toBe(1)
    expect(ann.byId('door').dataset['state']).toBe('open')
    await tab.turn('visible')
    await world.advance(10_500)
    expect(asked).toBe(3)
    await tab.turn('hidden')
    await world.advance(30_000)
    expect(asked).toBe(3)
    await ann.unmount()
  })

  test('the field works before the address has answered, and the answer leaves what was typed', async () => {
    const world = createWorld()
    const answer = Promise.withResolvers<ReturnType<typeof reply>>()
    const ann = await openSeat(world, { path, ip: '192.0.2.34', fetch: () => answer.promise })
    const field = ann.byId('name-input')
    await ann.type(field, 'Ann')
    expect(ann.byId('door').dataset['state']).toBe('asking')
    await flush(async () => answer.resolve(held()))
    expect(ann.byId('door').dataset['state']).toBe('open')
    expect(ann.byId('name-input')).toBe(field)
    expect((field as HTMLInputElement).value).toBe('Ann')
    await ann.submit(field)
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.maybeById('join-screen')).toBeNull()
    // A room this person did not make keeps their clipboard as it was.
    expect(ann.copied).toEqual([])
    await ann.unmount()
  })

  test('a lookup refused with 429, failed or never answered still lets the person take a seat', async () => {
    const answers = {
      refused: async () => reply(429, { error: 'rate_limited' }),
      failed: () => Promise.reject(new Error('offline')),
      unanswered: () => Promise.withResolvers<ReturnType<typeof reply>>().promise,
    }
    for (const [index, fetch] of Object.values(answers).entries()) {
      const world = createWorld()
      const ann = await openSeat(world, {
        path,
        ip: `192.0.2.${60 + index}`,
        fetch,
        // The room asks the same address again before it connects, as in the browser.
        lookup: httpLookup({ origin: 'http://test.example', fetch }),
      })
      await world.advance(3_000)
      expect(ann.byId('door').dataset['state']).toBe('silent')
      expect(ann.byId('join-screen').textContent).toContain('Take a seat anyway')
      await ann.type(ann.byId('name-input'), 'Ann')
      await ann.submit(ann.byId('name-input'))
      await world.advance(5_000)
      expect(ann.byId('status').dataset['status']).toBe('live')
      expect(ann.maybeById('join-screen')).toBeNull()
      await ann.unmount()
    }
  })

  test('a locked room says that it is locked and nothing else, and takes the password beside the name', async () => {
    const world = createWorld({ code: 'blue sky' })
    const fetch = async () => held({ access: 'locked', name: undefined, seats: undefined })
    const ann = await openSeat(world, { path, ip: '192.0.2.35', fetch })
    expect(ann.byId('door').textContent).toBe('This room is locked')
    expect(cards(ann)).toBe(0)
    await ann.type(ann.byId('name-input'), 'Ann')
    // Without a password nothing is sent.
    await ann.submit(ann.byId('name-input'))
    expect(ann.sockets).toEqual([])
    await ann.type(ann.byId('code-input'), 'blue sky')
    await ann.submit(ann.byId('code-input'))
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.location()).toBe(path)
    await ann.unmount()

    // Whose link carries the password is asked for the name alone.
    const ben = await openSeat(world, {
      path,
      ip: '192.0.2.36',
      hash: encodeURIComponent('blue sky'),
      fetch,
    })
    expect(ben.maybeById('code-input')).toBeNull()
    await ben.submit(ben.byId('name-input'))
    expect(ben.byId('status').dataset['status']).toBe('live')
    await ben.unmount()
  })

  test('an address typed in capitals or kept from v1 asks for the room it leads to', async () => {
    const world = createWorld()
    const cases = [
      ['/room/Team-Alpha', 'team-alpha'],
      ['/room/Caf%C3%A9%20Berlin', 'cafe-berlin'],
    ] as const
    for (const [index, [typed, slug]] of cases.entries()) {
      const asked: string[] = []
      const ann = await openSeat(world, {
        path: typed,
        ip: `192.0.2.${50 + index}`,
        fetch: async (url) => {
          asked.push(url)
          return held()
        },
      })
      expect([...new Set(asked)]).toEqual([`http://test.example/api/rooms/${slug}`])
      expect(ann.byId('door').textContent).toBe('3 people at the table')
      await ann.submit(ann.byId('name-input'))
      expect(ann.sockets.length).toBeGreaterThan(0)
      await ann.unmount()
    }
  })

  test('an address no room holds offers to make one before any name is asked', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: '/room/unused-team',
      ip: '192.0.2.37',
      fetch: async (_url, init) =>
        init?.method === 'POST'
          ? reply(201, { slug: 'unused-team' })
          : reply(200, { state: 'free' }),
    })
    expect(ann.byId('status-screen').textContent).toContain(
      'There is no room at /room/unused-team.',
    )
    expect(ann.maybeById('name-input')).toBeNull()
    await ann.click(ann.byId('no-room-create'))
    expect(ann.byId('door').textContent).toBe('You are the first one here')
    await ann.submit(ann.byId('name-input'))
    expect(ann.copied.at(-1)).toBe('http://test.example/room/unused-team')
    await ann.unmount()
  })

  test('with motion the screen lies over the room until it is there, then goes', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.38',
      reducedMotion: false,
      fetch: async () => held(),
    })
    await flush(async () => {
      ann
        .byId('name-input')
        .closest('form')
        ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(ann.byId('join-screen').querySelector('main')!.hasAttribute('inert')).toBe(true)
    // What the address had answered stays on it while the room comes up.
    expect(ann.byId('join-screen').querySelector('h1')?.textContent).toBe('Team Alpha')
    expect(ann.byId('door').textContent).toBe('3 people at the table')
    expect(ann.byId('room')).toBeDefined()
    await world.advance(1_000)
    expect(ann.maybeById('join-screen')).toBeNull()
    await ann.unmount()
  })
})

test('a network that lets no socket open shows the connection after a second, and the header works throughout', async () => {
  for (const reducedMotion of [true, false]) {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.70',
      reducedMotion,
      fetch: async () => held(),
    })
    // A proxy that swallows the upgrade: the socket neither opens nor closes.
    Object.assign(ann.env.ports, {
      WebSocket: function () {
        return { close: () => {}, send: () => {} }
      },
    })
    await ann.submit(ann.byId('name-input'))
    const cover = ann.byId('join-screen')
    expect(cover.querySelector('main')!.hasAttribute('inert')).toBe(true)
    expect(cover.querySelector('header')!.closest('[inert]')).toBeNull()
    // A second from the press, and the fade.
    await world.advance(800)
    expect(ann.maybeById('join-screen')).toBeNull()
    expect(ann.byId('status').dataset['status']).toBe('connecting')
    expect(ann.byId('status-screen').textContent).toContain('Connecting to the room…')
    await ann.unmount()
  }
})

test('an address no room can have says so without asking the server', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: '/room/ab',
    ip: '192.0.2.71',
    fetch: async () => reply(422, {}),
  })
  expect(ann.byId('status-screen').textContent).toContain('There is no room at /room/ab.')
  expect(ann.maybeById('name-input')).toBeNull()
  expect(ann.requests).toEqual([])
  await ann.unmount()
})

describe('/room/new', () => {
  test('is the join screen while the room is made: the same field, with what was typed in it', async () => {
    const world = createWorld()
    const answer = Promise.withResolvers<ReturnType<typeof reply>>()
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '192.0.2.40',
      fetch: async (_url, init) => (init?.method === 'POST' ? answer.promise : held()),
    })
    expect(ann.byId('new-creating').textContent).toBe('Creating your room…')
    const field = ann.byId('name-input')
    const screen = ann.byId('join-screen')
    await ann.type(field, 'Ann')
    await flush(async () => answer.resolve(reply(201, { slug: ADDRESS })))
    await world.advance(100)
    expect(ann.address()).toBe(path)
    expect(ann.byId('join-screen')).toBe(screen)
    expect(ann.byId('name-input')).toBe(field)
    expect((field as HTMLInputElement).value).toBe('Ann')
    expect(ann.byId('door').textContent).toBe('You are the first one here')
    // One request made it, and nobody is asked who sits in it.
    expect(ann.requests).toHaveLength(1)

    await ann.submit(field)
    expect(ann.copied).toEqual([link])
    expect(ann.byId('room-notice').textContent).toContain('Invite link copied.')
    await ann.unmount()
  })

  test('forgets what the device remembered of the address, so its maker is not told it changed hands', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '192.0.2.82',
      fetch: created,
      lookup: async () => ({ kind: 'room', createdAt: 2_000, name: null, access: 'open' }),
      remember: (store) => {
        store.recent.upsert({
          slug: parseSlug(ADDRESS)!,
          name: 'The room before',
          createdAt: 1_000,
          code: null,
          pinned: false,
          visitedAt: world.clock.now(),
        })
        store.seat.set(ADDRESS, 'the-seat-before')
      },
    })
    expect(ann.env.store.seat.get(ADDRESS)).toBeNull()
    await ann.submit(ann.byId('name-input'))
    expect(ann.byId('status').dataset['status']).toBe('live')
    await ann.unmount()
  })

  test('Take a seat may come before the room: the seat and the link follow', async () => {
    const world = createWorld()
    const answer = Promise.withResolvers<ReturnType<typeof reply>>()
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '192.0.2.41',
      fetch: async () => answer.promise,
    })
    await ann.type(ann.byId('name-input'), 'Ann')
    await ann.submit(ann.byId('name-input'))
    expect(ann.copied).toEqual([])
    await flush(async () => answer.resolve(reply(201, { slug: ADDRESS })))
    await world.advance(1_000)
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.copied).toEqual([link])
    await ann.unmount()
  })

  test('a browser that refuses the copy seats the person without claiming one', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path: '/room/new', ip: '192.0.2.42', fetch: created })
    ;(ann.env as { copy: (text: string) => Promise<boolean> }).copy = async () => false
    await ann.submit(ann.byId('name-input'))
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.maybeById('room-notice')).toBeNull()
    expect(ann.byId('invite-link')).toBeDefined()
    await ann.unmount()
  })

  test('a room refused for too many of them says to wait a few minutes', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '192.0.2.44',
      fetch: async () => reply(429, { error: 'rate_limited' }),
    })
    expect(ann.byId('new-failed').textContent).toContain('wait a few minutes')
    expect(ann.byId('new-retry')).toBeDefined()
    await ann.unmount()
  })

  test('a room that could not be made says so and is tried again on a press', async () => {
    const world = createWorld()
    let up = false
    const ann = await openSeat(world, {
      path: '/room/new',
      ip: '192.0.2.43',
      fetch: async () => (up ? reply(201, { slug: ADDRESS }) : reply(500, {})),
    })
    expect(ann.byId('new-failed')).toBeDefined()
    expect(ann.address()).toBe('/room/new')
    up = true
    await ann.click(ann.byId('new-retry'))
    expect(ann.address()).toBe(path)
    expect(ann.byId('name-input')).toBeDefined()
    await ann.unmount()
  })
})

test('an address below a room’s is the not-found page, under the header of every page', async () => {
  const world = createWorld()
  await import('./not-found.tsx')
  const ann = await openSeat(world, { path: `${path}/no/such`, ip: '192.0.2.44', profile: 'Ann' })
  expect(ann.byId('language')).toBeDefined()
  expect(ann.byId('back-to-rooms')).toBeDefined()
  expect(ann.container.querySelector('h1')?.textContent).toBe('This page does not exist')
  expect(ann.sockets).toEqual([])
  await ann.unmount()
})
