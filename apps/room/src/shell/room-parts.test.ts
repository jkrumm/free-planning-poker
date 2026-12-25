import { expect, test } from 'bun:test'
import { partFailure, watchChunkFailures } from './deferred.tsx'
import { errorPagePart } from './room-parts.ts'

// The error page's chunk fails on its first try: the notice stands until a later try has loaded the page.
test('the error page part that fails once is no missing part once a later try loads', async () => {
  const page = new EventTarget()
  watchChunkFailures(page)
  let tries = 0
  const part = errorPagePart(async () => {
    if (++tries === 1) {
      const payload = new TypeError('Failed to fetch dynamically imported module')
      page.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }))
      throw payload
    }
    return { RouteError: () => null }
  })
  await part()
  expect(tries).toBe(1)
  expect(partFailure()).toBeInstanceOf(TypeError)
  await part()
  expect(tries).toBe(2)
  expect(partFailure()).toBeUndefined()
})
