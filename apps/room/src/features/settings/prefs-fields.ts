import { DEFAULT_PREFS, type LocalStore, type Prefs } from '@fpp/room-client'
import { externalField, type ControlHandle } from 'basalt-ui'
import { readPrefs, subscribePrefs, writePrefs } from '../../prefs.ts'

type Key = 'sound' | 'calm' | 'haptics' | 'panel' | 'notices' | 'shortcuts' | 'theme'

const KIND: Record<Key, ControlHandle<unknown>['kind']> = {
  sound: 'boolean',
  calm: 'boolean',
  haptics: 'boolean',
  panel: 'enum',
  notices: 'boolean',
  shortcuts: 'boolean',
  theme: 'enum',
}

const fields = new WeakMap<LocalStore, Partial<Record<Key, unknown>>>()

/**
 * One preference as a basalt-ui control handle, reading and writing the one copy of the device's preferences in the
 * room client's store (`fpp:v9:prefs`). Not basalt's `persisted`, which would keep a second copy under a key of its own.
 */
export function prefField<K extends Key>(store: LocalStore, key: K): ControlHandle<Prefs[K]> {
  const made = fields.get(store) ?? {}
  fields.set(store, made)
  made[key] ??= externalField<Prefs[K]>(
    {
      get: () => readPrefs(store)[key],
      set: (next) => writePrefs(store, { [key]: next }),
      subscribe: (listener) => subscribePrefs(store, listener),
    },
    { key, kind: KIND[key], fallback: DEFAULT_PREFS[key] },
  )
  return made[key] as ControlHandle<Prefs[K]>
}
