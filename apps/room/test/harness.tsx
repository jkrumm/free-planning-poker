/**
 * The room app against the real room runtime, in memory (docs/v9/ARCHITECTURE.md, Testing): the simulator's network and
 * clock stand in for the server, each seat is an app of its own in a DOM (happy-dom) with its own storage, and time
 * moves only when the test says so. A seat's app is what a browser tab runs; nothing in it is replaced but its ports.
 */
import { memoryStorage } from '@fpp/test-kit/storage'
import {
  createLocalStore,
  createRoomClient,
  NO_SIGNALS,
  type ClientPorts,
  type LocalStore,
  type StorageLike,
} from '@fpp/room-client'
import { DEFAULT_SETTINGS } from '@fpp/room-core/server'
import { PROFILES, random, SIM_ADDRESS, SIM_ROOM, simSocket, simWorld } from '@fpp/room-core/sim'
import { parseAccessCode, parseSlug, type Deck } from '@fpp/room-core/types'
import { SERVICE } from '@fpp/telemetry/names'
import { routeOf } from '@fpp/telemetry/page'
import { createBrowserTelemetry } from '@fpp/telemetry/reporter'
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

// No test waits on a frame, and happy-dom rejects a cancelled Web Animation's `finished`: motion is skipped.
MotionGlobalConfig.skipAnimations = true

export const ADDRESS = SIM_ADDRESS

// What the room fetches on its own after the first seat, and the table's chunk, load with this module: a file's first mount then
// costs a test's own work, not the cold load of some hundred modules, which a starved host stretched past the test timeout.
await loadDeferred()
await import('@fpp/table')
const LOCALES = resolve(import.meta.dirname, '../../../packages/i18n/locales')

/** The catalogue files of the package as lazy imports, as `import.meta.glob` hands them to the app. */
const catalogues: Catalogues = Object.fromEntries(
  readdirSync(LOCALES, { recursive: true })
    .map(String)
    .filter((name) => name.endsWith('.po'))
    .map((name) => [name, () => import(join(LOCALES, name))]),
)

/** The tabs sitting in a room, by device and address: what the real app's shared locks count. */
const sitting = new Map<string, number>()

/** One room in the real runtime on a calm simulated network, and the clock that moves both. */
export function createWorld(
  options: {
    readonly code?: string
    readonly slug?: string
    readonly name?: string
    readonly deck?: Deck
    readonly autoReveal?: boolean
  } = {},
) {
  const { clock, net, runtime } = simWorld({
    seed: 1,
    profile: { ...PROFILES.calm },
    build: 'test',
    room: {
      slug: parseSlug(options.slug ?? ADDRESS)!,
      name: options.name ?? 'Test room',
      access: options.code === undefined ? 'open' : 'locked',
      code: options.code === undefined ? null : parseAccessCode(options.code)!,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(options.deck === undefined ? {} : { deck: options.deck }),
        ...(options.autoReveal === undefined ? {} : { autoReveal: options.autoReveal }),
      },
    },
  })
  /** The open sockets' ends by their device, and whether the way to the server is down: for everybody, or for one device. */
  const line: { down: boolean | string; readonly open: Map<() => void, string> } = {
    down: false,
    open: new Map(),
  }
  return {
    clock,
    net,
    line,
    /** Loses every connection (close code 1006), or one device's, and refuses new ones until `restore`. */
    cut: (ip?: string) =>
      act(async () => {
        line.down = ip ?? true
        for (const [drop, device] of line.open) {
          if (ip !== undefined && device !== ip) continue
          line.open.delete(drop)
          drop()
        }
      }),
    restore: () => {
      line.down = false
    },
    /** The room's primary address changed over HTTP: what `PUT /api/rooms/:slug/name` does to the live room. */
    rename: (slug: string) =>
      act(async () => {
        runtime.setSlug(SIM_ROOM, parseSlug(slug)!)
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
    const down = world.line.down === true || world.line.down === ip
    const { socket, drop } = simSocket(world.net, { room: SIM_ROOM, ip, down })
    world.line.open.set(drop, ip)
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
      signals: NO_SIGNALS,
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
  /** Pastes an invite link of this room into the address bar: only the fragment changes. */
  readonly pasteLink: (fragment: string) => Promise<void>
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
 * basalt-ui's PanelRail reads the same width off its row, the box beside its bar.
 */
const measure = Object.getOwnPropertyDescriptor(Element.prototype, 'getBoundingClientRect')
  ?.value as (this: Element) => DOMRect
HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
  const seat =
    this.dataset['testid'] === 'room'
      ? this.closest<HTMLElement>('[data-width]')?.dataset
      : undefined
  return seat === undefined
    ? measure.call(this)
    : new DOMRect(0, 0, Number(seat['width']), Number(seat['height']))
}
// A part that animates by the Web Animations API (the rail) waits for an end happy-dom never reports: with no
// `animate` it finishes at once. A test about the motion puts its own in place.
Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: undefined })
Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
  configurable: true,
  get(this: HTMLElement) {
    const row = this.parentElement?.dataset['slot'] === 'panel-rail' && this.previousElementSibling
    return row ? Number(this.closest<HTMLElement>('[data-width]')?.dataset['width'] ?? 0) : 0
  },
})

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
    /** False for a browser that keeps nothing of the page, as with site data blocked. */
    readonly keepsStorage?: boolean
    /** The system's share sheet; a device without one is the default. */
    readonly share?: AppEnv['share']
    /** The device this app is a tab of: two apps with one device are two tabs, whose Home keeps the seat. The ip by default. */
    readonly device?: string
    /** Whether the system asks for reduced motion; it does by default, so nothing waits on an animation. */
    readonly reducedMotion?: boolean
    /** The client's lookup before `hello`; a seat without one connects at once. */
    readonly lookup?: ClientPorts['lookup']
    /** The page's online and visibility signals; a tab that never changes by default. */
    readonly signals?: ClientPorts['signals']
    /** How far the device's clock is ahead of the server's, in ms. */
    readonly ahead?: number
    /** What the device remembers before the page opens. */
    readonly remember?: (store: LocalStore) => void
    /** The width of the room's container in px; 1280 by default, where the panel rail stands and pushes the table. */
    readonly width?: number
    /** The height of the room's container in px; 800 by default. */
    readonly height?: number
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
  // A window of the expanded size class, so an open panel docks by the room's width alone, as in a browser.
  ;(
    globalThis as { happyDOM?: { setViewport(size: { width: number }): void } }
  ).happyDOM?.setViewport({ width: 1280 })
  const storage = memoryStorage()
  const sockets: Seat['sockets'] = []
  const copied: Seat['copied'] = []
  const downloads: Seat['downloads'] = []
  const summaryReads: Seat['requests'] = []
  let fragment = options.hash ?? ''
  const fragmentWatchers = new Set<() => void>()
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
    signals: options.signals ?? NO_SIGNALS,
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
    service: SERVICE.room,
    build: '0123abc',
    route: () => routeOf(history.location.pathname),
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
    keepsStorage: options.keepsStorage ?? true,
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
    hash: () => fragment,
    watchHash: (listener) => {
      fragmentWatchers.add(listener)
      return () => void fragmentWatchers.delete(listener)
    },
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
    caught: routeErrorRecorder(telemetry),
  })
  const container = document.createElement('div')
  container.dataset['width'] = String(options.width ?? 1280)
  container.dataset['height'] = String(options.height ?? 800)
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
    pasteLink: async (pasted) => {
      fragment = pasted
      await act(async () => {
        for (const watcher of fragmentWatchers) watcher()
      })
      await world.advance(500)
    },
    downloads,
    summaryReads,
    stored: () => JSON.stringify([...storage.items]),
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
