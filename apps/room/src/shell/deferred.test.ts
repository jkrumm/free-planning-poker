import { expect, test } from 'bun:test'
import { addPart, loadDeferred, partFailure, watchChunkFailures } from './deferred.tsx'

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
