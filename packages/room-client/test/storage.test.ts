/**
 * What a device remembers (docs/plan.yaml, v9-room-client, acceptance 3): v1's keys adopted once into the new ones,
 * nothing of v1 deleted, every value versioned, the list of rooms kept short.
 */
import { describe, expect, test } from 'bun:test'
import { parseSlug } from '@fpp/room-core/types'
import { createRoomClient, createLocalStore, DEFAULT_PREFS, RECENT_KEEP_MS } from '../src/index.ts'
import { fakeClock, fakeSockets, portsOf, SLUG } from './support.ts'
import { memoryStorage } from '@fpp/test-kit/storage'

const NOW = 1_800_000_000_000
const slugOf = (text: string) => parseSlug(text)!
const V1 = {
  username: 'Ada Lovelace',
  isPlaySound: 'true',
  isNotificationsEnabled: 'false',
  preferCardView: 'true',
  recentRoom: 'team-alpha',
  userId: 'V1StGXR8_Z5jdHi6B-myT',
  // Keys v9 does not read stay as they are, too.
  roomId: '12',
  historicalTableOpen: 'true',
}

const open = (storage = memoryStorage(), random = () => 0.25) =>
  createLocalStore({ storage, now: () => NOW, random })

const json = (storage: ReturnType<typeof memoryStorage>, key: string) =>
  JSON.parse(storage.items.get(key)!) as Record<string, unknown>

describe('adopting v1', () => {
  test('a v1 device yields the new keys, the device id of its userId, and every v1 key stays', () => {
    const storage = memoryStorage(V1)
    const store = open(storage)
    expect(store.profile.get()).toMatchObject({ name: 'Ada Lovelace' })
    expect(store.prefs.get()).toEqual({
      sound: true,
      calm: false,
      haptics: true,
      theme: 'system',
      language: null,
      panel: null,
      panelWidth: null,
      notices: true,
    })
    expect(store.deviceId()).toBe(V1.userId)
    expect(store.recent.list()).toEqual([
      {
        slug: slugOf('team-alpha'),
        name: null,
        createdAt: null,
        code: null,
        pinned: false,
        visitedAt: NOW,
      },
    ])
    for (const [key, value] of Object.entries(V1)) expect(storage.getItem(key)).toBe(value)
    for (const key of ['profile', 'device', 'recent'])
      expect(json(storage, `fpp:v9:${key}`)['v']).toBe(1)
    expect(json(storage, 'fpp:v9:prefs')['v']).toBe(5)
  })

  test('it happens once: a later change is not overwritten by what v1 still holds', () => {
    const storage = memoryStorage(V1)
    open(storage).profile.set({ name: 'Grace', avatar: 'g' })
    open(storage).prefs.set({
      sound: false,
      calm: true,
      haptics: false,
      theme: 'dark',
      language: 'de',
      panel: null,
      panelWidth: null,
      notices: true,
    })
    open(storage).recent.remove('team-alpha')
    const again = open(storage)
    expect(again.profile.get()).toEqual({ name: 'Grace', avatar: 'g' })
    expect(again.prefs.get()).toMatchObject({ sound: false, calm: true, language: 'de' })
    expect(again.recent.list()).toEqual([])
  })

  test('prefs of schema 1 keep every choice but the old default of sound and gain haptics, on; they are not adopted again', () => {
    const storage = memoryStorage({
      ...V1,
      'fpp:v9:prefs': JSON.stringify({
        v: 1,
        sound: false,
        calm: true,
        view: 'table',
        theme: 'dark',
        language: 'fr',
      }),
    })
    const store = open(storage)
    expect(store.prefs.get()).toEqual({
      sound: true,
      calm: true,
      haptics: true,
      theme: 'dark',
      language: 'fr',
      panel: null,
      panelWidth: null,
      notices: true,
    })
    store.prefs.set({ ...store.prefs.get(), haptics: false })
    expect(json(storage, 'fpp:v9:prefs')).toMatchObject({ v: 5, haptics: false, calm: true })
    expect(open(storage).prefs.get().haptics).toBe(false)
  })

  test('a device without v1 keys gets defaults, a random device id, and no profile to invent', () => {
    const storage = memoryStorage()
    const store = open(storage)
    expect(store.profile.get()).toBeNull()
    expect(store.prefs.get().sound).toBe(true)
    expect(store.deviceId()).toMatch(/^[A-Za-z0-9_-]{21}$/)
    expect(open(storage).deviceId()).toBe(store.deviceId())
    expect(store.recent.list()).toEqual([])
  })

  test('a userId that is no nano id, and a recentRoom that is no address, are not adopted', () => {
    const store = open(memoryStorage({ userId: 'short', recentRoom: 'x' }))
    expect(store.deviceId()).not.toBe('short')
    expect(store.recent.list()).toEqual([])
  })

  test('sound starts on, as it did in v1: for a new device and for a v1 device that never wrote the key', () => {
    expect(DEFAULT_PREFS.sound).toBe(true)
    expect(open(memoryStorage()).prefs.get().sound).toBe(true)
    expect(open(memoryStorage({ username: 'Ada' })).prefs.get().sound).toBe(true)
  })

  test('a device that stored the old default of off reads the new default, once', () => {
    const stored = (sound: boolean, v = 4) => ({ 'fpp:v9:prefs': JSON.stringify({ v, sound }) })
    for (const v of [1, 2, 3, 4])
      expect(open(memoryStorage(stored(false, v))).prefs.get().sound).toBe(true)
    // A person who switched it off after this change chose it: the current schema keeps it.
    const store = open(memoryStorage(stored(false, 4)))
    store.prefs.set({ ...store.prefs.get(), sound: false })
    expect(store.prefs.get().sound).toBe(false)
    const again = memoryStorage(stored(false, 4))
    const first = open(again)
    first.prefs.set({ ...first.prefs.get(), sound: false })
    expect(open(again).prefs.get().sound).toBe(false)
    // v1's own off survives the move.
    const v1Off = memoryStorage({ ...stored(false), isPlaySound: 'false' })
    expect(open(v1Off).prefs.get().sound).toBe(false)
  })

  test('a schema 4 device keeps every other choice when sound moves to the new default', () => {
    const choices = { calm: true, theme: 'dark', language: 'de', notices: false, panel: 'topics' }
    const stored = (sound: boolean) => ({
      'fpp:v9:prefs': JSON.stringify({ v: 4, sound, haptics: false, ...choices }),
    })
    expect(open(memoryStorage(stored(false))).prefs.get()).toMatchObject({
      sound: true,
      haptics: false,
      ...choices,
    })
    // A sound switched on at schema 4 is not turned off by a v1 key that said off long ago.
    const on = memoryStorage({ ...stored(true), isPlaySound: 'false' })
    expect(open(on).prefs.get()).toMatchObject({ sound: true, ...choices })
  })

  test('a v1 device that switched sound off keeps it off', () => {
    expect(open(memoryStorage({ username: 'Ada', isPlaySound: 'false' })).prefs.get().sound).toBe(
      false,
    )
  })

  test('the client adopts them when it starts: its hello names the v1 userId', () => {
    const sockets = fakeSockets()
    createRoomClient({
      slug: SLUG,
      profile: { name: 'Ada', avatar: 'ada' },
      origin: 'http://fpp.test',
      ports: portsOf(sockets, fakeClock(), memoryStorage(V1)),
    })
    sockets.last.open()
    expect(sockets.last.hello).toMatchObject({ device: V1.userId })
  })
})

describe('what is kept', () => {
  test('a value of another schema version, or damaged, reads as absent', () => {
    const storage = memoryStorage({
      'fpp:v9:profile': JSON.stringify({ v: 2, name: 'Future', avatar: 'f' }),
      'fpp:v9:prefs': '{not json',
    })
    const store = open(storage)
    expect(store.profile.get()).toBeNull()
    expect(store.prefs.get().theme).toBe('system')
  })

  test('the list puts pinned rooms first, then the latest visit', () => {
    const store = open()
    const base = { name: null, createdAt: null, code: null }
    store.recent.upsert({ ...base, slug: SLUG, pinned: false, visitedAt: NOW - 10 })
    store.recent.upsert({ ...base, slug: slugOf('team-alpha'), pinned: false, visitedAt: NOW - 5 })
    store.recent.upsert({ ...base, slug: slugOf('team-beta'), pinned: true, visitedAt: NOW - 100 })
    expect(store.recent.list().map((room) => String(room.slug))).toEqual([
      'team-beta',
      'team-alpha',
      SLUG,
    ])
    store.recent.update(SLUG, { pinned: true })
    expect(store.recent.get(SLUG)?.pinned).toBe(true)
    store.recent.remove('team-beta')
    expect(store.recent.list().map((room) => String(room.slug))).toEqual([SLUG, 'team-alpha'])
  })

  test('an unpinned room unvisited for six months drops off, a pinned one stays', () => {
    const storage = memoryStorage()
    const store = open(storage)
    const base = { name: null, createdAt: null, code: null }
    store.recent.upsert({ ...base, slug: SLUG, pinned: false, visitedAt: NOW - RECENT_KEEP_MS - 1 })
    store.recent.upsert({
      ...base,
      slug: slugOf('team-beta'),
      pinned: true,
      visitedAt: NOW - RECENT_KEEP_MS * 3,
    })
    store.recent.upsert({
      ...base,
      slug: slugOf('team-alpha'),
      pinned: false,
      visitedAt: NOW - RECENT_KEEP_MS + 1000,
    })
    expect(store.recent.list().map((room) => String(room.slug))).toEqual([
      'team-beta',
      'team-alpha',
    ])
    expect((json(storage, 'fpp:v9:recent')['rooms'] as unknown[]).length).toBe(2)
  })

  test('a seat token is kept per address and cleared on its own', () => {
    const store = open()
    store.seat.set(SLUG, 'secret')
    store.seat.set('team-alpha', 'other')
    store.seat.clear(SLUG)
    expect(store.seat.get(SLUG)).toBeNull()
    expect(store.seat.get('team-alpha')).toBe('other')
  })

  test('a storage that refuses to write does not stop the client', () => {
    const refusing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
      removeItem: () => {
        throw new Error('private mode')
      },
    }
    const store = createLocalStore({ storage: refusing, now: () => NOW, random: () => 0.5 })
    expect(store.deviceId()).toHaveLength(21)
    expect(() => store.seat.clear(SLUG)).not.toThrow()
  })
})

describe('the panel a device remembers', () => {
  test('a new device has the rail closed and no width', () => {
    expect(open().prefs.get()).toMatchObject({ panel: null, panelWidth: null })
  })

  test('prefs of schema 1 or 2 read with both absent', () => {
    for (const v of [1, 2]) {
      const storage = memoryStorage({
        'fpp:v9:prefs': JSON.stringify({ v, sound: true, view: 'grid' }),
      })
      expect(open(storage).prefs.get()).toMatchObject({
        sound: true,
        panel: null,
        panelWidth: null,
      })
    }
  })

  test('a stored view is read without it and written back without it, and v1 grid is not adopted', () => {
    const storage = memoryStorage({
      'fpp:v9:prefs': JSON.stringify({ v: 4, sound: true, view: 'grid' }),
    })
    const store = open(storage)
    const kept = Object.keys(DEFAULT_PREFS).toSorted()
    expect(Object.keys(store.prefs.get()).toSorted()).toEqual(kept)
    expect(Object.keys(json(storage, 'fpp:v9:prefs')).toSorted()).toEqual(['v', ...kept].toSorted())
    expect(json(storage, 'fpp:v9:prefs')).toMatchObject({ sound: true })
    expect(Object.keys(open(memoryStorage(V1)).prefs.get()).toSorted()).toEqual(kept)
  })

  test('a written panel and width survive a reload', () => {
    const storage = memoryStorage()
    const store = open(storage)
    store.prefs.set({ ...store.prefs.get(), panel: 'topics', panelWidth: 480 })
    expect(json(storage, 'fpp:v9:prefs')).toMatchObject({ v: 5, panel: 'topics', panelWidth: 480 })
    expect(open(storage).prefs.get()).toMatchObject({ panel: 'topics', panelWidth: 480 })
  })
})

describe('join and leave notices', () => {
  test('a new device has them on', () => {
    expect(open().prefs.get().notices).toBe(true)
  })

  test('prefs of an older schema read with them on', () => {
    for (const v of [1, 2, 3]) {
      const storage = memoryStorage({ 'fpp:v9:prefs': JSON.stringify({ v, sound: true }) })
      expect(open(storage).prefs.get()).toMatchObject({ sound: true, notices: true })
    }
  })

  test('a written off survives a reload', () => {
    const storage = memoryStorage()
    const store = open(storage)
    store.prefs.set({ ...store.prefs.get(), notices: false })
    expect(json(storage, 'fpp:v9:prefs')).toMatchObject({ v: 5, notices: false })
    expect(open(storage).prefs.get().notices).toBe(false)
  })
})
