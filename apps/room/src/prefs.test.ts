import { createLocalStore, type StorageLike } from '@fpp/room-client'
import { expect, test } from 'bun:test'
import { readPrefs, writePrefs } from './prefs.ts'

test("a write keeps what another tab changed, and leaves this tab's panel as it was", () => {
  const items = new Map<string, string>()
  const storage: StorageLike = {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  }
  const tab = () => createLocalStore({ storage, now: () => 0, random: () => 0.5 })
  const here = tab()
  const other = tab()
  writePrefs(here, { panel: 'people' })
  writePrefs(other, { panel: 'topics', calm: true })

  writePrefs(here, { sound: false })

  expect(other.prefs.get()).toMatchObject({ sound: false, calm: true, panel: 'topics' })
  expect(readPrefs(here)).toMatchObject({ sound: false, calm: false, panel: 'people' })
})
