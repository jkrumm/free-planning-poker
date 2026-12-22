/**
 * The device's storage, taken once when the page starts. A browser that blocks site data throws where the page only
 * reads `window.localStorage`, so the read is a function this module calls. Where nothing can be written, the app runs
 * on a store in memory, which still reads what the browser holds and keeps nothing past the page.
 */
import type { StorageLike } from '@fpp/room-client'

const PROBE = 'fpp:v9:probe'

export function openDeviceStorage(read: () => StorageLike | null): {
  readonly storage: StorageLike
  /** False where what is written is gone with the page: a reload loses the seat. */
  readonly keeps: boolean
} {
  let held: StorageLike | null = null
  try {
    held = read()
    if (held !== null) {
      held.setItem(PROBE, '1')
      held.removeItem(PROBE)
      return { storage: held, keeps: true }
    }
  } catch {
    // Blocked site data, a sandboxed frame or a full quota: the store in memory takes over.
  }
  // `null` marks a key removed here that the browser still holds.
  const written = new Map<string, string | null>()
  return {
    storage: {
      getItem: (key) => (written.has(key) ? written.get(key)! : (held?.getItem(key) ?? null)),
      setItem: (key, value) => void written.set(key, value),
      removeItem: (key) => void written.set(key, null),
    },
    keeps: false,
  }
}
