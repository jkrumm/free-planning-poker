import { afterAll, beforeAll, describe, expect, spyOn, test } from 'bun:test'
import type { View } from '@fpp/room-core/types'
import type { AppEnv } from '../../app-env.tsx'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { railTo } = await import('../../../test/helpers.ts')
const { ATTR } = await import('@fpp/telemetry/names')
const { readLogs } = await import('@fpp/telemetry/otlp')
const { parseDeck } = await import('@fpp/room-core/types')
const { currentRound } = await import('@fpp/room-core/view')
const { FEATURES } = await import('../../shell/registry.ts')
const { defineFeature } = await import('../../shell/feature.ts')
const { useRoomContext } = await import('../../shell/room-context.tsx')
const { captureGlobalErrors } = await import('./capture.ts')
const { createLocalStore } = await import('@fpp/room-client')
const { AppEnvProvider } = await import('../../app-env.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

/** A feature whose panel throws once `when` says so, as a bug in a component does. */
const failing = (when: (view: View) => string | undefined) =>
  defineFeature({
    id: 'failing',
    dock: {
      order: 99,
      Dock: () => {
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
    import('../../components/route-error.tsx'),
    import('../../basalt-root.tsx'),
    import('../../i18n.ts'),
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
  const values = new Map<string, string>()
  const store = createLocalStore({
    storage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => void values.set(key, value),
      removeItem: (key) => void values.delete(key),
    },
    now: () => 0,
    random: () => 0.5,
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const quiet = spyOn(console, 'error').mockImplementation(() => {})
  try {
    await act(async () => {
      root.render(
        <AppEnvProvider value={{ store } as AppEnv}>
          <I18nProvider i18n={i18n}>
            <BasaltRoot>
              <router.RouterProvider router={tree} />
            </BasaltRoot>
          </I18nProvider>
        </AppEnvProvider>,
      )
    })
    expect(container.textContent).toContain('Page did not load')
    // basalt-ui's page bar names the screen once, its empty state carries the retry; both are found by data-slot, never by class.
    expect(container.querySelector('[data-slot="page-bar"] h1')?.textContent).toBe(
      'Page did not load',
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
        record.attributes[ATTR.SEAT_INDEX],
      ]),
    ).toEqual([
      ['low', 'live', 'reconnecting', 1006, 0],
      ['low', 'reconnecting', 'live', 1006, 0],
    ])
    expect(changes.filter((record) => record.traceId !== undefined)).toEqual([])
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

  test('a state change with votes waiting carries the trace id of the newest one', async () => {
    let waiting: readonly string[] = []
    const spy = defineFeature({
      id: 'spy',
      dock: {
        order: 99,
        Dock: () => {
          const { state } = useRoomContext()
          if (state.pending.length > 0)
            waiting = state.pending.map((entry) => entry.traceparent.split('-')[1]!)
          return null
        },
      },
    })
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '198.51.100.24',
      profile: 'Ann',
      features: [...FEATURES, spy],
    })
    const before = records(ann).length
    await world.cut()
    await world.advance(5_000)
    await ann.click(handCard(ann, '5'))
    const [first] = waiting
    await ann.click(handCard(ann, '8'))
    // The unsent 5 is replaced by the 8, so one vote waits.
    expect(waiting).toHaveLength(1)
    const [newest] = waiting
    expect(newest).toMatch(/^[0-9a-f]{32}$/)
    expect(newest).not.toBe(first!)
    world.restore()
    await world.advance(60_000)

    expect(
      records(ann)
        .slice(before)
        .map((record) => [record.attributes[ATTR.CONNECTION_TO], record.traceId]),
    ).toEqual([
      ['reconnecting', undefined],
      ['live', newest],
    ])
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
          if (currentRound(view).state !== 'revealed') return undefined
          last = secrets(view)
          return last
        }),
      ]
      const options = { path: `/room/${MARK.slug}`, hash: MARK.code, features }
      const ann = await openSeat(world, { ...options, ip: '198.51.100.22', profile: MARK.ann })
      const ben = await openSeat(world, { ...options, ip: '198.51.100.23', profile: MARK.ben })
      await railTo(ann, 'topics')
      await ann.type(ann.byId('topic-paste'), MARK.topic)
      await ann.submit(ann.byId('topic-add'))
      await world.cut()
      await world.advance(5_000)
      world.restore()
      await world.advance(60_000)
      await ann.click(handCard(ann, MARK.voteA))
      await ben.click(handCard(ben, MARK.voteB))
      await ann.click(ann.byId('centre-reveal'))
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
      for (const record of all)
        expect(record.attributes).toMatchObject({
          [ATTR.ROUTE]: '/room/:slug',
          [ATTR.BUILD]: '0123abc',
        })
      const sent = [...ann.sent, ...ben.sent].join('\n')
      expect(Object.values(MARK).filter((marker) => sent.includes(marker))).toEqual([])
      await ann.unmount()
      await ben.unmount()
    })
  })
})
