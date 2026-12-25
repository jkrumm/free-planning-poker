/**
 * The app's entry file: reads the page's surroundings once, activates the person's language and mounts the router
 * (docs/v9/ARCHITECTURE.md, Client). Nothing else in the app touches `window`.
 */
import { createLocalStore, createRoomClient, httpLookup, type ClientPorts } from '@fpp/room-client'
import { pickLanguage } from '@fpp/i18n'
import { SERVICE } from '@fpp/telemetry/names'
import { createBrowserTelemetry } from '@fpp/telemetry/reporter'
import { I18nProvider } from '@lingui/react'
import { RouterProvider } from '@tanstack/react-router'
import { setScheme } from 'basalt-ui'
import { writeClipboard } from 'basalt-ui/core/clipboard'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppEnvProvider, type AppEnv } from './app-env.tsx'
import { BasaltRoot } from './basalt-root.tsx'
import { activateOrReload, newAvatar } from './boot.ts'
import { openDeviceStorage } from './device-storage.ts'
import { captureGlobalErrors, routeErrorRecorder } from './features/errors/capture.ts'
import './index.css'
import { activatorOf, i18n } from './i18n.ts'
import type { Catalogue } from './merged-catalogue.ts'
import { schemeOf } from './prefs.ts'
import { createAppRouter } from './router.ts'
import { watchChunkFailures } from './shell/deferred.tsx'
import { loadRoom } from './shell/room-parts.ts'

const origin = window.location.origin
/** The highest a phone is on its side, where the room's dock is a column at the right (shell/phone-frame.tsx). */
const SIDE_HEIGHT = 430

// First, so that what fails while the page starts is reported too.
const telemetry = createBrowserTelemetry({
  endpoint: `${origin}/api/otel`,
  automated: navigator.webdriver,
  service: SERVICE.room,
  // The commit the image was built from (apps/api/Dockerfile); none in a local build.
  build: import.meta.env.VITE_FPP_BUILD,
  // The room's two patterns of @fpp/telemetry/page, without the site's list in the entry.
  route: () => (/^\/room\/./.test(window.location.pathname) ? '/room/:slug' : '/room'),
  fetch: (url, init) => window.fetch(url, init),
  now: Date.now,
  schedule: (run, ms) => void window.setTimeout(run, ms),
})
captureGlobalErrors(window, telemetry)
watchChunkFailures(window)

const router = createAppRouter({ caught: routeErrorRecorder(telemetry) })
const randomFloat = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32

const device = openDeviceStorage(() => window.localStorage)
// A browser that blocks site data refuses the locks too, and with no shared storage there is nothing to share between tabs.
const locks = device.keeps && 'locks' in navigator

const ports: ClientPorts = {
  WebSocket,
  storage: device.storage,
  timers: {
    now: Date.now,
    setTimeout: (run, ms) => window.setTimeout(run, ms),
    clearTimeout: (handle) => window.clearTimeout(handle as number),
  },
  signals: {
    onOnline: (listener) => {
      window.addEventListener('online', listener)
      return () => window.removeEventListener('online', listener)
    },
    onOffline: (listener) => {
      window.addEventListener('offline', listener)
      return () => window.removeEventListener('offline', listener)
    },
    onVisible: (listener) => {
      const onChange = () => {
        if (document.visibilityState === 'visible') listener()
      }
      document.addEventListener('visibilitychange', onChange)
      return () => document.removeEventListener('visibilitychange', onChange)
    },
    onHidden: (listener) => {
      const onChange = () => {
        if (document.visibilityState === 'hidden') listener()
      }
      // A tab opened in the background is hidden already and fires no change.
      onChange()
      document.addEventListener('visibilitychange', onChange)
      return () => document.removeEventListener('visibilitychange', onChange)
    },
  },
  random: randomFloat,
  lookup: httpLookup({ origin, fetch: (url) => window.fetch(url) }),
  // Absent in an insecure context and in old browsers.
  ...(locks
    ? {
        lock: ((name, options, task) =>
          navigator.locks.request(name, options, task)) satisfies ClientPorts['lock'],
      }
    : {}),
}

/** Held in shared mode by every tab that sits in a room: the names of the held locks are the tabs. */
const SITTING = 'fpp:v9:sitting:'
const tabs: AppEnv['tabs'] = locks
  ? {
      hold: (slug) => {
        const held = Promise.withResolvers<void>()
        void navigator.locks.request(
          `${SITTING}${slug}:${crypto.randomUUID()}`,
          { mode: 'shared' },
          () => held.promise,
        )
        return () => held.resolve()
      },
      elsewhere: async (slug) => {
        const { held = [] } = await navigator.locks.query()
        return held.filter((lock) => lock.name?.startsWith(`${SITTING}${slug}:`)).length > 1
      },
    }
  : { hold: () => () => {}, elsewhere: async () => false }

const store = createLocalStore({ storage: ports.storage, now: Date.now, random: randomFloat })

const env: AppEnv = {
  ports,
  store,
  keepsStorage: device.keeps,
  createClient: createRoomClient,
  origin,
  fetch: (url, init) => window.fetch(url, init),
  hash: () => window.location.hash.slice(1),
  watchHash: (listener) => {
    window.addEventListener('hashchange', listener)
    return () => window.removeEventListener('hashchange', listener)
  },
  download: ({ name, type, text }) => {
    const url = URL.createObjectURL(new Blob([text], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  },
  copy: writeClipboard,
  share: typeof navigator.share === 'function' ? (data) => navigator.share(data) : null,
  activate: activatorOf(import.meta.glob<Catalogue>('./catalogues/*.ts')),
  prefersDark: () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  prefersReducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  // Not a phone held upright whose keyboard shrank the window: the screen's own orientation does not move with it.
  shortLandscape: () =>
    window.innerHeight <= SIDE_HEIGHT &&
    window.innerWidth > window.innerHeight &&
    !window.screen.orientation?.type.startsWith('portrait'),
  coarsePointer: () => window.matchMedia('(pointer: coarse)').matches,
  windowWidth: () => window.innerWidth,
  watchSystem: (listener) => {
    const queries = [
      '(prefers-color-scheme: dark)',
      '(prefers-reduced-motion: reduce)',
      '(pointer: coarse)',
    ].map((query) => window.matchMedia(query))
    for (const query of queries) query.addEventListener('change', listener)
    window.addEventListener('resize', listener)
    return () => {
      window.removeEventListener('resize', listener)
      for (const query of queries) query.removeEventListener('change', listener)
    }
  },
  tabs,
  newAvatar: () => newAvatar(randomFloat),
  reload: () => window.location.reload(),
  telemetry,
}

// The stored scheme before the first paint, so a dark choice never flashes light; BasaltRoot keeps it after.
setScheme(schemeOf(store.prefs.get().theme))

// The frame index.html draws stays until there is a screen to put in its place. Nothing is shown before the language is:
// a message never flashes in the wrong one. A device with a name goes straight into the room, so it waits for that too.
const atRoom = /^\/room\/./.test(window.location.pathname)
await Promise.all([
  activateOrReload({
    activate: () =>
      env.activate(
        pickLanguage({ stored: store.prefs.get().language, browser: navigator.languages }),
      ),
    storage: () => window.sessionStorage,
    reload: env.reload,
  }),
  router.load(),
  atRoom && store.profile.get() !== null ? loadRoom() : null,
])

const root = document.getElementById('root')
if (root === null) throw new Error('index.html has no #root')
createRoot(root).render(
  <StrictMode>
    <AppEnvProvider value={env}>
      <I18nProvider i18n={i18n}>
        <BasaltRoot>
          <RouterProvider router={router} />
        </BasaltRoot>
      </I18nProvider>
    </AppEnvProvider>
  </StrictMode>,
)
