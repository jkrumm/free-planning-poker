import { afterAll, beforeAll, expect, test } from 'bun:test'
import type { RoomContextValue } from '../../shell/room-context.tsx'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { saved, anywhere } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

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
