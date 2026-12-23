import { afterAll, beforeAll, expect, test } from 'bun:test'
import type { AppEnv } from './app-env.tsx'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so it loads after the DOM is there.
registerDom()
const { createLocalStore } = await import('@fpp/room-client')
const { I18nProvider } = await import('@lingui/react')
const { act } = await import('react')
const { createRoot } = await import('react-dom/client')
const { AppEnvProvider } = await import('./app-env.tsx')
const { BasaltRoot } = await import('./basalt-root.tsx')
const { i18n } = await import('./i18n.ts')
const { writePrefs } = await import('./prefs.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

test('calm mode stills the whole page: the html element carries data-motion while it is on', async () => {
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
  // A device that was left in calm mode.
  store.prefs.set({ ...store.prefs.get(), calm: true })
  await act(async () => {
    i18n.load('en', {})
    i18n.activate('en')
  })
  const container = document.createElement('div')
  const root = createRoot(container)
  const motion = () => document.documentElement.getAttribute('data-motion')
  await act(async () => {
    root.render(
      // The root reads the store alone.
      <AppEnvProvider value={{ store } as AppEnv}>
        <I18nProvider i18n={i18n}>
          <BasaltRoot>{null}</BasaltRoot>
        </I18nProvider>
      </AppEnvProvider>,
    )
  })
  expect(motion()).toBe('reduced')
  await act(async () => writePrefs(store, { calm: false }))
  expect(motion()).toBeNull()
  await act(async () => writePrefs(store, { calm: true }))
  expect(motion()).toBe('reduced')
  await act(async () => root.unmount())
})

test('a pack that fails to load is a missing part, and a later load that succeeds ends it', async () => {
  const { partFailure, tracked } = await import('./shell/deferred.tsx')
  const german = (await import('basalt-ui/messages/de')).de
  let tries = 0
  const de = tracked(async () => {
    if (++tries === 1) throw new TypeError('Failed to fetch dynamically imported module')
    return german
  })
  const store = createLocalStore({
    storage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    },
    now: () => 0,
    random: () => 0.5,
  })
  const speak = (locale: string) =>
    act(async () => {
      i18n.load(locale, {})
      i18n.activate(locale)
    })
  const container = document.createElement('div')
  const root = createRoot(container)
  const render = () =>
    act(async () => {
      root.render(
        <AppEnvProvider value={{ store } as AppEnv}>
          <I18nProvider i18n={i18n}>
            <BasaltRoot packs={{ de }}>{null}</BasaltRoot>
          </I18nProvider>
        </AppEnvProvider>,
      )
    })
  await speak('de')
  // The failed import is caught by the root (no unhandled rejection) and stays a missing part for the shell's notice.
  await render()
  expect(tries).toBe(1)
  expect(partFailure()).toBeInstanceOf(TypeError)
  // A later language is a later load of that language's pack: it succeeds and the notice ends.
  await speak('es')
  await speak('de')
  expect(tries).toBe(2)
  expect(partFailure()).toBeUndefined()
  await act(async () => root.unmount())
  await speak('en')
})
