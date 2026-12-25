import { expect, test } from 'bun:test'
import { memoryStorage } from '@fpp/test-kit/storage'
import { activateOrReload, newAvatar } from './boot.ts'

test('an avatar seed needs no crypto.randomUUID, which a page over plain HTTP lacks', () => {
  const own = Object.getOwnPropertyDescriptor(crypto, 'randomUUID')
  Object.defineProperty(crypto, 'randomUUID', { configurable: true, value: undefined })
  try {
    const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32
    expect(newAvatar(random)).toMatch(/^[0-9a-f]{8}$/)
    expect(newAvatar(() => 0)).toBe('00000000')
  } finally {
    if (own === undefined) Reflect.deleteProperty(crypto, 'randomUUID')
    else Object.defineProperty(crypto, 'randomUUID', own)
  }
})

/** One load of the page: what its catalogue step did with the tab's storage. */
function load(storage: Parameters<typeof activateOrReload>[0]['storage'], fails: boolean) {
  const seen = { reloads: 0, settled: 'pending' }
  const done = activateOrReload({
    activate: () => (fails ? Promise.reject(new Error('no catalogue')) : Promise.resolve()),
    storage,
    reload: () => void (seen.reloads += 1),
  }).then(
    () => void (seen.settled = 'mounts'),
    () => void (seen.settled = 'rejects'),
  )
  return { seen, done }
}

/** Lets the step run as far as it gets without a timer. */
const settle = async () => {
  for (let turn = 0; turn < 10; turn += 1) await Promise.resolve()
}

test('a catalogue that fails once reloads the page once, and a second failure rejects', async () => {
  const session = memoryStorage()
  const first = load(() => session, true)
  await settle()
  expect(first.seen).toEqual({ reloads: 1, settled: 'pending' })

  const second = load(() => session, true)
  await second.done
  expect(second.seen).toEqual({ reloads: 0, settled: 'rejects' })
})

test('a success clears the flag, so a later failure may reload again', async () => {
  const session = memoryStorage()
  load(() => session, true)
  await settle()
  await load(() => session, false).done
  const later = load(() => session, true)
  await settle()
  expect(later.seen.reloads).toBe(1)
})

test('where the flag cannot be written the page is not reloaded, and a success still mounts', async () => {
  const blocked = () => {
    throw new Error('site data is blocked')
  }
  const failed = load(blocked, true)
  await failed.done
  expect(failed.seen).toEqual({ reloads: 0, settled: 'rejects' })

  const fine = load(blocked, false)
  await fine.done
  expect(fine.seen).toEqual({ reloads: 0, settled: 'mounts' })
})
