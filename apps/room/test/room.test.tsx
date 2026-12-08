/**
 * The plain room end to end in a DOM (docs/v9/ARCHITECTURE.md, Testing): two seats of the real runtime in two apps,
 * one vote each, a reveal, and the language switched in place. The test ids are the ones of e2e/TESTIDS.md.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { PROTOCOL_VERSION } from '@fpp/room-core/types'
import type { View } from '@fpp/room-core/types'
import type { RoomContextValue } from '../src/shell/room-context.tsx'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from './dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('./harness.tsx')
const { UMAMI } = await import('@fpp/telemetry/umami')
const { ATTR } = await import('@fpp/telemetry/names')
const { readLogs } = await import('@fpp/telemetry/otlp')
const { parseDeck, parseSlug } = await import('@fpp/room-core/types')
const { FEATURES } = await import('../src/shell/registry.ts')
const { defineFeature } = await import('../src/shell/feature.ts')
const { useRoomContext } = await import('../src/shell/room-context.tsx')
const { captureGlobalErrors } = await import('../src/features/errors/capture.ts')

const seededHistory = (await import('./insights-history.json', { with: { type: 'json' } })).default
import { oneSessionHistory } from './one-session.ts'

const created = async () => ({ status: 201, json: async () => ({ slug: ADDRESS }) })
const refused = async () => ({ status: 400, json: async () => ({}) })
const tooLong = async () => ({ status: 422, json: async () => ({}) })
const saved = async () => ({ status: 200, json: async () => ({}) })

beforeAll(registerDom)
afterAll(unregisterDom)

/** An element of a sheet or a popover, which render outside the seat's container. */
const anywhere = (id: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (element === null) throw new Error(`no element ${id} in the document`)
  return element
}
const linkOf = (seat: { readonly byId: (id: string) => HTMLElement }) =>
  (seat.byId('invite-link') as HTMLInputElement).value

test('two seats join by link, vote, and see every value only after the reveal', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.1' })
  // A device without a name asks for one first.
  await ann.type(ann.byId('name-input'), 'Ann')
  await ann.submit(ann.byId('join-room'))
  expect(ann.byId('status').dataset['status']).toBe('live')

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.2', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('live')
  expect(
    ann.allById('seat').map((seat) => seat.querySelector('[data-testid="seat-name"]')?.textContent),
  ).toEqual(['Ann', 'Ben'])

  await ann.click(ann.allById('card').find((card) => card.dataset['card'] === '5')!)
  await ben.click(ben.allById('card').find((card) => card.dataset['card'] === '8')!)
  const votes = (seat: typeof ann) => seat.allById('seat-vote').map((vote) => vote.textContent)
  // Before the reveal each seat knows who voted and nothing else: no value on the other seat's page.
  expect(votes(ben)).toEqual(['voted', 'voted'])
  expect(ben.byId('round').dataset['state']).toBe('voting')

  await ann.click(ann.byId('reveal'))
  expect(ann.byId('round').dataset['state']).toBe('revealed')
  expect(votes(ann)).toEqual(['5', '8'])
  expect(votes(ben)).toEqual(['5', '8'])
  expect(ben.allById('result-card').map((card) => card.dataset['card'])).toEqual(['5', '8'])

  await ann.click(ann.allById('final-value').find((card) => card.dataset['card'] === '5')!)
  expect(ben.byId('final-value-result').dataset['card']).toBe('5')
  await ann.unmount()
  await ben.unmount()
})

test('a deliberate leave shows no notice and no seat given up: the room goes to /room', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.4', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.5', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('live')
  await flush(async () => ben.byId('leave').click())
  await world.advance(500)
  expect(ben.address()).toBe('/room')
  expect(ben.maybeById('notice')).toBeNull()
  expect(ben.text()).not.toContain('The room did not accept that')
  expect(ben.text()).not.toContain('while you were away')
  await ann.unmount()
  await ben.unmount()
})

test('the language switches in place, English to German and back, and is remembered', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room', ip: '192.0.2.3' })
  const button = ann.byId('start')
  expect(button.textContent).toBe('Start planning')
  expect(document.documentElement.lang).toBe('en')

  await ann.choose(ann.byId('language'), 'de')
  // The same element, now in German: no reload, no new page.
  expect(ann.byId('start')).toBe(button)
  expect(button.textContent).toBe('Planung starten')
  expect(document.documentElement.lang).toBe('de')
  expect(ann.env.store.prefs.get().language).toBe('de')

  await ann.choose(ann.byId('language'), 'en')
  expect(button.textContent).toBe('Start planning')
  await ann.unmount()
})

test('an invite link carries the password in its fragment; without it the room asks once', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.4',
    profile: 'Ann',
    hash: encodeURIComponent('blue sky'),
  })
  expect(ann.byId('status').dataset['status']).toBe('live')
  expect(linkOf(ann)).toBe(`http://test.example/room/${ADDRESS}#blue%20sky`)
  expect(ann.byId('access-code').textContent).toBe('blue sky')

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.5', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('locked')
  expect(ben.maybeById('code-refused')).toBeNull()
  expect(ben.maybeById('invite')).toBeNull()
  await ben.type(ben.byId('code-input'), 'nope')
  await ben.submit(ben.byId('code-submit'))
  expect(ben.byId('code-refused').textContent).toBe(
    'That password is not right. Check it and try again.',
  )
  expect(ben.container.textContent).not.toContain('Test room')
  expect(ben.container.textContent).not.toContain('Ann')
  await ben.type(ben.byId('code-input'), 'Blue Sky')
  await ben.submit(ben.byId('code-submit'))
  expect(ben.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
  await ben.unmount()
})

test('a fragment with a broken escape is no password: the room shows the field', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.50',
    profile: 'Ann',
    hash: 'blue%E0%A4%A',
  })
  expect(ann.byId('status').dataset['status']).toBe('locked')
  expect(ann.byId('code-input')).toBeDefined()
  expect(ann.maybeById('code-refused')).toBeNull()
  await ann.unmount()
})

test('after five wrong passwords the locked screen says when to try again', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.51',
    profile: 'Ann',
  })
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    await ann.type(ann.byId('code-input'), `wrong ${attempt}`)
    await ann.submit(ann.byId('code-submit'))
  }
  expect(ann.byId('code-paused').textContent).toMatch(/Try again in \d+ seconds/)
  expect(ann.maybeById('code-refused')).toBeNull()
  expect((ann.byId('code-submit') as HTMLButtonElement).disabled).toBe(true)
  for (let second = 0; second < 61; second += 1) await world.advance(1_000)
  expect(ann.maybeById('code-paused')).toBeNull()
  await ann.type(ann.byId('code-input'), 'blue sky')
  await ann.submit(ann.byId('code-submit'))
  expect(ann.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
})

test('a pause other people started says so, even for the right password', async () => {
  const world = createWorld({ code: 'blue sky' })
  const seats = []
  for (const [index, ip] of ['192.0.2.60', '192.0.2.61'].entries()) {
    const seat = await openSeat(world, { path: `/room/${ADDRESS}`, ip, profile: `P${index}` })
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await seat.type(seat.byId('code-input'), `wrong ${attempt}`)
      await seat.submit(seat.byId('code-submit'))
    }
    seats.push(seat)
  }
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.62',
    profile: 'Ann',
    hash: encodeURIComponent('blue sky'),
  })
  expect(ann.byId('code-paused').textContent).toMatch(/Try again in \d+ seconds/)
  expect(ann.maybeById('code-refused')).toBeNull()
  for (const seat of [...seats, ann]) await seat.unmount()
})

test('Invite copies the link at once and says so; alone, the invitation is at the centre of the table', async () => {
  const world = createWorld()
  const shared: string[] = []
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.52',
    profile: 'Ann',
    share: async ({ url }) => void shared.push(url),
  })
  const link = `http://test.example/room/${ADDRESS}`
  expect(ann.byId('invite-center')).toBeDefined()
  expect(linkOf(ann)).toBe(link)

  await ann.click(ann.byId('invite'))
  expect(ann.copied).toEqual([link])
  expect(anywhere('invite-outcome').dataset['outcome']).toBe('copied')
  expect(anywhere('invite-panel').querySelector<HTMLInputElement>('input')?.value).toBe(link)
  expect(anywhere('invite-panel').querySelector('[data-testid="access-code"]')).toBeNull()
  await ann.click(anywhere('invite-share'))
  expect(shared).toEqual([link])

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.53', profile: 'Ben' })
  expect(ann.maybeById('invite-center')).toBeNull()
  expect(ben.maybeById('invite-center')).toBeNull()
  // Ben closes the tab: once the held seat is `gone`, Ann sits alone again.
  await ben.unmount()
  for (let step = 0; step < 14; step += 1) await world.advance(10_000)
  expect(ann.maybeById('invite-center')).not.toBeNull()
  await ann.unmount()
})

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

test('locking and booking a name go to the API with the seat secret', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.7',
    profile: 'Ann',
    fetch: saved,
  })
  await ann.click(ann.byId('open-settings'))
  await ann.type(anywhere('book-name'), 'team-alpha')
  await ann.submit(anywhere('book-name-submit'))
  await ann.click(anywhere('lock-generated'))
  await ann.click(anywhere('sign-out'))
  await ann.type(anywhere('lock-code'), '  blue sky  ')
  await ann.submit(anywhere('lock-typed'))
  const token = ann.env.store.seat.get(ADDRESS)
  expect(token).not.toBeNull()
  expect(ann.requests.map(({ url, method, body }) => ({ url, method, body }))).toEqual([
    {
      url: `http://test.example/api/rooms/${ADDRESS}/name`,
      method: 'PUT',
      body: { name: 'team-alpha' },
    },
    {
      url: `http://test.example/api/rooms/${ADDRESS}/access`,
      method: 'PUT',
      body: { access: 'locked', signOut: false },
    },
    {
      url: `http://test.example/api/rooms/${ADDRESS}/access`,
      method: 'PUT',
      body: { access: 'locked', signOut: true, code: 'blue sky' },
    },
  ])
  expect(
    ann.requests.every((request) => request.headers['authorization'] === `Bearer ${token}`),
  ).toBe(true)
  expect(anywhere('access-outcome').dataset['outcome']).toBe('saved')
  await ann.unmount()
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
  await ben.type(anywhere('book-name'), 'team-beta')
  await ben.submit(anywhere('book-name-submit'))
  expect(ben.requests.map(({ url, method }) => ({ url, method }))).toEqual([
    { url: `http://test.example/api/rooms/${ADDRESS}/name`, method: 'PUT' },
  ])
  expect(anywhere('access-outcome').dataset['outcome']).toBe('saved')
  await ben.unmount()
})

test('topics are pasted, renamed, moved and removed; a seat becomes a spectator and another is removed', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.8', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.9', profile: 'Ben' })
  const names = () => ann.allById('topic-name').map((name) => name.textContent)

  await ann.type(ann.byId('topic-paste'), 'Login page\nSearch\nExport')
  await ann.submit(ann.byId('topic-add'))
  expect(names()).toEqual(['Untitled topic', 'Login page', 'Search', 'Export'])
  // One topic's editor is open at a time, by its place in the list.
  const edit = (place: number) => ann.click(ann.allById('topic-edit')[place]!)
  await edit(1)
  await ann.click(ann.byId('topic-down'))
  expect(names()).toEqual(['Untitled topic', 'Search', 'Login page', 'Export'])
  await edit(3)
  await ann.type(ann.byId('topic-title'), 'Export to CSV')
  await ann.submit(ann.byId('topic-rename'))
  await edit(1)
  await ann.click(ann.byId('topic-remove'))
  expect(names()).toEqual(['Untitled topic', 'Login page', 'Export to CSV'])
  expect(ben.allById('topic-name').map((name) => name.textContent)).toEqual(names())

  await ann.click(ann.allById('topic-activate')[0]!)
  expect(ann.byId('round-topic').textContent).toBe('Login page')

  await ben.click(ben.byId('role-toggle'))
  expect(ann.allById('seat-role').map((role) => role.textContent)).toEqual(['player', 'spectator'])
  expect(ben.maybeById('card')).toBeNull()
  await ann.click(ann.byId('kick'))
  await ann.click(found('kick-confirm')!)
  expect(ben.byId('status').dataset['status']).toBe('kicked')
  await ann.unmount()
  await ben.unmount()
})

test('a kick waits for the kicker to confirm; cancel sends nothing, and the removed may take a seat again', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.10', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.11', profile: 'Ben' })
  await ann.click(ann.byId('kick'))
  expect(found('kick-dialog')?.textContent).toContain('Remove Ben from the room?')
  await ann.click(found('kick-cancel')!)
  expect(found('kick-dialog')).toBeNull()
  expect(ben.byId('status').dataset['status']).toBe('live')
  await ann.click(ann.byId('kick'))
  await ann.click(found('kick-confirm')!)
  expect(ben.byId('status').dataset['status']).toBe('kicked')
  await ben.click(ben.byId('rejoin'))
  expect(ben.byId('status').dataset['status']).toBe('live')
  expect(ann.allById('seat')).toHaveLength(2)
  await ann.unmount()
  await ben.unmount()
})

test('a refused password and a refused name say different things; an unknown page offers the way back', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.10',
    profile: 'Ann',
    fetch: refused,
  })
  await ann.click(ann.byId('open-settings'))
  await ann.type(anywhere('book-name'), 'team-alpha')
  await ann.submit(anywhere('book-name-submit'))
  expect(anywhere('access-outcome').dataset['outcome']).toBe('invalid-name')
  await ann.type(anywhere('lock-code'), 'a')
  await ann.submit(anywhere('lock-typed'))
  const lockOutcome = anywhere('settings-sheet').querySelector<HTMLElement>(
    '[data-testid="access-outcome"]',
  )
  expect(lockOutcome?.dataset['outcome']).toBe('invalid-code')
  await ann.navigate('/room/a/b/c')
  expect(ann.byId('back-to-rooms')).toBeDefined()
  expect(document.title).toBe('This page does not exist')
  await ann.unmount()
})

test('every page sets its tab title from a message', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room', ip: '192.0.2.11', profile: 'Ann' })
  expect(document.title).toBe('Free Planning Poker')
  await ann.choose(ann.byId('language'), 'de')
  await ann.navigate('/room')
  expect(document.title).toBe('Free Planning Poker')
  await ann.choose(ann.byId('language'), 'en')
  const pending = new Promise<never>(() => {})
  const waiting = await openSeat(world, {
    path: '/room/new',
    ip: '192.0.2.12',
    fetch: () => pending,
  })
  expect(document.title).toBe('Creating your room…')
  await waiting.unmount()
  const room = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.13', profile: 'Ben' })
  expect(document.title).toBe('Test room')
  await room.unmount()
  await ann.unmount()
})

test('a value the route rejects for its length is the same answer as one the rule rejects', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.14',
    profile: 'Ann',
    fetch: tooLong,
  })
  await ann.click(ann.byId('open-settings'))
  await ann.type(anywhere('lock-code'), 'x'.repeat(300))
  await ann.submit(anywhere('lock-typed'))
  expect(anywhere('access-outcome').dataset['outcome']).toBe('invalid-code')
  await ann.unmount()
})

test('a basalt-ui part renders in the plain room: the error screen names itself and offers a retry', async () => {
  const [
    { act },
    { createRoot },
    { I18nProvider },
    router,
    { RouteError },
    { BasaltRoot },
    { i18n },
  ] = await Promise.all([
    import('react'),
    import('react-dom/client'),
    import('@lingui/react'),
    import('@tanstack/react-router'),
    import('../src/components/route-error.tsx'),
    import('../src/basalt-root.tsx'),
    import('../src/i18n.ts'),
  ])
  await act(async () => {
    i18n.load('en', {})
    i18n.activate('en')
  })
  const broken = router.createRootRoute({
    component: () => {
      throw new Error('a route that fails')
    },
  })
  const tree = router.createRouter({
    routeTree: broken,
    history: router.createMemoryHistory({ initialEntries: ['/'] }),
    defaultErrorComponent: RouteError,
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const quiet = spyOn(console, 'error').mockImplementation(() => {})
  try {
    await act(async () => {
      root.render(
        <I18nProvider i18n={i18n}>
          <BasaltRoot>
            <router.RouterProvider router={tree} />
          </BasaltRoot>
        </I18nProvider>,
      )
    })
    expect(container.textContent).toContain('Something went wrong')
    // basalt-ui's page bar names the screen once, its empty state carries the retry; both are found by data-slot, never by class.
    expect(container.querySelector('[data-slot="page-bar"] h1')?.textContent).toBe(
      'Something went wrong',
    )
    expect(container.querySelector('[data-slot="empty-state-action"]')?.textContent).toBe(
      'Try again',
    )
  } finally {
    quiet.mockRestore()
    await act(async () => root.unmount())
    container.remove()
  }
})

/** Every element with this id in the document: a sheet and the palette render outside the seat's container. */
const inDocument = (id: string) => document.querySelectorAll(`[data-testid="${id}"]`).length

describe('the room shell and its registry', () => {
  test('a feature of one directory and one line shows its header item, panel, settings section, dock, table center, page, screen and command; without the line, none', async () => {
    const [{ featuresOf }, app, sample] = await Promise.all([
      import('../src/shell/registry.ts'),
      import('../src/features/index.ts'),
      import('./sample-features/index.ts'),
    ])
    const seen = async (registered: boolean) => {
      const world = createWorld()
      const features = featuresOf(registered ? { ...app, ...sample } : { ...app })
      const options = { path: `/room/${ADDRESS}`, features }
      const ann = await openSeat(world, { ...options, ip: '203.0.113.1', profile: 'Ann' })
      const ben = await openSeat(world, { ...options, ip: '203.0.113.2', profile: 'Ben' })
      const shown = {
        header: ann.maybeById('sample-header') !== null,
        panel: ann.maybeById('sample-panel') !== null,
        dock: ann.maybeById('sample-dock') !== null,
        center: ann.maybeById('sample-center') !== null,
        section: false,
        command: false,
        screen: false,
        page: false,
      }
      await ann.click(ann.byId('open-settings'))
      shown.section = inDocument('sample-section') > 0
      await flush(async () => {
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
        )
      })
      await ann.click(ann.byId('room-menu'))
      const palette = document.querySelector<HTMLElement>('[data-testid="open-palette"]')
      if (palette !== null) await ann.click(palette)
      shown.command = document.body.textContent?.includes('Ping the sample') ?? false
      await ben.click(
        ben.allById('kick').find((button) => button.closest('[data-self="false"]') !== null)!,
      )
      await ben.click(found('kick-confirm')!)
      shown.screen = ann.maybeById('sample-screen') !== null
      await ben.navigate(`/room/${ADDRESS}/sample`)
      shown.page = ben.maybeById('sample-page') !== null
      await ann.unmount()
      await ben.unmount()
      return shown
    }
    expect(await seen(true)).toEqual({
      header: true,
      panel: true,
      dock: true,
      center: true,
      section: true,
      command: true,
      screen: true,
      page: true,
    })
    expect(await seen(false)).toEqual({
      header: false,
      panel: false,
      dock: false,
      center: false,
      section: false,
      command: false,
      screen: false,
      page: false,
    })
  })

  test('a part that does not load leaves the table, says so once and offers a reload', async () => {
    const [{ deferred, loadDeferred }, { featuresOf }, app] = await Promise.all([
      import('../src/shell/deferred.tsx'),
      import('../src/shell/registry.ts'),
      import('../src/features/index.ts'),
    ])
    let broken = true
    const Section = deferred(
      () =>
        broken
          ? Promise.reject(new Error('the chunk is gone'))
          : Promise.resolve({ Late: () => <p data-testid="late">{null}</p> }),
      'Late',
    )
    const late = {
      id: 'late',
      settings: { title: { id: 'late.title', message: 'Late' }, order: 99, Section },
    }
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.1',
      profile: 'Ann',
      features: featuresOf({ ...app, late }),
    })
    expect(ann.allById('part-failed').length).toBe(1)
    expect(ann.byId('table')).toBeTruthy()
    expect(ann.byId('part-reload')).toBeTruthy()
    // The section's place, mounted while its part is missing.
    await ann.click(ann.byId('open-settings'))
    expect(inDocument('late')).toBe(0)
    // Whoever asks again gets it, and the line goes: this also leaves no failure behind for the tests after.
    broken = false
    await flush(async () => {
      await loadDeferred()
    })
    expect(ann.maybeById('part-failed')).toBeNull()
    expect(inDocument('late')).toBe(1)
    await ann.unmount()
  })

  test('two features that claim one status screen do not load', async () => {
    const [{ featuresOf }, sample] = await Promise.all([
      import('../src/shell/registry.ts'),
      import('./sample-features/index.ts'),
    ])
    const twin = { ...sample.sample, id: 'twin' }
    expect(() => featuresOf({ ...sample, twin })).toThrow(
      'the screen of status kicked is claimed by the features sample and twin',
    )
  })

  test("the tab title follows the room's display name", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.3',
      profile: 'Ann',
    })
    expect(document.title).toBe('Test room')
    await ann.click(ann.byId('open-settings'))
    await ann.type(anywhere('room-title'), 'Sprint 42')
    await ann.submit(anywhere('room-title-save'))
    expect(document.title).toBe('Sprint 42')
    expect(ann.container.querySelector('h1')?.textContent).toBe('Sprint 42')
    await ann.unmount()
  })

  test('a device without a name joins with the suggestion, and a returning name takes its lost seat back', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.4',
      profile: 'Ann',
    })
    const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.5' })
    const suggested = (ben.byId('name-input') as HTMLInputElement).value
    expect(suggested).toMatch(/^Guest \d\d$/)
    await ben.submit(ben.byId('join-room'))
    expect(ann.allById('seat-name').map((name) => name.textContent)).toEqual(['Ann', suggested])
    const index = ann.allById('seat').at(-1)?.dataset['seat']
    await ben.unmount()
    // Ben's device lost its secret; Ben comes back on another one with the same name.
    await world.advance(5_000)
    const again = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.6' })
    await again.type(again.byId('name-input'), suggested)
    await again.submit(again.byId('join-room'))
    expect(again.byId('status').dataset['status']).toBe('live')
    expect(
      again.container
        .querySelector('[data-testid="seat"][data-self="true"]')
        ?.getAttribute('data-seat'),
    ).toBe(index)
    expect(ann.allById('seat')).toHaveLength(2)
    await again.unmount()
    await ann.unmount()
  })
})

const found = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
/** A key where the focus is, as a browser sends it. Every app of the page hears it: key tests open one seat. */
const press = async (world: ReturnType<typeof createWorld>, key: string) => {
  const code = /^\d$/.test(key) ? `Digit${key}` : key.length === 1 ? `Key${key.toUpperCase()}` : key
  await flush(async () => {
    const target = document.activeElement ?? document.body
    target.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true }))
    target.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true }))
  })
  await world.advance(500)
}

describe('numbers and names (docs/v9/ARCHITECTURE.md, Room model; invariant 17)', () => {
  test("another seat's display name reaches an untouched field and never overwrites what is typed", async () => {
    const world = createWorld()
    const path = `/room/${ADDRESS}`
    const ann = await openSeat(world, { path, ip: '203.0.113.24', profile: 'Ann' })
    const ben = await openSeat(world, { path, ip: '203.0.113.25', profile: 'Ben' })
    await ann.click(ann.byId('open-settings'))
    // Both sheets render in the document, in the order they were opened.
    await ben.click(ben.byId('open-settings'))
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
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.26',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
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

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  type Tab = Awaited<ReturnType<typeof openSeat>>
  const table = async (names: readonly string[], block: number) => {
    const world = createWorld()
    const seats: Tab[] = []
    for (const [index, name] of names.entries())
      seats.push(
        await openSeat(world, {
          path: `/room/${ADDRESS}`,
          ip: `198.18.${block}.${index + 1}`,
          profile: name,
        }),
      )
    const close = async () => {
      for (const seat of seats) await seat.unmount()
    }
    return { world, seats, close }
  }
  const cardOf = (seat: Tab, label: string) =>
    seat.allById('card').find((element) => element.dataset['card'] === label)!
  const pressed = (seat: Tab) =>
    seat
      .allById('card')
      .filter((element) => element.getAttribute('aria-pressed') === 'true')
      .map((element) => element.dataset['card'])
  const stateOf = (seat: Tab) => seat.byId('round').dataset['state']
  /** The room's settings sit in the sheet: opened, changed and closed again, so the keys reach the table. */
  const inSettings = async (
    world: ReturnType<typeof createWorld>,
    seat: Tab,
    change: () => Promise<void>,
  ) => {
    await seat.click(seat.byId('open-settings'))
    await change()
    await press(world, 'Escape')
  }
  test('after 20 s the bar names who is still thinking, and a poke reaches that seat as a notice, one per 2 s', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben', 'Cleo'], 1)
    const [ann, ben, cleo] = seats as [Tab, Tab, Tab]
    await ann.click(cardOf(ann, '5'))
    expect(ann.maybeById('missing')).toBeNull()
    expect(ann.byId('vote-meter').textContent).toContain('1 of 3 voted')
    await world.advance(20_000)
    const missing = (seat: Tab) =>
      seat.allById('missing-seat').map((item) => item.textContent?.trim())
    expect(missing(ann)).toEqual(['Ben', 'Cleo'])
    expect(missing(ben)).toEqual(['You', 'Cleo'])

    const pokes = () => ann.allById('poke') as HTMLButtonElement[]
    const resting = () => pokes().map((button) => button.getAttribute('aria-disabled') === 'true')
    await ann.click(pokes()[0]!)
    expect(ben.byId('room-notice').textContent).toBe('Ann is waiting for your card')
    expect(cleo.maybeById('room-notice')).toBeNull()
    // The poke lands on the poked person's table alone.
    expect(ben.byId('table').textContent).toContain('👉')
    expect(ann.byId('table').textContent).not.toContain('👉')
    expect(cleo.byId('table').textContent).not.toContain('👉')
    expect(resting()).toEqual([true, true])
    await world.advance(2_000)
    expect(resting()).toEqual([false, false])
    await world.advance(6_000)
    expect(ben.maybeById('room-notice')).toBeNull()
    await close()
  })

  test("a reaction thrown from the table lands on every seat's table, and none is offered once the room turns them off", async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    const thrower = (seat: Tab) =>
      [...seat.byId('table').querySelectorAll('button')].find(
        (button) => button.getAttribute('aria-label') === 'Throw 🎉',
      )
    const party = (seat: Tab) => (seat.byId('table').textContent ?? '').split('🎉').length - 1
    const before = party(ben)
    await ann.click(thrower(ann)!)
    expect(party(ben)).toBe(before + 1)
    expect(party(ann)).toBe(before + 1)

    await inSettings(world, ann, () => ann.click(found('setting-reactions')!))
    expect(thrower(ann)).toBeUndefined()
    expect(thrower(ben)).toBeUndefined()
    await close()
  })

  test('a reveal with a seat still thinking asks first, again after a refusal; with every card in it reveals at once', async () => {
    const { seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    expect((ann.byId('reveal') as HTMLButtonElement).disabled).toBe(true)
    await ann.click(cardOf(ann, '5'))

    await ann.click(ann.byId('reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    expect(stateOf(ann)).toBe('voting')

    // The table's centre offers the next step too, through the same confirmation, and Reset starts the round again.
    await ann.click(ann.byId('centre-reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    await ann.click(ann.byId('centre-reset'))
    expect(pressed(ann)).toEqual([])
    expect((ann.byId('centre-reveal') as HTMLButtonElement).disabled).toBe(true)
    await ann.click(cardOf(ann, '5'))
    await ann.click(ann.byId('reveal'))
    expect(stateOf(ann)).toBe('voting')
    await ann.click(found('reveal-confirm')!)
    expect(stateOf(ann)).toBe('revealed')
    expect(ben.byId('announcer').textContent?.trim()).toBe('Cards revealed. Everyone played 5.')

    // A unanimous reveal decided the topic, so there is nothing to vote on again.
    expect(ann.maybeById('revote')).toBeNull()
    expect(ann.maybeById('centre-revote')).toBeNull()
    expect(ann.maybeById('centre-reset')).toBeNull()
    await ann.click(ann.byId('centre-next'))
    await ann.click(cardOf(ann, '3'))
    expect(ben.byId('announcer').textContent?.trim()).toBe('1 of 2 voted')
    await ben.click(cardOf(ben, '8'))
    await ben.click(ben.byId('reveal'))
    expect(found('confirm-reveal')).toBeNull()
    expect(stateOf(ben)).toBe('revealed')
    expect(ann.byId('announcer').textContent?.trim()).toBe('Cards revealed. Spread from 3 to 8.')
    await ann.click(ann.byId('next-topic'))
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, '?'))
    await ben.click(ben.byId('reveal'))
    expect(ann.byId('announcer').textContent?.trim()).toBe('Cards revealed. Every estimate is 5.')
    await close()
  })

  test('digits vote by position in the deck, 0 the tenth, never from a text field; Enter reveals, but not from a control', async () => {
    const { world, seats, close } = await table(['Ann'], 3)
    const [ann] = seats as [Tab]
    await press(world, '3')
    expect(pressed(ann)).toEqual(['3'])
    await press(world, 'x')
    expect(pressed(ann)).toEqual([])

    await inSettings(world, ann, () => ann.choose(found('setting-deck')!, 't-shirt'))
    expect(found('settings-sheet')).toBeNull()
    await press(world, '3')
    expect(pressed(ann)).toEqual(['M'])
    await press(world, '9')
    expect(pressed(ann)).toEqual(['M'])
    await press(world, 'x')

    await inSettings(world, ann, () => ann.choose(found('setting-deck')!, 'modified-fibonacci'))
    await press(world, '0')
    expect(pressed(ann)).toEqual(['40'])
    const field = ann.byId('rename-input') as HTMLInputElement
    field.focus()
    await press(world, '3')
    await press(world, 'Enter')
    expect(pressed(ann)).toEqual(['40'])
    expect(stateOf(ann)).toBe('voting')

    // A switch keeps only Space for itself: Enter on it must still not reveal.
    await inSettings(world, ann, async () => {
      found('auto-reveal')!.focus()
      await press(world, 'Enter')
    })
    expect(stateOf(ann)).toBe('voting')
    cardOf(ann, '40').focus()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('voting')
    ;(document.activeElement as HTMLElement).blur()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'n')
    expect(stateOf(ann)).toBe('voting')
    await close()
  })

  test('the topic is edited in place: Enter saves, Escape gives up', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 4)
    const [ann, ben] = seats as [Tab, Tab]
    expect(ann.byId('round-topic').textContent).toBe('Untitled topic')
    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Checkout')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Never mind')
    await flush(async () => {
      ann
        .byId('round-topic-input')
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
        )
    })
    await world.advance(500)
    expect(ann.maybeById('round-topic-input')).toBeNull()
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    // A field left untouched does not write its old title over a rename made meanwhile.
    await ann.click(ann.byId('round-topic'))
    await ben.click(ben.byId('topic-edit'))
    await ben.type(ben.byId('topic-title'), 'Payment')
    await ben.submit(ben.byId('topic-rename'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await close()
  })

  test('the timer at zero changes nothing with auto reveal off, and starts the countdown with it on', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 5)
    const [ann, ben] = seats as [Tab, Tab]
    await inSettings(world, ann, () => ann.choose(found('setting-timer')!, '30'))
    // The timer runs from the next round on.
    const nextRound = async () => {
      await ann.click(cardOf(ann, '5'))
      await ann.click(ann.byId('reveal'))
      await ann.click(found('reveal-confirm')!)
      await ann.click(ann.byId('next-topic'))
      await ann.click(cardOf(ann, '3'))
    }
    await nextRound()
    expect(ben.byId('timer').textContent).toContain('left')
    await world.advance(31_000)
    expect(ben.byId('timer').textContent).toBe('Time is up')
    expect(ben.maybeById('countdown')).toBeNull()
    expect(stateOf(ben)).toBe('voting')

    // The wait before an automatic reveal is set once auto reveal is on.
    await inSettings(world, ann, async () => {
      await ann.click(found('auto-reveal')!)
      await ann.choose(found('setting-countdown')!, '10')
    })
    expect(ben.maybeById('countdown')).toBeNull()
    await nextRound()
    await world.advance(31_000)
    expect(ben.byId('countdown').textContent).toContain('Revealing in')
    expect(ben.byId('elapsed').textContent).toContain('00:30')
    await ben.click(ben.byId('cancel-reveal'))
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await close()
  })
})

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
  /** The simulated time of each call, from the clock of the world a test sets in `now`. */
  const times: number[] = []
  let now: (() => number) | null = null
  const host = globalThis as { umami?: unknown }

  beforeEach(() => {
    calls.length = 0
    times.length = 0
    now = null
    host.umami = {
      track: (event: string, data: Record<string, unknown>) => {
        calls.push([event, data])
        times.push(now?.() ?? 0)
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

  test('a created, joined, voted, revealed and decided room sends the funnel and no marker', async () => {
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
    await ann.type(ann.byId('topic-paste'), TOPIC)
    await ann.submit(ann.byId('topic-add'))

    const card = (seat: typeof ann, label: string) =>
      seat.allById('card').find((element) => element.dataset['card'] === label)!
    await ann.click(card(ann, VOTES[0]!))
    await ann.click(card(ann, '5'))
    await ben.click(card(ben, VOTES[1]!))
    await ann.click(ann.byId('reveal'))
    await ann.click(
      ann.allById('final-value').find((element) => element.dataset['card'] === VOTES[0])!,
    )

    expect(calls).toEqual([
      ['room_created', { activity: 'poker' }],
      ['room_joined', { activity: 'poker', seats: '1' }],
      ['room_joined', { activity: 'poker', seats: '2-4' }],
      ['vote_cast', { activity: 'poker' }],
      ['vote_cast', { activity: 'poker' }],
      ['round_revealed', { activity: 'poker', votes: '2-4', consensus: false }],
      ['topic_decided', { activity: 'poker', how: 'settled' }],
    ])
    expectRegistered()
    const sent = JSON.stringify(calls)
    for (const marker of MARKERS) expect(sent).not.toContain(marker)
    await ann.unmount()
    await ben.unmount()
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
      await ann.type(anywhere('lock-code'), MARKER)
      await ann.submit(anywhere('lock-typed'))

      // A copy is an event; a password changed on a locked room is not another locking.
      expect(calls.map(([event]) => event)).toContain('invite_copied')
      expect(calls.map(([event]) => event)).not.toContain('room_locked')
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

  test('locking an open room sends room_locked with the activity alone', async () => {
    const world = createWorld({ slug: SLUG })
    const ann = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.8',
      profile: NAMES[0]!,
      fetch: saved,
    })
    await ann.click(ann.byId('open-settings'))
    await ann.type(anywhere('lock-code'), CODE)
    await ann.submit(anywhere('lock-typed'))
    expect(calls.filter(([event]) => event === 'room_locked')).toEqual([
      ['room_locked', { activity: 'poker' }],
    ])
    expectRegistered()
    await ann.unmount()
  })

  test('a unanimous reveal sends the reveal and, later, the decision', async () => {
    const world = createWorld({ slug: SLUG })
    now = world.clock.now
    const ann = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.3',
      profile: NAMES[0]!,
    })
    const ben = await openSeat(world, {
      path: `/room/${SLUG}`,
      ip: '198.51.100.4',
      profile: NAMES[1]!,
    })
    const card = (seat: typeof ann) =>
      seat.allById('card').find((element) => element.dataset['card'] === '5')!
    await ann.click(card(ann))
    await ben.click(card(ben))
    await ann.click(ann.byId('reveal'))

    expect(calls.map(([event, data]) => [event, data['how'] ?? data['consensus']])).toEqual([
      ['room_joined', undefined],
      ['room_joined', undefined],
      ['vote_cast', undefined],
      ['vote_cast', undefined],
      ['round_revealed', true],
      ['topic_decided', 'unanimous'],
    ])
    // Sent in the same tick the two reach Umami in either order, and the funnel reads them in order.
    expect(times.at(-1)! - times.at(-2)!).toBeGreaterThanOrEqual(300)
    expectRegistered()
    await ann.unmount()
    await ben.unmount()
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

const answer = (status: number) => async () => ({ status, json: async () => ({}) })

describe('the feedback panel', () => {
  const path = `/room/${ADDRESS}`

  test('a sent text reaches the API once, with its title and details and neither the address nor a display name', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.40',
      profile: 'Marker Ann',
      fetch: answer(200),
    })
    await ann.type(ann.byId('feedback-title'), 'Tiles overlap')
    await ann.type(ann.byId('feedback-text'), 'Below 360 px')
    await ann.submit(ann.byId('feedback-send'))
    expect(ann.requests).toEqual([
      {
        url: 'http://test.example/api/feedback',
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: {
          title: 'Tiles overlap',
          text: 'Below 360 px',
          version: `protocol ${PROTOCOL_VERSION}`,
          route: '/room',
        },
      },
    ])
    expect(JSON.stringify(ann.requests)).not.toContain('Marker Ann')
    expect(ann.byId('feedback-sent').textContent).toBe('Thank you. Your feedback was sent.')
    expect(ann.maybeById('feedback-form')).toBeNull()
    await ann.unmount()
  })

  test('each refusal shows its own message and keeps the text; a blank title sends nothing', async () => {
    let status = 400
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.41',
      profile: 'Ben',
      fetch: async () => ({ status, json: async () => ({}) }),
    })
    await ann.type(ann.byId('feedback-title'), 'Still here')
    await ann.type(ann.byId('feedback-text'), 'Kept text')
    const messages = new Set<string>()
    for (const [code, outcome] of [
      [400, 'invalid'],
      [429, 'busy'],
      [502, 'failed'],
      [503, 'unavailable'],
    ] as const) {
      status = code
      await ann.submit(ann.byId('feedback-send'))
      const shown = ann.byId('feedback-refused')
      expect(shown.dataset['outcome']).toBe(outcome)
      messages.add(shown.textContent ?? '')
      expect((ann.byId('feedback-title') as HTMLInputElement).value).toBe('Still here')
      expect((ann.byId('feedback-text') as HTMLTextAreaElement).value).toBe('Kept text')
    }
    expect(messages.size).toBe(4)
    expect(ann.requests).toHaveLength(4)
    await ann.type(ann.byId('feedback-title'), '   ')
    await ann.submit(ann.byId('feedback-send'))
    expect(ann.byId('feedback-refused').dataset['outcome']).toBe('untitled')
    expect(ann.requests).toHaveLength(4)
    await ann.unmount()
  })
})

/** A feature whose panel throws once `when` says so, as a bug in a component does. */
const failing = (when: (view: View) => string | undefined) =>
  defineFeature({
    id: 'failing',
    panel: {
      title: { id: 'failing.panel', message: 'Failing' },
      order: 99,
      Panel: () => {
        const { view } = useRoomContext()
        const message = view === null ? undefined : when(view)
        if (message !== undefined) throw new Error(message)
        return null
      },
    },
  })

/** React reports a caught error to the console; the test expects it. */
const quietly = async (run: () => Promise<void>) => {
  const quiet = spyOn(console, 'error').mockImplementation(() => {})
  const warned = spyOn(console, 'warn').mockImplementation(() => {})
  try {
    await run()
  } finally {
    quiet.mockRestore()
    warned.mockRestore()
  }
}

/** The card of this label in a seat's hand. */
const handCard = (seat: { readonly allById: (id: string) => HTMLElement[] }, label: string) =>
  seat.allById('card').find((element) => element.dataset['card'] === label)!

describe('what the browser reports (docs/v9/ARCHITECTURE.md, Measurement; invariant 11)', () => {
  type Seat = Awaited<ReturnType<typeof openSeat>>

  /** The records one tab sent, what waits included. */
  const records = (seat: Seat) => {
    seat.env.telemetry.flush()
    return seat.sent.flatMap((body) => readLogs(body, 0) ?? [])
  }

  test('an error thrown in a component is one record with its component and action', async () => {
    await quietly(async () => {
      const world = createWorld()
      const ann = await openSeat(world, {
        path: `/room/${ADDRESS}`,
        ip: '198.51.100.20',
        profile: 'Ann',
        features: [...FEATURES, failing(() => 'boom')],
      })
      const errors = records(ann).filter((record) => ATTR.COMPONENT in record.attributes)
      expect(errors).toHaveLength(1)
      expect(errors[0]?.attributes).toMatchObject({
        [ATTR.COMPONENT]: 'route',
        [ATTR.ACTION]: 'render',
        [ATTR.EXCEPTION_TYPE]: 'Error',
      })
      await ann.unmount()
    })
  })

  test('live, reconnecting, live is two state records, and the session id is never stored', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '198.51.100.21',
      profile: 'Ann',
    })
    const before = records(ann).length
    await world.cut()
    await world.advance(5_000)
    expect(ann.byId('status').dataset['status']).toBe('reconnecting')
    world.restore()
    await world.advance(60_000)
    expect(ann.byId('status').dataset['status']).toBe('live')

    const changes = records(ann).slice(before)
    expect(
      changes.map((record) => [
        record.severity,
        record.attributes[ATTR.CONNECTION_FROM],
        record.attributes[ATTR.CONNECTION_TO],
        record.attributes[ATTR.CLOSE_CODE],
        record.attributes[ATTR.BUILD],
        record.attributes[ATTR.SEAT_INDEX],
      ]),
    ).toEqual([
      ['low', 'live', 'reconnecting', 1006, 'test', 0],
      ['low', 'reconnecting', 'live', 1006, 'test', 0],
    ])
    const session = changes[0]?.attributes[ATTR.SESSION_ID]
    expect(session).toMatch(/^[0-9a-f-]{36}$/)
    const storages = [
      ann.stored(),
      JSON.stringify(Object.entries(window.localStorage)),
      JSON.stringify(Object.entries(window.sessionStorage)),
    ]
    for (const held of storages) expect(held).not.toContain(String(session))
    await ann.unmount()
  })

  test('a full round sends no display name, slug, room name, vote value, topic or password', async () => {
    const MARK = {
      ann: 'Zq7AnnMark',
      ben: 'Zq7BenMark',
      slug: 'zq7-slugmark',
      room: 'Zq7RoomMark',
      voteA: 'zq7va',
      voteB: 'zq7vb',
      topic: 'Zq7TopicMark',
      code: 'zq7c0d',
    } as const
    const deck = parseDeck({
      id: 'custom',
      cards: [
        { label: MARK.voteA, value: 1 },
        { label: MARK.voteB, value: 2 },
      ],
    })!
    // The message a careless throw would carry: everything the room knows, and the page's address.
    const secrets = (view: View) =>
      `${JSON.stringify(view)} http://test.example/room/${MARK.slug}#${MARK.code}`
    /** A browser's stack of a script in the page itself: its URL holds the slug and the password. */
    const inPage = (message: string) =>
      Object.assign(new Error(message), {
        stack: `Error: ${message}\n    at vote (http://test.example/room/${MARK.slug}?name=${MARK.ann}#${MARK.code}:1:2)`,
      })

    await quietly(async () => {
      const world = createWorld({ slug: MARK.slug, code: MARK.code, name: MARK.room, deck })
      let last = ''
      const features = [
        ...FEATURES,
        failing((view) => {
          const round = view.activity.rounds.find((item) => item.id === view.activity.current)
          if (round?.state !== 'revealed') return undefined
          last = secrets(view)
          return last
        }),
      ]
      const options = { path: `/room/${MARK.slug}`, hash: MARK.code, features }
      const ann = await openSeat(world, { ...options, ip: '198.51.100.22', profile: MARK.ann })
      const ben = await openSeat(world, { ...options, ip: '198.51.100.23', profile: MARK.ben })
      await ann.type(ann.byId('topic-paste'), MARK.topic)
      await ann.submit(ann.byId('topic-add'))
      await world.cut()
      await world.advance(5_000)
      world.restore()
      await world.advance(60_000)
      await ann.click(handCard(ann, MARK.voteA))
      await ben.click(handCard(ben, MARK.voteB))
      await ann.click(ann.byId('reveal'))
      for (const marker of Object.values(MARK)) expect(last).toContain(marker)

      const page = new EventTarget()
      captureGlobalErrors(page, ann.env.telemetry)
      page.dispatchEvent(Object.assign(new Event('error'), { error: inPage(last) }))
      page.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: last }))

      const all = [...records(ann), ...records(ben)]
      const kinds = new Set(all.map((record) => record.attributes[ATTR.ACTION] ?? 'connection'))
      expect([...kinds].map(String).toSorted((a, b) => a.localeCompare(b))).toEqual([
        'connection',
        'error',
        'render',
        'unhandledrejection',
      ])
      expect(JSON.stringify(all)).toContain('/room/:slug:1:2')
      const sent = [...ann.sent, ...ben.sent].join('\n')
      expect(Object.values(MARK).filter((marker) => sent.includes(marker))).toEqual([])
      await ann.unmount()
      await ben.unmount()
    })
  })
})

/** The element with this id in the document: the settings sheet renders outside the seat's container. */
const shown = (id: string): HTMLElement => {
  const element = found(id)
  if (element === null) throw new Error(`no element ${id} in the document`)
  return element
}
const on = (id: string): boolean => shown(id).getAttribute('aria-checked') === 'true'

/** Every piece of visible text of the page, the sheet included, without what no catalogue holds. */
const words = (): string[] => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts = new Set<string>()
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text = node.textContent?.trim() ?? ''
    const parent = node.parentElement
    if (text !== '' && parent?.closest('style, script, option') === null && /\p{L}{2}/u.test(text))
      texts.add(text)
  }
  return [...texts].toSorted()
}

describe('the settings', () => {
  test('sound is off on a new device and on where v1 had it on', async () => {
    const world = createWorld()
    const fresh = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.20',
      profile: 'Ann',
    })
    await fresh.click(fresh.byId('open-settings'))
    expect(on('pref-sound')).toBe(false)
    expect(on('pref-calm')).toBe(false)
    expect(on('pref-haptics')).toBe(true)
    await fresh.unmount()

    const returning = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.21',
      storage: { username: 'Ben', isPlaySound: 'true' },
    })
    await returning.click(returning.byId('open-settings'))
    expect(on('pref-sound')).toBe(true)
    expect(returning.env.store.prefs.get().sound).toBe(true)
    await returning.unmount()
  })

  test('the table receives sound, calm mode, haptics, view and reduced motion as set', async () => {
    const { Table } = await import('../src/table-entry.ts')
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.22',
      profile: 'Ann',
      reducedMotion: false,
    })
    type Fiber = {
      readonly type: unknown
      /** The lazy wrapper for a component loaded on demand, as the table is. */
      readonly elementType: unknown
      readonly memoizedProps: { readonly preferences?: unknown }
      readonly child: Fiber | null
      readonly sibling: Fiber | null
    }
    const find = (fiber: Fiber | null): Fiber | null =>
      fiber === null || fiber.elementType === Table
        ? fiber
        : (find(fiber.child) ?? find(fiber.sibling))
    const received = () => find(ann.root() as Fiber)?.memoizedProps.preferences
    expect(received()).toEqual({
      calm: false,
      reducedMotion: false,
      sound: false,
      haptics: true,
      view: 'auto',
      theme: 'light',
    })
    await ann.click(ann.byId('open-settings'))
    await ann.click(shown('pref-sound'))
    await ann.click(shown('pref-haptics'))
    const grid = [...shown('pref-view').querySelectorAll('button')].find(
      (button) => button.textContent === 'Grid',
    )!
    await ann.click(grid)
    expect(received()).toEqual({
      calm: false,
      reducedMotion: false,
      sound: true,
      haptics: false,
      view: 'grid',
      theme: 'light',
    })
    await ann.click(shown('pref-calm'))
    expect(received()).toMatchObject({ calm: true, reducedMotion: true, sound: true })
    expect(ann.env.store.prefs.get()).toMatchObject({
      calm: true,
      sound: true,
      haptics: false,
      view: 'grid',
    })
    await ann.unmount()
  })

  test('Deutsch changes every string in place; Español is translated and marked beta', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.23',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    const address = ann.address()
    const english = words()
    await ann.choose(shown('language'), 'de')
    const german = words()
    // What reads the same in both: names, words German shares, and the live region, which keeps what it said.
    const SHARED = new Set([
      'Ann',
      'Test room',
      'Vibration',
      'Fibonacci',
      'Name',
      'System',
      'Details (optional)',
      'Connected.',
      // basalt-ui's own words: the harness mounts no BasaltRoot, which loads the language's pack in the app.
      'Drag, or press the up and down arrow keys to move',
      'Drop a file here or',
      'browse',
    ])
    expect(english.filter((word) => german.includes(word) && !SHARED.has(word))).toEqual([])
    expect(german).toContain('Dieser Raum')
    expect(ann.address()).toBe(address)
    expect(document.querySelector('[data-testid="language-beta"]')).toBeNull()

    await ann.choose(shown('language'), 'es')
    expect(shown('language-beta').textContent).toContain('beta')
    expect(shown('language-catalogue').getAttribute('href')).toBe(
      'https://github.com/jkrumm/free-planning-poker/tree/master/packages/i18n/locales',
    )
    expect(shown('language-catalogue').textContent).toContain('es.po')
    expect(words()).toContain('Esta sala')
    expect(ann.address()).toBe(address)
    await ann.choose(shown('language'), 'en')
    await ann.unmount()
  })

  test("a seat sets the room's deck, reveal, timer and reactions, and every seat has them", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.24',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.25',
      profile: 'Ben',
    })
    const hand = (seat: typeof ann) => seat.allById('card').map((card) => card.dataset['card'])
    await ann.click(ann.byId('open-settings'))

    await ann.choose(shown('setting-deck'), 't-shirt')
    expect(hand(ben)).toEqual(['XS', 'S', 'M', 'L', 'XL', 'XXL', '?', '☕'])

    // Picking `custom` changes nothing until its cards are saved.
    await ann.choose(shown('setting-deck'), 'custom')
    // Cards the room did not take stay in the field: here the connection is down while they are saved.
    await world.cut()
    await ann.type(shown('custom-deck'), '1 2 4')
    await ann.submit(shown('custom-deck'))
    expect((shown('custom-deck') as HTMLInputElement).value).toBe('1 2 4')
    world.restore()
    await world.advance(60_000)
    expect(hand(ben)).toContain('XS')
    await ann.type(shown('custom-deck'), '1 one')
    await ann.submit(shown('custom-deck'))
    expect(shown('custom-deck-error').textContent).toContain('one')
    await ann.type(shown('custom-deck'), '4, 1, 2, 8, ?')
    await ann.submit(shown('custom-deck'))
    expect(document.querySelector('[data-testid="custom-deck-error"]')).toBeNull()
    expect(shown('deck-cards').textContent).toBe('1 2 4 8')
    expect(hand(ben)).toEqual(['1', '2', '4', '8', '?', '☕'])

    await ann.click(shown('auto-reveal'))
    await ann.choose(shown('setting-countdown'), '5')
    await ann.choose(shown('setting-timer'), '60')
    await ann.click(shown('setting-reactions'))
    await ben.click(ben.byId('open-settings'))
    const bens = [...document.querySelectorAll<HTMLElement>('[data-testid="settings-room"]')].at(
      -1,
    )!
    const value = (id: string) =>
      bens.querySelector<HTMLSelectElement>(`[data-testid="${id}"]`)!.value
    expect(value('setting-deck')).toBe('custom')
    expect(value('setting-countdown')).toBe('5')
    expect(value('setting-timer')).toBe('60')
    expect(bens.querySelector('[data-testid="auto-reveal"]')?.getAttribute('aria-checked')).toBe(
      'true',
    )
    expect(
      bens.querySelector('[data-testid="setting-reactions"]')?.getAttribute('aria-checked'),
    ).toBe('false')
    await ann.unmount()
    await ben.unmount()
  })

  test('the settings have no avatar: no picture and no new-avatar button', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.31',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    expect(shown('profile-name')).toBeTruthy()
    expect(document.querySelector('[data-testid="avatar-picture"]')).toBeNull()
    expect(document.querySelector('[data-testid="avatar-reroll"]')).toBeNull()
    await ann.unmount()
  })

  test('the people list draws names alone: no seat has a picture', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.32',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.33',
      profile: 'Ben',
    })
    expect(ann.allById('seat-name').map((name) => name.textContent)).toContain('Ben')
    expect(document.querySelectorAll('[data-testid="seat-avatar"]')).toHaveLength(0)
    await ann.unmount()
    await ben.unmount()
  })

  test('the profile renames the seat at once', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.26',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.27',
      profile: 'Ben',
    })
    await ann.click(ann.byId('open-settings'))
    await ann.type(shown('profile-name'), '  Anna  ')
    await ann.submit(shown('profile-name'))
    expect(ben.allById('seat-name').map((name) => name.textContent)).toContain('Anna')
    expect(ann.env.store.profile.get()?.name).toBe('Anna')
    // The people rail's own field holds the new name, so it cannot send the old one back.
    expect((ann.byId('rename-input') as HTMLInputElement).value).toBe('Anna')
    await ann.unmount()
    await ben.unmount()
  })
})

test('a history jump to another room announces no rename: the other room says its own address first', async () => {
  const { AddressSync } = await import('../src/features/address/address-sync.tsx')
  const { RoomContextProvider } = await import('../src/shell/room-context.tsx')
  const { i18n } = await import('../src/i18n.ts')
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

const seatedPair = async (block: number) => {
  const world = createWorld()
  const open = (name: string, host: number) =>
    openSeat(world, { path: `/room/${ADDRESS}`, ip: `198.18.${block}.${host}`, profile: name })
  const ann = await open('Ann', 1)
  const ben = await open('Ben', 2)
  return { world, ann, ben, open }
}

type Pair = Awaited<ReturnType<typeof seatedPair>>['ann']
const voteAs = (seat: Pair, label: string) =>
  seat.click(seat.allById('card').find((card) => card.dataset['card'] === label)!)
const finalsOf = (seat: Pair) => seat.allById('topic-final').map((value) => value.dataset['card'])

describe('the topic queue (docs/v9/UX.md, Decks and facilitation: Topics)', () => {
  type Tab = Awaited<ReturnType<typeof openSeat>>
  const names = (seat: Tab) => seat.allById('topic-name').map((name) => name.textContent)
  const add = async (seat: Tab, text: string) => {
    await seat.type(seat.byId('topic-paste'), text)
    await seat.submit(seat.byId('topic-paste'))
  }
  const key = async (seat: Tab, element: Element, name: string, init: KeyboardEventInit = {}) => {
    await flush(async () => {
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
      )
    })
    await seat.click(document.body)
  }
  /** Chooses a file in the panel's picker, as the system's dialog would. */
  const choose = async (world: ReturnType<typeof createWorld>, seat: Tab, file: File) => {
    const input = seat.byId('topic-csv').querySelector<HTMLInputElement>('input[type="file"]')!
    await flush(async () => {
      Object.defineProperty(input, 'files', { configurable: true, value: [file] })
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await file.text()
    })
    await world.advance(500)
  }

  test('Enter adds what is in the field; Shift and Enter do not', async () => {
    const { ann, ben } = await seatedPair(1)
    await ann.type(ann.byId('topic-paste'), 'Checkout')
    await key(ann, ann.byId('topic-paste'), 'Enter', { shiftKey: true })
    expect(names(ben)).toEqual(['Untitled topic'])
    await key(ann, ann.byId('topic-paste'), 'Enter')
    expect(names(ben)).toEqual(['Untitled topic', 'Checkout'])
    expect((ann.byId('topic-paste') as HTMLTextAreaElement).value).toBe('')
    await ann.unmount()
    await ben.unmount()
  })

  test('a reference is a link in a new tab where there is an address, and its key where there is none', async () => {
    const { ann, ben } = await seatedPair(2)
    await add(
      ann,
      'SHOP-123 Checkout redesign\nhttps://acme.atlassian.net/browse/SHOP-124 Vouchers\nPlain text',
    )
    expect(names(ben)).toEqual(['Untitled topic', 'Checkout redesign', 'Vouchers', 'Plain text'])
    const refs = ben.allById('topic-ref')
    expect(refs.map((ref) => [ref.tagName, ref.textContent])).toEqual([
      ['SPAN', 'SHOP-123'],
      ['A', 'SHOP-124'],
    ])
    expect(refs[1]!.getAttribute('href')).toBe('https://acme.atlassian.net/browse/SHOP-124')
    expect(refs[1]!.getAttribute('target')).toBe('_blank')
    expect(refs[1]!.getAttribute('rel')).toBe('noopener noreferrer')
    await ann.unmount()
    await ben.unmount()
  })

  test('a topic is moved by its handle with the arrow keys', async () => {
    const { ann, ben } = await seatedPair(3)
    await add(ann, 'One\nTwo')
    const handle = ann.byId('topic-queue').querySelectorAll('li button')[0]!
    const rows = [...ann.byId('topic-queue').querySelectorAll('li')]
    const first = rows.find((row) => row.textContent?.includes('One'))!.querySelector('button')!
    expect(handle).not.toBe(first)
    await key(ann, first, 'ArrowDown')
    expect(names(ben)).toEqual(['Untitled topic', 'Two', 'One'])
    await ann.unmount()
    await ben.unmount()
  })

  test('with 199 open topics a paste of three adds one and says that two did not fit', async () => {
    const { ann, ben } = await seatedPair(4)
    await add(ann, Array.from({ length: 198 }, (_, index) => `Topic ${index + 1}`).join('\n'))
    expect(ann.byId('topic-places').dataset['count']).toBe('1')
    expect(ann.maybeById('topic-overflow')).toBeNull()
    await add(ann, 'Last one in\nToo late\nAlso too late')
    expect(names(ben)).toHaveLength(200)
    expect(names(ben).at(-1)).toBe('Last one in')
    expect(ann.byId('topic-overflow').dataset['count']).toBe('2')
    expect(ann.byId('topic-places').dataset['count']).toBe('0')
    expect((ann.byId('topic-paste') as HTMLTextAreaElement).value).toBe('Too late\nAlso too late')
    await ann.unmount()
    await ben.unmount()
  })

  test('a list too long for one frame arrives whole and in order', async () => {
    const { ann, ben } = await seatedPair(5)
    const lines = Array.from({ length: 150 }, (_, index) => `${index} ${'long '.repeat(40)}`.trim())
    await add(ann, lines.join('\n'))
    expect(names(ben).slice(1)).toEqual(lines)
    expect(ann.byId('status').dataset['status']).toBe('live')
    await ann.unmount()
    await ben.unmount()
  })

  test('a file chosen while an add is on its way stays to be added', async () => {
    const { world, ann, ben } = await seatedPair(9)
    await choose(world, ann, new File(['Title\nFirst'], 'a.csv'))
    await flush(async () => ann.byId('csv-add').click())
    await choose(world, ann, new File(['Title\nSecond\nThird'], 'b.csv'))
    expect(names(ben)).toEqual(['Untitled topic', 'First'])
    expect(ann.byId('csv-preview').dataset['count']).toBe('2')
    await ann.unmount()
    await ben.unmount()
  })

  test('after a send that stopped halfway, adding again sends only the rest', async () => {
    const { world, ann, ben } = await seatedPair(8)
    // Long enough for three frames of ann's.
    const titles = Array.from({ length: 150 }, (_, index) => `${index} ${'x'.repeat(200)}`)
    await choose(world, ann, new File([`Title\n${titles.join('\n')}`], 'long.csv'))
    // While ann's first frame is on its way, ben takes most of the places: ann's second one is refused.
    await ben.type(ben.byId('topic-paste'), Array.from({ length: 100 }, () => 'Ben').join('\n'))
    await flush(async () => ann.byId('csv-add').click())
    await ben.submit(ben.byId('topic-paste'))
    await world.advance(2_000)
    const anns = () => names(ben).filter((name) => name !== 'Ben' && name !== 'Untitled topic')
    const first = anns().length
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(titles.length)
    expect(ann.byId('csv-preview').dataset['count']).toBe(String(titles.length - first))
    await ann.click(ann.byId('csv-add'))
    expect(anns()).toEqual(titles.slice(0, anns().length))
    expect(anns().length).toBeGreaterThan(first)
    await ann.unmount()
    await ben.unmount()
  })

  test("a tracker's export is shown before it is added; a file that is none says why", async () => {
    const { world, ann, ben } = await seatedPair(6)
    await choose(world, ann, new File(['name,size\nlog.txt,3'], 'files.csv'))
    expect(ann.byId('csv-error').dataset['reason']).toBe('no_title')
    await choose(world, ann, new File(['Title'], 'notes.pdf'))
    expect(ann.byId('csv-error').dataset['reason']).toBe('type')

    const rows = Array.from(
      { length: 7 },
      (_, index) => `SHOP-${index + 1},${index},Item ${index + 1}`,
    )
    const csv = `Issue key,Issue id,Summary\n${rows.join('\n')}`
    await choose(world, ann, new File([csv], 'jira.csv'))
    expect(ann.byId('csv-preview').dataset['count']).toBe('7')
    expect(ann.allById('csv-line')).toHaveLength(5)
    expect(names(ben)).toEqual(['Untitled topic'])
    await ann.click(ann.byId('csv-cancel'))
    expect(ann.maybeById('csv-preview')).toBeNull()

    await choose(world, ann, new File([csv], 'jira.csv'))
    await ann.click(ann.byId('csv-add'))
    expect(names(ben)).toHaveLength(8)
    expect(ben.allById('topic-ref')[0]!.textContent).toBe('SHOP-1')
    expect(ann.maybeById('csv-preview')).toBeNull()
    await ann.unmount()
    await ben.unmount()
  })

  test('the final value of a closed topic is corrected in the list, for every seat and after a reload', async () => {
    const { ann, ben, open } = await seatedPair(7)
    await voteAs(ann, '5')
    await voteAs(ben, '5')
    await ann.click(ann.byId('reveal'))
    await ann.click(ann.byId('next-topic'))
    expect(finalsOf(ben)).toEqual(['5'])

    await ann.click(ann.allById('topic-edit')[0]!)
    const card = ann.allById('topic-settle').find((button) => button.dataset['card'] === '8')!
    await ann.click(card)
    expect(finalsOf(ann)).toEqual(['8'])
    expect(finalsOf(ben)).toEqual(['8'])
    await ann.unmount()
    const again = await open('Ann', 3)
    expect(finalsOf(again)).toEqual(['8'])
    await again.unmount()
    await ben.unmount()
  })
})

/** One topic of the summary route's JSON; `over` changes what a test needs. */
const topicOf = (id: string, over: Record<string, unknown>) => ({
  id,
  position: 0,
  title: id,
  url: null,
  state: 'done',
  final: { label: '5', value: 5, decidedBy: 'settled' },
  open: false,
  leading: { label: '5', value: 5, count: 2 },
  spread: { lowest: 3, highest: 8 },
  rounds: 2,
  durationSeconds: 95,
  ...over,
})
describe('the session summary (docs/v9/UX.md, Flows: Ending a session)', () => {
  const path = `/room/${ADDRESS}`
  const MARKDOWN = '| Topic | Final |\n|-|-|\n| Checkout | 5 |\n'
  const CSV = 'topic_id,topic_title\r\ncheckout,Checkout\r\n'
  const BODY = {
    room: { slug: ADDRESS, name: 'Room' },
    topics: [
      topicOf('Checkout', { url: 'https://example.com/browse/SHOP-1' }),
      topicOf('Search', { final: { label: '3', value: 3, decidedBy: 'agreed' }, spread: null }),
      topicOf('Voucher', {
        final: null,
        open: true,
        leading: { label: '13', value: 13, count: 2 },
      }),
    ],
    totals: { topics: 3, decided: 2, rounds: 6, durationSeconds: 285, points: 8 },
  }
  /** The route as v9-api-read built it: the format is the query parameter. */
  const route =
    (body: unknown = BODY) =>
    async (url: string) => {
      const format = new URL(url).searchParams.get('format')
      const text = format === 'markdown' ? MARKDOWN : format === 'csv' ? CSV : ''
      return { status: 200, json: async () => body, text: async () => text }
    }
  const host = globalThis as { umami?: unknown }
  const sent: [string, Record<string, unknown>][] = []
  /** The summary's own events: the funnel's `room_joined` is not what is under test. */
  const exported = () => sent.filter(([event]) => event === 'summary_exported')
  beforeEach(() => {
    sent.length = 0
    host.umami = {
      track: (event: string, data: Record<string, unknown>) => void sent.push([event, data]),
    }
  })

  test('after two decided topics and one without a final value the panel lists three, the last marked open with its most common card', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.50', profile: 'Ann', fetch: route() })
    const rows = ann.allById('summary-topic')
    expect(rows.map((row) => row.dataset['open'])).toEqual(['false', 'false', 'true'])
    expect(ann.byId('summary').dataset['phase']).toBe('ready')
    const [first, second, third] = rows
    expect(within(first!, 'summary-value').dataset['card']).toBe('5')
    expect(within(first!, 'summary-title').getAttribute('href')).toBe(
      'https://example.com/browse/SHOP-1',
    )
    expect(within(first!, 'summary-spread').textContent).toBe('Spread 3 to 8')
    expect(within(first!, 'summary-rounds').dataset['count']).toBe('2')
    expect(within(first!, 'summary-duration').textContent).toBe('1 min 35 sec')
    expect(first!.querySelector('[data-testid="summary-open"]')).toBeNull()
    expect(second!.querySelector('[data-testid="summary-spread"]')).toBeNull()
    expect(within(third!, 'summary-open')).toBeDefined()
    expect(within(third!, 'summary-value').dataset['card']).toBe('13')
    expect(within(third!, 'summary-value').textContent).toBe('Most common: 13')
    await ann.unmount()
  })

  test('a room with no topic says so, and a refusal says the summary did not load', async () => {
    const world = createWorld()
    const none = await openSeat(world, {
      path,
      ip: '192.0.2.51',
      profile: 'Ann',
      fetch: route({ ...BODY, topics: [], totals: { ...BODY.totals, topics: 0 } }),
    })
    expect(none.maybeById('summary-empty')).not.toBeNull()
    expect((none.byId('summary-copy') as HTMLButtonElement).disabled).toBe(true)
    await none.unmount()
    const denied = await openSeat(world, {
      path,
      ip: '192.0.2.52',
      profile: 'Ben',
      fetch: async () => ({ status: 403, json: async () => ({}) }),
    })
    expect(denied.byId('summary').dataset['phase']).toBe('failed')
    expect(denied.maybeById('summary-failed')).not.toBeNull()
    await denied.unmount()
  })

  test("the Markdown copied is the route's, the CSV downloaded is the route's, and each is one event with the format alone", async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.53', profile: 'Ann', fetch: route() })
    await ann.click(ann.byId('summary-copy'))
    expect(ann.copied).toEqual([MARKDOWN])
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('copied')
    expect(exported()).toEqual([['summary_exported', { activity: 'poker', format: 'copy' }]])

    await ann.click(ann.byId('summary-download'))
    const day = new Date(world.clock.now()).toISOString().slice(0, 10)
    expect(ann.downloads).toEqual([
      { name: `${ADDRESS}-${day}.csv`, type: 'text/csv;charset=utf-8', text: CSV },
    ])
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('downloaded')
    expect(exported()).toEqual([
      ['summary_exported', { activity: 'poker', format: 'copy' }],
      ['summary_exported', { activity: 'poker', format: 'download' }],
    ])
    await ann.unmount()
  })

  test('the seat secret travels in the Authorization header and in no address', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.54', profile: 'Ann', fetch: route() })
    await ann.click(ann.byId('summary-copy'))
    await ann.click(ann.byId('summary-download'))
    const token = ann.env.store.seat.get(ADDRESS)
    expect(token).not.toBeNull()
    const formats = ann.summaryReads.map((request) =>
      new URL(request.url).searchParams.get('format'),
    )
    expect(formats.filter((format) => format === 'markdown')).toHaveLength(1)
    expect(formats.filter((format) => format === 'csv')).toHaveLength(1)
    expect(formats).toContain('json')
    for (const request of ann.summaryReads) {
      expect(request.method).toBe('GET')
      expect(request.url).not.toContain(token!)
      expect(request.headers).toEqual({ authorization: `Bearer ${token}` })
    }
    await ann.unmount()
  })

  test('a copy or an export the route refuses says so and sends no event', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.55',
      profile: 'Ann',
      fetch: async (url) =>
        new URL(url).searchParams.get('format') === 'json'
          ? { status: 200, json: async () => BODY }
          : { status: 500, json: async () => ({}) },
    })
    await ann.click(ann.byId('summary-copy'))
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('failed')
    await ann.click(ann.byId('summary-download'))
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('failed')
    expect(ann.copied).toEqual([])
    expect(ann.downloads).toEqual([])
    expect(exported()).toEqual([])
    await ann.unmount()
  })

  test('a read the route answered before the round was stored is read again a moment later', async () => {
    const world = createWorld()
    let reads = 0
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.58',
      profile: 'Ann',
      fetch: async (url) => {
        const json = new URL(url).searchParams.get('format') === 'json'
        if (json) reads += 1
        const body = reads === 1 ? { ...BODY, topics: BODY.topics.slice(0, 2) } : BODY
        return { status: 200, json: async () => body, text: async () => '' }
      },
    })
    expect(ann.allById('summary-topic')).toHaveLength(2)
    await world.advance(2000)
    expect(ann.allById('summary-topic')).toHaveLength(3)
    await ann.unmount()
  })

  test('the summary is offered when the last queued topic is taken, and not before', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.56', profile: 'Ann', fetch: route() })
    const ben = await openSeat(world, { path, ip: '192.0.2.57', profile: 'Ben', fetch: route() })
    await ann.type(ann.byId('topic-paste'), 'Second')
    await ann.submit(ann.byId('topic-paste'))
    expect(ann.maybeById('room-notice')).toBeNull()
    for (const seat of [ann, ben])
      await seat.click(seat.allById('card').find((card) => card.dataset['card'] === '5')!)
    await ann.click(ann.byId('reveal'))
    expect(ann.maybeById('room-notice')).toBeNull()
    await ann.click(ann.byId('next-topic'))
    expect(ann.byId('room-notice').textContent).toBe(
      'No topic is waiting. The summary is in the room menu.',
    )
    await ann.unmount()
    await ben.unmount()
  })
})

/** `/room`'s fixtures: the device's list as a former visit left it, and what an address answers. */
const DAY = 86_400_000
const CREATED = '2026-01-01T00:00:00.000Z'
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
const reply = (status: number, body: unknown) => ({ status, json: async () => body })
const held = (over: Record<string, unknown> = {}) =>
  reply(200, {
    state: 'held',
    access: 'open',
    createdAt: CREATED,
    seats: { players: 2, spectators: 1 },
    ...over,
  })
const listed = (seat: { readonly allById: (id: string) => HTMLElement[] }) =>
  seat.allById('recent-room').map((row) => row.dataset['slug'])
const rowOf = (seat: { readonly allById: (id: string) => HTMLElement[] }, slug: string) =>
  seat.allById('recent-room').find((row) => row.dataset['slug'] === slug)!
const within = (element: HTMLElement, id: string) =>
  element.querySelector<HTMLElement>(`[data-testid="${id}"]`)!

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
    await seat.click(within(rowOf(seat, 'second-room'), 'recent-pin'))
    expect(listed(seat)).toEqual(['second-room', 'first-room'])
    await seat.click(within(rowOf(seat, 'second-room'), 'recent-remove'))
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
    await seat.click(seat.byId('switcher'))
    const links = [...document.querySelectorAll<HTMLElement>('[data-testid="recent-open"]')]
    const current = links.filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.getAttribute('href'))).toEqual([`/room/${ADDRESS}`])
    await seat.click(links.find((link) => link.getAttribute('href') === '/room/other-team')!)
    // The harness has one room, so every address leads to it and its address bar goes back to that room's own: the
    // switch shows in the socket the other address opened. The end-to-end suite switches between two real rooms.
    expect(seat.sockets.at(-1)).toContain('other-team')
    expect(document.querySelector('[data-testid="switcher-panel"]')).toBeNull()
    await seat.unmount()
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
    for (const wrong of ['12 34', 'https://example.com/elsewhere', 'new']) {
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

describe('the Insights panel (docs/v9/UX.md, Insights)', () => {
  const topicsUrl = `http://test.example/api/rooms/${ADDRESS}/topics`
  const history = async (url: string) =>
    url === topicsUrl ? reply(200, seededHistory) : reply(500, {})

  test('reads the room history with the seat secret, and draws every figure and chart of a seeded history', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.90',
      profile: 'Ann',
      fetch: history,
    })
    expect(ann.historyReads).toHaveLength(1)
    const [request] = ann.historyReads
    expect(request?.method).toBe('GET')
    expect(request?.headers['authorization']).toMatch(/^Bearer \S+$/)
    expect(ann.byId('insights').dataset['phase']).toBe('ready')
    // 16 rounds on three days, half of them with consensus; the spreads of the days are 0.5, 0 and 1 positions.
    expect(ann.byId('insights-rounds').dataset['count']).toBe('16')
    expect(Number(ann.byId('insights-consensus').dataset['share'])).toBeCloseTo(8 / 16, 5)
    expect(ann.byId('insights-spread').dataset['positions']).toBe('0.5')
    expect(Number(ann.byId('insights-reveal').dataset['seconds'])).toBeGreaterThan(0)
    expect(ann.byId('insights-wins').dataset['cards']).toBe('4')
    expect(ann.byId('insights-votes').dataset['votes']).toBe('48')
    expect(ann.byId('insights-spectators').dataset['count']).toBe('11')
    // Every chart has a text alternative: the line, the bars and each sparkline.
    const rounds = ann.byId('insights-rounds')
    expect(rounds.textContent).toContain('16')
    for (const id of [
      'insights-rounds',
      'insights-consensus',
      'insights-spread',
      'insights-reveal',
      'insights-wins',
    ]) {
      const card = ann.byId(id)
      const named = card.querySelectorAll(
        '[role="img"], [aria-label], svg title, [data-slot*="chart"], [data-slot*="spark"]',
      )
      expect(named.length, `a chart in ${id}`).toBeGreaterThan(0)
    }
    await ann.unmount()
  })

  test('one session with a spread of one reads one position', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.93',
      profile: 'Ann',
      fetch: async (url: string) =>
        url === topicsUrl ? reply(200, oneSessionHistory) : reply(500, {}),
    })
    expect(ann.byId('insights-rounds').dataset['count']).toBe('7')
    expect(ann.byId('insights-spread').dataset['positions']).toBe('1')
    expect(ann.byId('insights-spread').textContent).toMatch(/1\s*position(?!s)/)
    await ann.unmount()
  })

  test('a room with no round shows the first round as the way forward', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.91',
      profile: 'Ann',
      fetch: async () => reply(200, { room: { slug: ADDRESS, name: 'Test room' }, topics: [] }),
    })
    expect(ann.byId('insights').dataset['phase']).toBe('empty')
    expect(ann.byId('insights-empty').textContent).toContain('Reveal a round')
    expect(ann.maybeById('insights-rounds')).toBeNull()
    await ann.unmount()
  })

  test('a failed read says what happened and what to do, and Try again reads it once more', async () => {
    let status = 500
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.92',
      profile: 'Ann',
      fetch: async () => reply(status, seededHistory),
    })
    expect(ann.byId('insights-error').dataset['reason']).toBe('unavailable')
    expect(ann.byId('insights-error').textContent).toContain('try again')
    status = 403
    await ann.click(ann.byId('insights-retry'))
    expect(ann.byId('insights-error').dataset['reason']).toBe('refused')
    status = 200
    await ann.click(ann.byId('insights-retry'))
    expect(ann.byId('insights').dataset['phase']).toBe('ready')
    expect(ann.maybeById('insights-error')).toBeNull()
    await ann.unmount()
  })

  test('reads again, at later offsets too, after a reveal that decides its topic, and once for both events', async () => {
    const world = createWorld()
    const open = (name: string, host: number) =>
      openSeat(world, {
        path: `/room/${ADDRESS}`,
        ip: `198.18.90.${host}`,
        profile: name,
        fetch: history,
      })
    const ann = await open('Ann', 1)
    const ben = await open('Ben', 2)
    expect(ann.historyReads).toHaveLength(1)
    await voteAs(ann, '5')
    await voteAs(ben, '5')
    // A unanimous reveal carries `poker.revealed` and `topic.decided` together. The room stores the round behind the
    // event, so the panel reads at 500, 1500 and 5000 ms after it: three reads, not six.
    await ann.click(ann.byId('reveal'))
    expect(ann.byId('final-value-result').dataset['card']).toBe('5')
    await world.advance(10_000)
    expect(ann.historyReads).toHaveLength(4)
    await ann.unmount()
    await ben.unmount()
  })
})
