import { expect, test } from 'bun:test'
import { addPart, loadDeferred } from './deferred.tsx'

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
