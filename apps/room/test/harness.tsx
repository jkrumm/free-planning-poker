/**
 * The room app against the real room runtime, in memory (docs/v9/ARCHITECTURE.md, Testing): the simulator's network and
 * clock stand in for the server, each seat is an app of its own in a DOM (happy-dom) with its own storage, and time
 * moves only when the test says so. A seat's app is what a browser tab runs; nothing in it is replaced but its ports.
 */
import {
  createLocalStore,
  createRoomClient,
  type ClientPorts,
  type LocalStore,
  type StorageLike,
} from '@fpp/room-client'
import { createRoomRuntime, DEFAULT_SETTINGS, type RoomRuntime } from '@fpp/room-core/server'
import {
  checker,
  EPOCH,
  memoryHistory,
  memoryIds,
  memorySecrets,
  memoryStore,
  network,
  PROFILES,
  random,
  scheduler,
  telemetryRecorder,
  type Client,
} from '@fpp/room-core/sim'
import { parseAccessCode, parseSlug, type Deck } from '@fpp/room-core/types'
import { createBrowserTelemetry } from '@fpp/telemetry/browser'
import { I18nProvider } from '@lingui/react'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { MotionGlobalConfig } from 'motion'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { AppEnvProvider, type AppEnv } from '../src/app-env.tsx'
import { activatorOf, i18n, type Catalogues } from '../src/i18n.ts'
import { routeErrorRecorder } from '../src/features/errors/capture.ts'
import { createAppRouter } from '../src/router.ts'
import { loadDeferred } from '../src/shell/deferred.tsx'
import type { RoomFeature } from '../src/shell/feature.ts'
import { FEATURES, FeaturesProvider } from '../src/shell/registry.ts'

// No test waits on a frame, and happy-dom rejects a cancelled Web Animation's `finished`: the rail's motion is skipped.
MotionGlobalConfig.skipAnimations = true

export const ADDRESS = '482913'
const ROOM = '1'
const LOCALES = resolve(import.meta.dirname, '../../../packages/i18n/locales')

/** The catalogue files of the package as lazy imports, as `import.meta.glob` hands them to the app. */
const catalogues: Catalogues = Object.fromEntries(
  readdirSync(LOCALES, { recursive: true })
    .map(String)
    .filter((name) => name.endsWith('.po'))
    .map((name) => [name, () => import(join(LOCALES, name))]),
)

const memoryStorage = (): StorageLike & { readonly values: ReadonlyMap<string, string> } => {
  const values = new Map<string, string>()
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  }
}

/** The tabs sitting in a room, by device and address: what the real app's shared locks count. */
const sitting = new Map<string, number>()

/** One room in the real runtime on a calm simulated network, and the clock that moves both. */
export function createWorld(
  options: {
    readonly code?: string
    readonly slug?: string
    readonly name?: string
    readonly deck?: Deck
  } = {},
) {
  const rng = random(1)
  const clock = scheduler(EPOCH)
  const store = memoryStore()
  const telemetry = telemetryRecorder()
  store.rows.set(ROOM, {
    slug: parseSlug(options.slug ?? ADDRESS)!,
    name: options.name ?? 'Test room',
    access: options.code === undefined ? 'open' : 'locked',
    code: options.code === undefined ? null : parseAccessCode(options.code)!,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(options.deck === undefined ? {} : { deck: options.deck }),
    },
    accessEpoch: 0,
  })
  let runtime: RoomRuntime | undefined
  const check = checker({
    room: ROOM,
    now: clock.now,
    inspect: () => runtime?.inspect(ROOM),
    devices: () => [],
    codes: () => [],
    store,
    telemetry,
  })
  const net = network({
    clock,
    rng,
    profile: { ...PROFILES.calm },
    observer: check,
    trace: () => {},
  })
  runtime = createRoomRuntime(
    {
      transport: net.transport,
      clock,
      ids: memoryIds(clock.now, rng.bits),
      secrets: memorySecrets,
      store,
      history: memoryHistory(),
      telemetry,
    },
    { build: 'test' },
  )
  net.bind(runtime)
  /** The open sockets' ends, and whether the way to the server is down. */
  const line = { down: false, open: new Set<() => void>() }
  return {
    clock,
    net,
    line,
    /** Loses every connection (close code 1006) and refuses new ones until `restore`. */
    cut: () =>
      act(async () => {
        line.down = true
        for (const drop of line.open) drop()
        line.open.clear()
      }),
    restore: () => {
      line.down = false
    },
    /** The room's primary address changed over HTTP: what `PUT /api/rooms/:slug/name` does to the live room. */
    rename: (slug: string) =>
      act(async () => {
        runtime!.setSlug(ROOM, parseSlug(slug)!)
      }),
    /** Lets `ms` of simulated time pass, frames included, with React's updates flushed. */
    advance: (ms: number) =>
      act(async () => {
        await Promise.resolve()
        await clock.run(
          clock.now() + ms,
          () => {},
          () => false,
        )
      }),
  }
}

export type World = ReturnType<typeof createWorld>

/** A WebSocket whose other end is the world's network. */
function socketsOf(world: World, ip: string, opened: string[]): ClientPorts['WebSocket'] {
  return function (this: unknown, url: string) {
    opened.push(url)
    let link: ReturnType<typeof world.net.connect> | undefined
    const socket = {
      onopen: null as ((event: unknown) => void) | null,
      onmessage: null as ((event: { data: unknown }) => void) | null,
      onclose: null as ((event: { code: number; reason?: string }) => void) | null,
      onerror: null as ((event: unknown) => void) | null,
      send: (data: string) => world.net.send(link!, JSON.parse(data) as object),
      close: (code?: number) => {
        world.net.hangUp(link!, false)
        queueMicrotask(() => socket.onclose?.({ code: code ?? 1005 }))
      },
    }
    const client: Client = {
      frame: (frame) => socket.onmessage?.({ data: JSON.stringify(frame) }),
      close: (code, reason) => socket.onclose?.({ code, reason: reason ?? '' }),
    }
    if (world.line.down) {
      queueMicrotask(() => socket.onclose?.({ code: 1006 }))
      return socket
    }
    link = world.net.connect(client, { room: ROOM, ip })
    world.line.open.add(() => {
      world.net.hangUp(link!, false)
      socket.onclose?.({ code: 1006 })
    })
    queueMicrotask(() => socket.onopen?.({}))
    return socket
  } as unknown as ClientPorts['WebSocket']
}

/**
 * Somebody else at the table with no screen: a room client alone. A page holds one toast host and one queue behind it,
 * so a test that reads what one person is told gives only that person an app. `storage` brings the same seat back.
 */
export function joinGuest(
  world: World,
  options: { readonly name: string; readonly ip: string; readonly storage?: StorageLike },
) {
  const storage = options.storage ?? memoryStorage()
  const client = createRoomClient({
    slug: ADDRESS,
    profile: { name: options.name, avatar: 'seed' },
    origin: 'http://test.example',
    ports: {
      WebSocket: socketsOf(world, options.ip, []),
      storage,
      timers: {
        now: world.clock.now,
        setTimeout: (run, ms) => world.clock.schedule(world.clock.now() + ms, run),
        clearTimeout: world.clock.cancel,
      },
      signals: { onOnline: () => () => {}, onVisible: () => () => {}, onHidden: () => () => {} },
      random: random(options.ip.length + options.name.length).next,
    },
  })
  const off = client.state.subscribe(() => {})
  return {
    storage,
    client,
    index: () => client.state.getSnapshot().view!.self,
    /** Leaves the network without leaving the room, as a closed tab does. */
    drop: () => {
      off()
      client.dispose()
    },
  }
}

export type Seat = {
  readonly container: HTMLElement
  readonly env: AppEnv
  /** The bodies the app's telemetry sent, in order; `env.telemetry.flush()` sends what waits. */
  readonly sent: string[]
  /** The addresses of the sockets the app opened, in order. */
  readonly sockets: string[]
  /** What the app wrote to the clipboard through its port, in order. */
  readonly copied: string[]
  /** The reads of `GET /api/rooms/:slug/summary`: the panel makes one at every join, which no other test counts. */
  readonly summaryReads: Seat['requests']
  /** The files the app handed the browser to save, in order. */
  readonly downloads: { readonly name: string; readonly type: string; readonly text: string }[]
  /** Everything the app's storage holds, keys and values. */
  readonly stored: () => string
  /** The address bar: path, query and fragment. */
  readonly location: () => string
  /**
   * The fetch calls the app made, in order, apart from the panels' own reads of the room's summary (`summaryReads`) and of its
   * history (`historyReads`): every seated seat makes them, and they are no part of what the other tests are about.
   */
  readonly requests: {
    readonly url: string
    readonly method: string
    readonly headers: Record<string, string>
    readonly body: unknown
  }[]
  /** The Insights panel's reads of the room's history (`GET /api/rooms/:slug/topics`), in order. */
  readonly historyReads: Seat['requests']
  /** The element with this `data-testid`; throws when there is none. */
  readonly byId: (id: string) => HTMLElement
  readonly allById: (id: string) => HTMLElement[]
  readonly maybeById: (id: string) => HTMLElement | null
  readonly text: () => string
  readonly click: (element: Element) => Promise<void>
  readonly type: (element: Element, value: string) => Promise<void>
  readonly choose: (element: Element, value: string) => Promise<void>
  /** Submits the form an element is in, as pressing Enter does. */
  readonly submit: (element: Element) => Promise<void>
  /** The address the app is on. */
  readonly address: () => string
  /** The app's root element in React's own tree, to find a component and read the props it was given. */
  readonly root: () => unknown
  readonly navigate: (path: string) => Promise<void>
  readonly unmount: () => Promise<void>
}

/**
 * happy-dom lays nothing out, so every box measures 0 px. A seat opened with a width has its room's frame measure that
 * width (`data-width` on the seat's container), so the shell takes the layout of that container (src/shell/layout.ts).
 */
const measure = Object.getOwnPropertyDescriptor(Element.prototype, 'getBoundingClientRect')
  ?.value as (this: Element) => DOMRect
HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
  const width =
    this.dataset['testid'] === 'room'
      ? this.closest<HTMLElement>('[data-width]')?.dataset['width']
      : undefined
  return width === undefined ? measure.call(this) : new DOMRect(0, 0, Number(width), 800)
}

/** One browser tab: an app of its own at `path`, with its own storage, on the world's network. */
export async function openSeat(
  world: World,
  options: {
    readonly path: string
    readonly ip: string
    readonly profile?: string
    /** The avatar seed that profile holds; `seed` when the test does not care. */
    readonly avatar?: string
    /** What the device's storage already holds when the app starts, such as v1's keys. */
    readonly storage?: Readonly<Record<string, string>>
    readonly hash?: string
    readonly fetch?: (
      url: string,
      init?: Parameters<AppEnv['fetch']>[1],
    ) => Promise<{
      readonly status: number
      json(): Promise<unknown>
      /** The body as text; empty where a test does not read one. */
      text?(): Promise<string>
    }>
    /** The system's share sheet; a device without one is the default. */
    readonly share?: AppEnv['share']
    /** The device this app is a tab of: two apps with one device are two tabs, whose Home keeps the seat. The ip by default. */
    readonly device?: string
    /** Whether the system asks for reduced motion; it does by default, so nothing waits on an animation. */
    readonly reducedMotion?: boolean
    /** The client's lookup before `hello`; a seat without one connects at once. */
    readonly lookup?: ClientPorts['lookup']
    /** How far the device's clock is ahead of the server's, in ms. */
    readonly ahead?: number
    /** What the device remembers before the page opens. */
    readonly remember?: (store: LocalStore) => void
    /** The width of the room's container in px; 1280 by default, where the panel rail stands and pushes the table. */
    readonly width?: number
    /** A window the test turns: its shape and width, which the shell reads beside its box. None bounds nothing. */
    readonly screen?: {
      readonly read: () => {
        readonly short: boolean
        readonly width: number
        readonly coarse?: boolean
      }
      readonly watch: AppEnv['watchSystem']
    }
    /**
     * The rail's panel the device remembers (`null`: closed, as on a new device). People by default, so a test reads the
     * people list without opening it first.
     */
    readonly panel?: string | null
    /** The room's features, where a test hands in a registry of its own. */
    readonly features?: readonly RoomFeature[]
  },
): Promise<Seat> {
  // What the room fetches on its own after the first seat is here already: no test waits for a file.
  await loadDeferred()
  const storage = memoryStorage()
  const sockets: Seat['sockets'] = []
  const copied: Seat['copied'] = []
  const downloads: Seat['downloads'] = []
  const summaryReads: Seat['requests'] = []
  for (const [key, value] of Object.entries(options.storage ?? {})) storage.setItem(key, value)
  const timers = {
    now: () => world.clock.now() + (options.ahead ?? 0),
    setTimeout: (run: () => void, ms: number) => world.clock.schedule(world.clock.now() + ms, run),
    clearTimeout: world.clock.cancel,
  }
  const randomFloat = random(Math.floor(world.clock.now()) + options.ip.length).next
  const ports: ClientPorts = {
    WebSocket: socketsOf(world, options.ip, sockets),
    storage,
    timers,
    signals: { onOnline: () => () => {}, onVisible: () => () => {}, onHidden: () => () => {} },
    random: randomFloat,
    ...(options.lookup === undefined ? {} : { lookup: options.lookup }),
  }
  const store = createLocalStore({ storage, now: world.clock.now, random: randomFloat })
  if (options.profile !== undefined)
    store.profile.set({ name: options.profile, avatar: options.avatar ?? 'seed' })
  store.prefs.set({
    ...store.prefs.get(),
    panel: options.panel === undefined ? 'people' : options.panel,
  })
  options.remember?.(store)
  const requests: Seat['requests'] = []
  const historyReads: Seat['requests'] = []
  const sent: Seat['sent'] = []
  const telemetry = createBrowserTelemetry({
    endpoint: 'http://test.example/api/otel',
    fetch: async (_url, init) => void sent.push(init.body),
    now: world.clock.now,
    schedule: (run, ms) => void world.clock.schedule(world.clock.now() + ms, run),
  })
  const activator = activatorOf(catalogues)
  /** Language switches the app started and the test has not yet awaited. */
  const activations: Promise<void>[] = []
  const env: AppEnv = {
    ports,
    store,
    createClient: createRoomClient,
    origin: 'http://test.example',
    fetch:
      options.fetch === undefined
        ? async () => ({ status: 500, json: async () => ({}), text: async () => '' })
        : async (url, init) => {
            const pathname = new URL(url).pathname
            const method = init?.method ?? 'GET'
            // The summary and Insights panels' reads each have a list of their own, so no other test counts them.
            const log = pathname.endsWith('/summary')
              ? summaryReads
              : method === 'GET' && pathname.endsWith('/topics')
                ? historyReads
                : requests
            log.push({
              url,
              method,
              headers: init?.headers ?? {},
              body: init?.body === undefined ? undefined : JSON.parse(init.body),
            })
            const response = await options.fetch!(url, init)
            return {
              status: response.status,
              json: () => response.json(),
              text: () => response.text?.() ?? Promise.resolve(''),
            }
          },
    hash: () => options.hash ?? '',
    copy: async (text) => {
      copied.push(text)
      return true
    },
    download: (file) => void downloads.push(file),
    share: options.share ?? null,
    activate: (language) => {
      const done = activator(language)
      activations.push(done)
      return done
    },
    prefersDark: () => false,
    prefersReducedMotion: () => options.reducedMotion ?? true,
    shortLandscape: () => options.screen?.read().short ?? false,
    coarsePointer: () => options.screen?.read().coarse ?? false,
    windowWidth: () => options.screen?.read().width ?? Number.POSITIVE_INFINITY,
    watchSystem: options.screen?.watch ?? (() => () => {}),
    tabs: {
      hold: (slug) => {
        const key = `${options.device ?? options.ip}:${slug}`
        sitting.set(key, (sitting.get(key) ?? 0) + 1)
        return () => void sitting.set(key, (sitting.get(key) ?? 1) - 1)
      },
      elsewhere: async (slug) => (sitting.get(`${options.device ?? options.ip}:${slug}`) ?? 0) > 1,
    },
    newAvatar: () => 'seed',
    reload: () => {},
    telemetry,
  }
  await act(async () => env.activate('en'))
  const history = createMemoryHistory({ initialEntries: [options.path] })
  const router = createAppRouter({
    history,
    features: options.features,
    caught: routeErrorRecorder(telemetry),
  })
  const container = document.createElement('div')
  container.dataset['width'] = String(options.width ?? 1280)
  document.body.append(container)
  const root: Root = createRoot(container)
  await act(async () => {
    root.render(
      <AppEnvProvider value={env}>
        <I18nProvider i18n={i18n}>
          <FeaturesProvider value={options.features ?? FEATURES}>
            <RouterProvider router={router} />
          </FeaturesProvider>
        </I18nProvider>
      </AppEnvProvider>,
    )
  })
  await world.advance(500)

  const byId = (id: string): HTMLElement => {
    const found = container.querySelector<HTMLElement>(`[data-testid="${id}"]`)
    if (found === null) throw new Error(`no element ${id} in: ${container.textContent}`)
    return found
  }
  return {
    container,
    env,
    sent,
    sockets,
    copied,
    downloads,
    summaryReads,
    stored: () => JSON.stringify([...storage.values]),
    requests,
    historyReads,
    location: () => history.location.href,
    byId,
    allById: (id) => [...container.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)],
    maybeById: (id) => container.querySelector<HTMLElement>(`[data-testid="${id}"]`),
    text: () => container.textContent ?? '',
    click: async (element) => {
      await act(async () => (element as HTMLElement).click())
      await world.advance(500)
    },
    type: async (element, value) => {
      const input = element as HTMLInputElement | HTMLTextAreaElement
      const prototype = Object.getPrototypeOf(input) as object
      await act(async () => {
        Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
    },
    choose: async (element, value) => {
      const select = element as HTMLSelectElement
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set?.call(
          select,
          value,
        )
        select.dispatchEvent(new Event('change', { bubbles: true }))
        await Promise.all(activations.splice(0))
      })
      await world.advance(500)
    },
    submit: async (element) => {
      const form = element.closest('form')
      if (form === null) throw new Error('the element is in no form')
      await act(async () =>
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
      )
      await world.advance(500)
    },
    address: () => router.state.location.href,
    root: () => {
      const key = Object.keys(container).find((name) => name.startsWith('__reactContainer$'))
      const fiber = (container as unknown as Record<string, { stateNode: { current: unknown } }>)[
        key!
      ]
      return fiber?.stateNode.current
    },
    navigate: async (path) => {
      await act(async () => router.navigate({ to: path }))
      await world.advance(500)
    },
    unmount: async () => {
      await act(async () => root.unmount())
      container.remove()
    },
  }
}
