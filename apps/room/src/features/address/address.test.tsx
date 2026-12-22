import { afterAll, beforeAll, expect, test, describe } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { RoomContextValue } from '../../shell/room-context.tsx'
import { unfoldSettings } from '../../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { saved, anywhere } = await import('../../../test/helpers.ts')
const { parseSlug } = await import('@fpp/room-core/types')

beforeAll(registerDom)
afterAll(unregisterDom)

test("a held locked address with no primary may be a locked room's own former one", async () => {
  const { lookupName } = await import('./name.ts')
  const held = { state: 'held', access: 'locked', createdAt: '2026-01-01T00:00:00Z' }
  const env = { origin: '', fetch: async () => ({ status: 200, json: async () => held }) }
  const ask = (locked: boolean) =>
    lookupName(env as never, { name: 'quiet-name', primary: ADDRESS, locked })
  expect(await ask(false)).toBe('taken')
  expect(await ask(true)).toBe('unknown')
})

test('a spectator may book a name: the form is open and the name route takes the seat', async () => {
  const world = createWorld()
  const ben = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.11',
    profile: 'Ben',
    fetch: saved,
  })
  await ben.click(ben.byId('role-toggle'))
  expect(ben.byId('seat-role').textContent).toBe('spectator')
  await ben.click(ben.byId('open-settings'))
  await unfoldSettings(ben)
  await ben.type(anywhere('book-name'), 'team-beta')
  await ben.submit(anywhere('book-name-submit'))
  expect(ben.requests.map(({ url, method }) => ({ url, method }))).toEqual([
    { url: `http://test.example/api/rooms/${ADDRESS}/name`, method: 'PUT' },
  ])
  expect(anywhere('access-outcome').dataset['outcome']).toBe('saved')
  await ben.unmount()
})

test('a history jump to another room announces no rename: the other room says its own address first', async () => {
  const { AddressSync } = await import('./address-sync.tsx')
  const { RoomContextProvider } = await import('../../shell/room-context.tsx')
  const { i18n } = await import('../../i18n.ts')
  const { I18nProvider } = await import('@lingui/react')
  const { createMemoryHistory, createRootRoute, createRouter, RouterProvider } =
    await import('@tanstack/react-router')
  const { createRoot } = await import('react-dom/client')
  i18n.load('en', {})
  i18n.activate('en')
  const notices: string[] = []
  const router = createRouter({
    routeTree: createRootRoute({ component: AddressSync }),
    history: createMemoryHistory({ initialEntries: ['/room/team-alpha'] }),
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  // What the shell hands the address sync: the room's primary address and the room client it came from.
  const show = async (primary: string | null, room: object) =>
    flush(async () => {
      root.render(
        <I18nProvider i18n={i18n}>
          <RoomContextProvider
            value={
              {
                slug: primary ?? 'none',
                view: primary === null ? null : { room: { slug: primary, name: '' } },
                room: { session: room },
                showNotice: (text: string) => void notices.push(text),
              } as unknown as RoomContextValue
            }
          >
            <RouterProvider router={router} />
          </RoomContextProvider>
        </I18nProvider>,
      )
    })
  await router.load()
  const first = {}
  const second = {}
  await show('team-alpha', first)
  await show('team-beta', first)
  expect(notices).toHaveLength(1)
  expect(notices[0]).toContain('team-beta')
  // A history jump: the other room is still connecting, then it names its own address.
  await show(null, second)
  await show('team-gamma', second)
  expect(notices).toHaveLength(1)
  await flush(async () => root.unmount())
  container.remove()
})

describe('numbers and names (docs/v9/ARCHITECTURE.md, Room model; invariant 17)', () => {
  test("another seat's display name reaches an untouched field and never overwrites what is typed", async () => {
    const world = createWorld()
    const path = `/room/${ADDRESS}`
    const ann = await openSeat(world, { path, ip: '203.0.113.24', profile: 'Ann' })
    const ben = await openSeat(world, { path, ip: '203.0.113.25', profile: 'Ben' })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    // Both sheets render in the document, in the order they were opened.
    await ben.click(ben.byId('open-settings'))
    await unfoldSettings(ben)
    const [field, bens] = [
      ...document.querySelectorAll<HTMLInputElement>('[data-testid="room-title"]'),
    ] as [HTMLInputElement, HTMLInputElement]
    const rename = async (name: string) => {
      await ben.type(bens, name)
      await ben.submit(bens)
    }
    await rename('Sprint 1')
    expect(field.value).toBe('Sprint 1')
    await ann.type(field, 'Half typ')
    await rename('Sprint 2')
    expect(field.value).toBe('Half typ')
    expect(field.isConnected).toBe(true)
    await ann.unmount()
    await ben.unmount()
  })

  /** `GET /api/rooms/:slug` for the addresses of these tests, seen from the room at `ADDRESS`; `PUT` is refused as held. */
  const addresses: Readonly<Record<string, object>> = {
    'free-name': { state: 'free' },
    'old-name': { state: 'released', createdAt: '2026-01-01T00:00:00Z' },
    'their-name': { state: 'held', createdAt: '2026-01-01T00:00:00Z' },
    'moved-name': { state: 'held', createdAt: '2026-01-01T00:00:00Z', primary: '654321' },
    'our-former': { state: 'held', createdAt: '2026-01-01T00:00:00Z', primary: ADDRESS },
  }
  const fakeApi = async (url: string, init?: { readonly method: string }) =>
    init?.method === 'PUT'
      ? { status: 409, json: async () => ({ error: 'name_held' }) }
      : { status: 200, json: async () => addresses[url.split('/').at(-1)!] ?? { state: 'free' } }

  test('a name is held against the rule while typed, then asked about: free, released, taken, already this room', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.20',
      profile: 'Ann',
      fetch: fakeApi,
    })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    const answer = async (typed: string) => {
      await ann.type(anywhere('book-name'), typed)
      await world.advance(500)
      return {
        state: anywhere('name-check').dataset['state'],
        bookable: !(anywhere('book-name-submit') as HTMLButtonElement).disabled,
      }
    }
    for (const refusedByRule of ['ab', '123456', 'Team_Alpha', 'new'])
      expect(await answer(refusedByRule)).toEqual({ state: 'invalid', bookable: false })
    expect(ann.requests).toHaveLength(0)
    expect(await answer('free-name')).toEqual({ state: 'free', bookable: true })
    expect(await answer('Old-Name')).toEqual({ state: 'free', bookable: true })
    expect(await answer('their-name')).toEqual({ state: 'taken', bookable: false })
    expect(await answer('moved-name')).toEqual({ state: 'taken', bookable: false })
    expect(await answer('our-former')).toEqual({ state: 'mine', bookable: true })
    expect(ann.requests.map((request) => request.url.split('/').at(-1))).toEqual([
      'free-name',
      'old-name',
      'their-name',
      'moved-name',
      'our-former',
    ])
    // Somebody else was faster: the route's 409 says taken.
    await answer('free-name')
    await ann.submit(anywhere('book-name-submit'))
    expect(anywhere('access-outcome').dataset['outcome']).toBe('taken')
    expect(anywhere('name-check').dataset['state']).toBe('taken')
    await ann.unmount()
  })

  test('the address bar follows the primary address with its fragment, and nobody leaves the table', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}#k7m2qx`,
      ip: '203.0.113.21',
      profile: 'Ann',
    })
    await world.rename('team-alpha')
    await world.advance(500)
    expect(ann.location()).toBe('/room/team-alpha#k7m2qx')
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.byId('room-notice').textContent).toContain('team-alpha')
    await world.rename('team-beta')
    await world.advance(500)
    expect(ann.location()).toBe('/room/team-beta#k7m2qx')
    expect(ann.sockets).toHaveLength(1)
    expect(ann.env.store.recent.list().map((room): string => room.slug)).toEqual(['team-beta'])
    expect(ann.env.store.seat.get('team-beta')).toBe(ann.env.store.seat.get(ADDRESS))

    // The old number, opened afresh, still leads to the room and is replaced with its name.
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.22',
      profile: 'Ben',
    })
    expect(ben.location()).toBe('/room/team-beta')
    expect(ben.sockets).toHaveLength(1)
    await ben.unmount()
    await ann.unmount()
  })

  test('a notice of the room is kept through a rename of it', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.24',
      profile: 'Ann',
    })
    await world.rename('team-alpha')
    await world.advance(500)
    expect(ann.byId('room-notice').textContent).toContain('team-alpha')
    await world.rename('team-beta')
    await world.advance(500)
    expect(ann.location()).toBe('/room/team-beta')
    expect(ann.byId('room-notice').textContent).toContain('team-beta')
    await ann.unmount()
  })

  test('a notice of one room is gone once the page moves to another', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.25',
      profile: 'Ann',
    })
    await world.rename('team-alpha')
    await world.advance(500)
    expect(ann.byId('room-notice').textContent).toContain('team-alpha')
    await ann.navigate('/room/elsewhere')
    expect(ann.maybeById('room-notice')).toBeNull()
    await ann.unmount()
  })

  test('an open settings sheet is closed by a switch to another room', async () => {
    const world = createWorld()
    // The sheet is the settings below 700 px; from there they are a rail panel, which the device remembers.
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.26',
      profile: 'Ann',
      width: 360,
    })
    await ann.click(ann.byId('phone-more'))
    await ann.click(anywhere('open-settings'))
    await unfoldSettings(ann)
    expect(anywhere('settings-sheet')).toBeTruthy()
    await ann.navigate('/room/elsewhere')
    expect(document.querySelector('[data-testid="settings-sheet"]')).toBeNull()
    await ann.unmount()
  })

  test('an address that now leads to a newer room says so before anyone is seated, and no socket opens', async () => {
    const world = createWorld()
    const createdAt = Date.parse('2026-03-05T12:00:00Z')
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.23',
      profile: 'Ann',
      remember: (store) =>
        store.recent.upsert({
          slug: parseSlug(ADDRESS)!,
          name: 'Our room',
          createdAt,
          code: 'k7m2qx',
          pinned: false,
          visitedAt: world.clock.now(),
        }),
      lookup: async () => ({ kind: 'room', createdAt: createdAt + 1, name: null, access: 'open' }),
    })
    expect(ann.byId('status').dataset['status']).toBe('changed-hands')
    expect(ann.byId('status-screen').textContent).toContain('Mar 5, 2026')
    expect(ann.byId('to-rooms').getAttribute('href')).toBe('/room')
    expect(ann.sockets).toHaveLength(0)
    await ann.click(ann.byId('accept-new-room'))
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.sockets).toHaveLength(1)
    expect(ann.env.store.recent.list()).toEqual([
      expect.objectContaining({ createdAt: createdAt + 1, code: null }),
    ])
    await ann.unmount()
  })
})
