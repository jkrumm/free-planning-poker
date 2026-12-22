import { memoryStorage } from '@fpp/test-kit/storage'
import { describe, expect, test } from 'bun:test'
import { openDeviceStorage } from './device-storage.ts'

const blocked = (): never => {
  throw new Error('SecurityError')
}

describe('the device storage', () => {
  test('a store that takes writes is the one used, with no trace of the probe', () => {
    const held = memoryStorage()
    const { storage, keeps } = openDeviceStorage(() => held)
    expect({ same: storage === held, keeps, items: [...held.items] }).toEqual({
      same: true,
      keeps: true,
      items: [],
    })
  })

  test('a browser that throws on reading the store gets one in memory', () => {
    for (const read of [blocked, () => null]) {
      const { storage, keeps } = openDeviceStorage(read)
      storage.setItem('a', '1')
      expect([keeps, storage.getItem('a')]).toEqual([false, '1'])
      storage.removeItem('a')
      expect(storage.getItem('a')).toBeNull()
    }
  })

  test('a store that refuses writes is still read, and takes none', () => {
    const held = memoryStorage({ seat: 'token', name: 'Ada' })
    const { storage, keeps } = openDeviceStorage(() => ({ ...held, setItem: blocked }))
    expect([keeps, storage.getItem('seat')]).toEqual([false, 'token'])
    storage.setItem('seat', 'next')
    storage.removeItem('name')
    expect([storage.getItem('seat'), storage.getItem('name')]).toEqual(['next', null])
    expect(held.items.get('seat')).toBe('token')
  })
})
