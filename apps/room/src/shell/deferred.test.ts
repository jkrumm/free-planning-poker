import { expect, test } from 'bun:test'
import {
  addPart,
  deferred,
  loadDeferred,
  partFailure,
  tracked,
  watchChunkFailures,
} from './deferred.tsx'

// room-shell.tsx is itself such a part, and only its chunk registers the palette, which binds the keys.
test('loadDeferred also loads the parts that a part registers as it loads', async () => {
  const loaded: string[] = []
  addPart(async () => {
    await Promise.resolve()
    addPart(async () => {
      await Promise.resolve()
      loaded.push('inner')
    })
  })
  await loadDeferred()
  expect(loaded).toEqual(['inner'])
})

// Vite announces a part's failed chunk too, before the part hears of it: one failure, gone when the part arrives.
test('a part that loads on a later try is no longer missing, though Vite announced its failure', async () => {
  const page = new EventTarget()
  watchChunkFailures(page)
  let tries = 0
  deferred(async () => {
    if (++tries === 1) {
      const payload = new TypeError('Failed to fetch dynamically imported module')
      page.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }))
      throw payload
    }
    return { Part: () => null }
  }, 'Part')
  await loadDeferred()
  expect(partFailure()).toBeInstanceOf(TypeError)
  await loadDeferred()
  expect(partFailure()).toBeUndefined()
})

// The room's frame and table load through the router's own lazy component, not `deferred`: the loader owns the failure.
test('a tracked chunk that loads on a later try is no longer missing, though Vite announced its failure', async () => {
  const page = new EventTarget()
  watchChunkFailures(page)
  let tries = 0
  const load = tracked(async () => {
    if (++tries === 1) {
      const payload = new TypeError('Failed to fetch dynamically imported module')
      page.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }))
      throw payload
    }
    return 'table'
  })
  await expect(load()).rejects.toThrow(TypeError)
  expect(partFailure()).toBeInstanceOf(TypeError)
  expect(await load()).toBe('table')
  expect(partFailure()).toBeUndefined()
})

// basalt-ui's rail loads its icons and panel as a chunk of its own and says nothing when that fails: the rail stays
// empty under a room that reads as live. Vite announces every such failure on the window.
test('a chunk Vite could not load is a missing part, whoever asked for it', () => {
  const page = new EventTarget()
  watchChunkFailures(page)
  expect(partFailure()).toBeUndefined()
  const payload = new TypeError('Failed to fetch dynamically imported module')
  page.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }))
  expect(partFailure()).toBe(payload)
})
