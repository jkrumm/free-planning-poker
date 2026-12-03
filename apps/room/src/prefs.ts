import type { LocalStore, Prefs } from '@fpp/room-client'
import { externalField, type ControlHandle, type Scheme } from 'basalt-ui'
import { useSyncExternalStore } from 'react'
import { useAppEnv } from './app-env.tsx'

/**
 * The device's preferences as React state: one copy, the room client's local store (`fpp:v9:prefs`), read once and
 * kept per store so every reader re-renders when one writes. Writes go through `setPrefs`; nothing else writes them.
 */
const snapshots = new WeakMap<LocalStore, Prefs>()
const listeners = new WeakMap<LocalStore, Set<() => void>>()

const listenersOf = (store: LocalStore): Set<() => void> => {
  const found = listeners.get(store)
  if (found !== undefined) return found
  const made = new Set<() => void>()
  listeners.set(store, made)
  return made
}

const snapshotOf = (store: LocalStore): Prefs => {
  const found = snapshots.get(store)
  if (found !== undefined) return found
  const read = store.prefs.get()
  snapshots.set(store, read)
  return read
}

export function writePrefs(store: LocalStore, change: Partial<Prefs>): void {
  const next = { ...snapshotOf(store), ...change }
  store.prefs.set(next)
  snapshots.set(store, next)
  for (const listener of listenersOf(store)) listener()
}

export function subscribePrefs(store: LocalStore, listener: () => void): () => void {
  const set = listenersOf(store)
  set.add(listener)
  return () => set.delete(listener)
}

export const readPrefs = snapshotOf

export function usePrefs(): readonly [Prefs, (change: Partial<Prefs>) => void] {
  const { store } = useAppEnv()
  const prefs = useSyncExternalStore(
    (listener) => subscribePrefs(store, listener),
    () => snapshotOf(store),
  )
  return [prefs, (change) => writePrefs(store, change)]
}

/** The preferences of a store where there is one, `null` where there is none. */
export function usePrefsOf(store: LocalStore | null): Prefs | null {
  return useSyncExternalStore(
    (listener) => (store === null ? () => {} : subscribePrefs(store, listener)),
    () => (store === null ? null : snapshotOf(store)),
  )
}

const themeFields = new WeakMap<LocalStore, ControlHandle<Prefs['theme']>>()

/** `prefs.theme` as a basalt-ui control handle, one per store, writing through the one copy of the preferences. */
export function themeField(store: LocalStore): ControlHandle<Prefs['theme']> {
  const found = themeFields.get(store)
  if (found !== undefined) return found
  const made = externalField<Prefs['theme']>(
    {
      get: () => snapshotOf(store).theme,
      set: (theme) => writePrefs(store, { theme }),
      subscribe: (listener) => subscribePrefs(store, listener),
    },
    { key: 'theme', kind: 'enum', fallback: 'system' },
  )
  themeFields.set(store, made)
  return made
}

/** basalt-ui's name for a theme preference: `system` is its `auto`. */
export const schemeOf = (theme: Prefs['theme']): Scheme => (theme === 'system' ? 'auto' : theme)
