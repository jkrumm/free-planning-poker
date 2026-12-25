/**
 * What the page needs before anything is mounted, apart from `main.tsx` so that a test can run it: that file reads the
 * window and cannot be imported.
 */
import type { StorageLike } from '@fpp/room-client'

/** The meta tag of the shell that names the commit it was built from (vite.config.ts). */
export const BUILD_META = 'fpp-build'

/**
 * The commit of this tab's build, undefined in one without. Read from the shell, never compiled in: a commit in a chunk
 * would rename that chunk with every image, also where no room source changed.
 */
export const buildOf = (page: Pick<Document, 'querySelector'>): string | undefined =>
  page.querySelector(`meta[name="${BUILD_META}"]`)?.getAttribute('content') ?? undefined

/**
 * A seed of 8 hex characters for a new seat's avatar. Not `crypto.randomUUID`: a page served over plain HTTP from
 * another machine has none, and `crypto.getRandomValues`, which `random` reads, it has.
 */
export const newAvatar = (random: () => number): string =>
  Math.floor(random() * 2 ** 32)
    .toString(16)
    .padStart(8, '0')

/** Marks the tab as reloaded for a catalogue that did not load, so it reloads once and never in a loop. */
const RELOADED = 'fpp:v9:catalogue-reloaded'

/**
 * Activates the person's language before the first mount. A catalogue that fails to load reloads the page once, and the
 * promise then stays pending, so nothing mounts; a second failure rejects. `storage` is the tab's, read through a
 * function because reading it throws where site data is blocked: with no flag written there is no reload.
 */
export async function activateOrReload(input: {
  readonly activate: () => Promise<void>
  readonly storage: () => StorageLike
  readonly reload: () => void
}): Promise<void> {
  const { activate, storage, reload } = input
  try {
    await activate()
  } catch (error) {
    if (!flagged(storage)) throw error
    reload()
    return new Promise(() => {})
  }
  try {
    storage().removeItem(RELOADED)
  } catch {
    // Blocked site data: no flag was written either.
  }
}

/** Whether this call set the flag: false when an earlier load of this tab did, or when it cannot be written. */
function flagged(storage: () => StorageLike): boolean {
  try {
    const held = storage()
    if (held.getItem(RELOADED) !== null) return false
    held.setItem(RELOADED, '1')
    return true
  } catch {
    return false
  }
}
