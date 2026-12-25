import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { parseSlug } from '@fpp/room-core/types'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../../test/harness.tsx')
const { anywhere, created, reply, tabVisibility, within } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

const CREATED = '2026-01-01T00:00:00.000Z'

const held = (over: Record<string, unknown> = {}) =>
  reply(200, {
    state: 'held',
    access: 'open',
    createdAt: CREATED,
    seats: { players: 2, spectators: 1 },
    ...over,
  })

/** `/room`'s fixtures: the device's list as a former visit left it, and what an address answers. */
const DAY = 86_400_000

/** The device's list as a former visit left it. */
const remembered = (
  rooms: readonly {
    slug: string
    name?: string
    daysAgo: number
    pinned?: boolean
    createdAt?: number
  }[],
  now: number,
) => ({
  'fpp:v9:recent': JSON.stringify({
    v: 1,
    rooms: rooms.map((room) => ({
      slug: room.slug,
      name: room.name ?? null,
      createdAt: room.createdAt ?? null,
      code: null,
      pinned: room.pinned ?? false,
      visitedAt: now - room.daysAgo * DAY,
    })),
  }),
})

const listed = (seat: { readonly allById: (id: string) => HTMLElement[] }) =>
  seat.allById('recent-room').map((row) => row.dataset['slug'])

const rowOf = (seat: { readonly allById: (id: string) => HTMLElement[] }, slug: string) =>
  seat.allById('recent-room').find((row) => row.dataset['slug'] === slug)!

test('a new room is created through the API, and its address replaces /room/new', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room/new', ip: '192.0.2.6', fetch: created })
  expect(ann.requests).toEqual([
    {
      url: 'http://test.example/api/rooms',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: {},
    },
  ])
  // The room's page asks a device without a name for one.
  expect(ann.byId('name-input')).toBeDefined()
  await ann.unmount()
})

describe('/room, the way back (docs/v9/UX.md, Flows: coming back)', () => {
  test('it never navigates on its own: with no rooms, with some, and with a v1 recentRoom adopted', async () => {
    const world = createWorld()
    const now = world.clock.now()
    const cases: Record<string, string>[] = [
      {},
      remembered([{ slug: '111222', daysAgo: 1 }], now),
      { recentRoom: 'team-from-v1', username: 'Ann' },
    ]
    for (const [index, storage] of cases.entries()) {
      const seat = await openSeat(world, {
        path: '/room',
        ip: `192.0.2.${60 + index}`,
        storage,
        fetch: async () => held(),
      })
      await world.advance(60_000)
      expect(seat.address()).toBe('/room')
      expect(seat.sockets).toEqual([])
      if (index === 0) expect(seat.byId('recent-empty')).toBeDefined()
      if (index === 2) expect(listed(seat)).toEqual(['team-from-v1'])
      await seat.unmount()
    }
  })

  test('a hidden tab asks its rooms once, and again only once it is seen', async () => {
    const world = createWorld()
    const tab = tabVisibility('hidden')
    let asked = 0
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.83',
      signals: tab.signals,
      storage: remembered([{ slug: 'other-team', daysAgo: 1 }], world.clock.now()),
      fetch: async () => {
        asked += 1
        return held()
      },
    })
    await world.advance(30_000)
    expect(asked).toBe(1)
    await tab.turn('visible')
    await world.advance(500)
    expect(asked).toBe(2)
    await tab.turn('hidden')
    await world.advance(30_000)
    expect(asked).toBe(2)
    await seat.unmount()
  })

  test('an unpinned room seven months old is not listed; a pinned one is', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.63',
      storage: remembered(
        [
          { slug: 'old-room', daysAgo: 213 },
          { slug: 'old-pinned', daysAgo: 213, pinned: true },
          { slug: 'new-room', daysAgo: 1 },
        ],
        world.clock.now(),
      ),
    })
    expect(listed(seat)).toEqual(['old-pinned', 'new-room'])
    await seat.unmount()
  })

  test('each row says what its address answers now: people, a lock, no room or another room', async () => {
    const world = createWorld()
    let people = 3
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.64',
      storage: remembered(
        [
          { slug: 'open-room', name: 'Old name', daysAgo: 1, createdAt: Date.parse(CREATED) },
          { slug: 'locked-room', daysAgo: 2 },
          { slug: 'free-room', daysAgo: 3 },
          { slug: 'moved-room', name: 'Ours', daysAgo: 4, createdAt: 5 },
          { slug: 'quiet-room', daysAgo: 5 },
        ],
        world.clock.now(),
      ),
      fetch: async (url) => {
        if (url.endsWith('/locked-room')) return held({ access: 'locked', seats: undefined })
        if (url.endsWith('/free-room')) return reply(200, { state: 'free' })
        if (url.endsWith('/moved-room')) return held({ name: 'Theirs' })
        if (url.endsWith('/quiet-room')) return reply(503, { error: 'unavailable' })
        return held({ name: 'New name', seats: { players: people, spectators: 0 } })
      },
    })
    expect(within(rowOf(seat, 'open-room'), 'recent-count').dataset['count']).toBe('3')
    expect(rowOf(seat, 'open-room').textContent).toContain('New name')
    expect(seat.env.store.recent.get('open-room')?.name).toBe('New name')
    expect(within(rowOf(seat, 'locked-room'), 'recent-state').dataset['state']).toBe('locked')
    expect(within(rowOf(seat, 'locked-room'), 'recent-count')).toBeNull()
    expect(within(rowOf(seat, 'free-room'), 'recent-state').dataset['state']).toBe('free')
    expect(within(rowOf(seat, 'moved-room'), 'recent-state').dataset['state']).toBe('changed')
    // Another room's name is not taken over for the one remembered.
    expect(seat.env.store.recent.get('moved-room')?.name).toBe('Ours')
    expect(within(rowOf(seat, 'quiet-room'), 'recent-state')).toBeNull()
    expect(within(rowOf(seat, 'quiet-room'), 'recent-count')).toBeNull()
    people = 4
    await world.advance(11_000)
    expect(within(rowOf(seat, 'open-room'), 'recent-count').dataset['count']).toBe('4')
    await seat.unmount()
  })

  test('at most four addresses are asked at once', async () => {
    const world = createWorld()
    const waiting: (() => void)[] = []
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.65',
      storage: remembered(
        Array.from({ length: 9 }, (_, index) => ({ slug: `room-${index}`, daysAgo: index })),
        world.clock.now(),
      ),
      fetch: () => new Promise((resolve) => waiting.push(() => resolve(held()))),
    })
    expect(seat.requests).toHaveLength(4)
    await flush(async () => waiting.shift()!())
    await world.advance(10)
    expect(seat.requests).toHaveLength(5)
    await seat.unmount()
  })

  test('pin moves a room to the top; remove takes it off and undo brings it back as it was', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.66',
      storage: remembered(
        [
          { slug: 'first-room', daysAgo: 1 },
          { slug: 'second-room', daysAgo: 2 },
        ],
        world.clock.now(),
      ),
    })
    const pick = async (slug: string, item: string) => {
      await seat.click(within(rowOf(seat, slug), 'recent-menu'))
      await seat.click(anywhere(item))
    }
    await pick('second-room', 'recent-pin')
    expect(listed(seat)).toEqual(['second-room', 'first-room'])
    await pick('second-room', 'recent-remove')
    expect(listed(seat)).toEqual(['first-room'])
    await seat.click(seat.byId('recent-undo'))
    expect(listed(seat)).toEqual(['second-room', 'first-room'])
    expect(rowOf(seat, 'second-room').dataset['pinned']).toBe('true')
    expect(seat.maybeById('recent-removed')).toBeNull()
    await seat.unmount()
  })

  test('the switcher reaches the other room in two clicks, with the current one marked', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.67',
      profile: 'Ann',
      storage: remembered([{ slug: 'other-team', daysAgo: 1 }], world.clock.now()),
      fetch: async () => held(),
    })
    // The room measures its own box once (shell/layout.ts), so a switch must keep that element.
    const frame = seat.byId('room')
    await seat.click(seat.byId('switcher'))
    const links = [...document.querySelectorAll<HTMLElement>('[data-testid="recent-open"]')]
    const current = links.filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.getAttribute('href'))).toEqual([`/room/${ADDRESS}`])
    await seat.click(links.find((link) => link.getAttribute('href') === '/room/other-team')!)
    // The harness has one room, so every address leads to it and its address bar goes back to that room's own: the
    // switch shows in the socket the other address opened.
    expect(seat.sockets.at(-1)).toContain('other-team')
    expect(seat.byId('room')).toBe(frame)
    expect(document.querySelector('[data-testid="switcher-panel"]')).toBeNull()
    await seat.unmount()
  })

  test('a switch leaves the old seat as Home does; a second tab of the room keeps it', async () => {
    for (const tabs of [1, 2]) {
      const world = createWorld()
      const ben = joinGuest(world, { name: 'Ben', ip: '192.0.2.74' })
      const options = {
        path: `/room/${ADDRESS}`,
        ip: '192.0.2.75',
        device: `laptop-${tabs}`,
        profile: 'Ann',
        storage: remembered([{ slug: 'other-team', daysAgo: 1 }], world.clock.now()),
        fetch: async () => held(),
      }
      const ann = await openSeat(world, options)
      const other = tabs === 2 ? await openSeat(world, options) : null
      const seen = new Set<string>()
      ben.client.state.subscribe(() => {
        for (const seat of ben.client.state.getSnapshot().view!.seats)
          seen.add(`${seat.index} ${seat.name} ${seat.presence}`)
      })
      await ann.click(ann.byId('switcher'))
      await ann.click(
        [...document.querySelectorAll<HTMLElement>('[data-testid="recent-open"]')].find(
          (link) => link.getAttribute('href') === '/room/other-team',
        )!,
      )
      await world.advance(3_000)
      // The others read a leave, never a lost connection; the tab that stays keeps the seat they share.
      expect(seen.has('0 Ann reconnecting')).toBe(tabs === 2)
      const { seats } = ben.client.state.getSnapshot().view!
      expect(seats.some((seat) => seat.index === 0)).toBe(tabs === 2)
      await other?.unmount()
      await ann.unmount()
      ben.drop()
    }
  })

  test('a switch keeps the last table for 300 ms at most, then says that it is connecting', async () => {
    // The next room does not come up; or the last one never answers the leave, which holds nobody back.
    for (const slow of ['next', 'last'] as const) {
      const world = createWorld()
      const ann = await openSeat(world, {
        path: `/room/${ADDRESS}`,
        ip: '192.0.2.76',
        profile: 'Ann',
        storage: remembered([{ slug: 'other-team', daysAgo: 1 }], world.clock.now()),
        fetch: async () => held(),
      })
      if (slow === 'last')
        Object.assign(ann.env.tabs, { elsewhere: () => Promise.withResolvers<boolean>().promise })
      await ann.click(ann.byId('switcher'))
      const other = [...document.querySelectorAll<HTMLElement>('[data-testid="recent-open"]')].find(
        (link) => link.getAttribute('href') === '/room/other-team',
      )!
      world.line.down = true
      await flush(async () => other.click())
      await world.advance(250)
      expect(ann.byId('room').hasAttribute('inert')).toBe(true)
      expect(ann.byId('table')).toBeDefined()
      expect(ann.maybeById('status-screen')).toBeNull()
      // From then on the last table is gone for good, and the card is there without the wait a first connection has.
      for (let step = 0; step < 8; step += 1) {
        await world.advance(100)
        expect(ann.maybeById('table')).toBeNull()
        expect(ann.byId('status-screen').textContent).toContain('Connecting to the room…')
        expect(ann.byId('room').dataset['held']).toBe('over')
      }
      expect(ann.byId('room').hasAttribute('inert')).toBe(false)
      expect(ann.sockets.at(-1)).toContain('other-team')
      await ann.unmount()
    }
  })

  test('the old address of the room one sits in keeps the seat and the table', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.77',
      profile: 'Ann',
      fetch: async () => held(),
    })
    await world.rename('team-alpha')
    await world.advance(500)
    ann.env.store.recent.upsert({
      slug: parseSlug(ADDRESS)!,
      name: null,
      createdAt: null,
      code: null,
      pinned: false,
      visitedAt: world.clock.now(),
    })
    await ann.click(ann.byId('switcher'))
    await ann.click(
      [...document.querySelectorAll<HTMLElement>('[data-testid="recent-open"]')].find(
        (link) => link.getAttribute('href') === `/room/${ADDRESS}`,
      )!,
    )
    await world.advance(2_000)
    expect(ann.sockets).toHaveLength(1)
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.byId('room').dataset['held']).toBeUndefined()
    expect(ann.byId('table')).toBeDefined()
    await ann.unmount()
  })

  test('Start planning books the typed name, opens the room and says the link was copied', async () => {
    const world = createWorld({ slug: 'team-alpha' })
    let taken = true
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.68',
      profile: 'Ann',
      fetch: async (url, init) => {
        if (init?.method === 'POST')
          return taken ? reply(409, { error: 'name_held' }) : reply(201, { slug: 'team-alpha' })
        return url.endsWith('/team-beta') ? held() : reply(200, { state: 'free' })
      },
    })
    const state = () => seat.maybeById('create-name-state')?.dataset['state']
    // A name is the rarest need: its field stands behind a button.
    expect(seat.maybeById('create-name')).toBeNull()
    await seat.click(seat.byId('create-name-open'))
    const name = seat.byId('create-name')
    for (const wrong of ['ab', '123456', 'team_alpha', 'new']) {
      await seat.type(name, wrong)
      expect(state()).toBe('invalid')
    }
    await seat.submit(name)
    expect(seat.requests.filter((request) => request.method === 'POST')).toEqual([])
    await seat.type(name, 'team-beta')
    await world.advance(500)
    expect(state()).toBe('taken')
    await seat.type(name, 'Team-Alpha')
    await world.advance(500)
    expect(state()).toBe('free')

    await seat.submit(name)
    expect(seat.byId('create-failed').dataset['reason']).toBe('taken')
    expect(seat.address()).toBe('/room')
    taken = false
    await seat.submit(name)
    expect(seat.requests.at(-1)?.body).toEqual({ name: 'team-alpha' })
    expect(seat.address()).toBe('/room/team-alpha')
    expect(seat.copied).toEqual(['http://test.example/room/team-alpha'])
    expect(seat.byId('room-notice').textContent).toContain('Invite link copied.')
    await seat.unmount()
  })

  test('while the name check is out its line is already there, so Start planning keeps its place', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.71',
      fetch: () => new Promise(() => {}),
    })
    await seat.click(seat.byId('create-name-open'))
    // The line has its place from the start and says what the name is for until something is typed.
    expect(seat.byId('create-name-state').textContent).toBe(
      'Start planning opens the room under this name.',
    )
    await seat.type(seat.byId('create-name'), 'team-alpha')
    await world.advance(500)
    expect(seat.requests.at(-1)?.url).toContain('/api/rooms/team-alpha')
    expect(seat.byId('create-name-state').dataset['state']).toBeUndefined()
    await seat.unmount()
  })

  test('six rooms stand on the page, the rest behind one button; the join field is there with none and with many', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.72',
      storage: remembered(
        Array.from({ length: 8 }, (_, index) => ({ slug: `room-${index}`, daysAgo: index })),
        world.clock.now(),
      ),
    })
    expect(seat.byId('join-address')).toBeDefined()
    expect(listed(seat)).toHaveLength(6)
    expect(seat.byId('recent-all').textContent).toBe('Show all 8 rooms')
    await seat.click(seat.byId('recent-all'))
    expect(listed(seat)).toHaveLength(8)
    expect(seat.maybeById('recent-all')).toBeNull()
    await seat.unmount()
  })

  test('a room with nobody in it says when this device was last there', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.73',
      storage: remembered([{ slug: 'quiet-team', daysAgo: 2 }], world.clock.now()),
      fetch: async () => held({ seats: { players: 0, spectators: 0 } }),
    })
    expect(within(rowOf(seat, 'quiet-team'), 'recent-visit').textContent).toBe('Visited 2 days ago')
    await seat.unmount()
  })

  test('Start planning refused for too many rooms says to wait a few minutes', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.68',
      fetch: async () => reply(429, { error: 'rate_limited' }),
    })
    await seat.submit(seat.byId('start'))
    expect(seat.byId('create-failed').textContent).toContain('wait a few minutes')
    expect(seat.address()).toBe('/room')
    await seat.unmount()
  })

  test('a browser that refuses the copy opens the room without claiming one', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: '/room',
      ip: '192.0.2.69',
      profile: 'Ann',
      fetch: async () => reply(201, { slug: ADDRESS }),
    })
    ;(seat.env as { copy: (text: string) => Promise<boolean> }).copy = async () => false
    await seat.submit(seat.byId('start'))
    expect(seat.requests.at(-1)?.body).toEqual({})
    expect(seat.address()).toBe(`/room/${ADDRESS}`)
    expect(seat.maybeById('room-notice')).toBeNull()
    // The empty table's own invitation is the offer.
    expect(seat.byId('invite-link')).toBeDefined()
    await seat.unmount()
  })

  test('joining takes a link with its fragment or a number with a space; a free address offers a room', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      // No name yet: the room asks for one first, so no client opens and the address stays as it was joined.
      path: '/room',
      ip: '192.0.2.70',
      fetch: async (url, init) => {
        if (init?.method === 'POST') return reply(201, { slug: 'nobody-yet' })
        return url.endsWith('/nobody-yet') ? reply(200, { state: 'free' }) : held()
      },
    })
    const open = async (text: string) => {
      await seat.navigate('/room')
      await seat.type(seat.byId('join-address'), text)
      await seat.submit(seat.byId('join-address'))
    }
    await open('https://free-planning-poker.com/room/482913#blue%20sky')
    expect(seat.address()).toBe('/room/482913#blue%20sky')
    await open('free-planning-poker.com/room/Team-Alpha')
    expect(seat.address()).toBe('/room/team-alpha')
    await open('482 913')
    expect(seat.address()).toBe('/room/482913')
    for (const wrong of ['12-34', 'https://example.com/elsewhere', 'new']) {
      await open(wrong)
      expect(seat.byId('join-invalid')).toBeDefined()
      expect(seat.address()).toBe('/room')
    }
    await open('nobody-yet')
    expect(seat.byId('join-free')).toBeDefined()
    expect(seat.address()).toBe('/room')
    await seat.click(seat.byId('join-create'))
    expect(seat.requests.at(-1)?.body).toEqual({ name: 'nobody-yet' })
    expect(seat.address()).toBe('/room/nobody-yet')
    await seat.unmount()
  })
})

describe('a link to an address no room holds', () => {
  const free = async () => ({ kind: 'free' as const })

  test('says there is no room, and makes the one a name asks for', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: '/room/unused-team',
      ip: '192.0.2.80',
      profile: 'Ann',
      lookup: free,
      fetch: async () => reply(201, { slug: 'unused-team' }),
    })
    expect(ann.byId('status').dataset['status']).toBe('no-room')
    expect(ann.byId('status-screen').textContent).toContain(
      'There is no room at /room/unused-team.',
    )
    expect(ann.text()).not.toContain('given up')
    expect(ann.sockets).toEqual([])
    await ann.click(ann.byId('no-room-create'))
    await world.advance(500)
    expect(ann.requests.map(({ method, body }) => ({ method, body }))).toEqual([
      { method: 'POST', body: { name: 'unused-team' } },
    ])
    expect(ann.byId('status').dataset['status']).toBe('live')
    await ann.unmount()
  })

  test('offers a new room under a drawn number where the address is no name', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: '/room/999999',
      ip: '192.0.2.81',
      profile: 'Ann',
      lookup: async (slug) => (slug === '999999' ? free() : Promise.reject(new Error('no answer'))),
      fetch: async () => reply(201, { slug: ADDRESS }),
    })
    await ann.click(ann.byId('no-room-create'))
    await world.advance(500)
    expect(ann.requests.map(({ body }) => body)).toEqual([{}])
    expect(ann.address()).toBe(`/room/${ADDRESS}`)
    expect(ann.byId('status').dataset['status']).toBe('live')
    await ann.unmount()
  })
})
