import { expect, test } from 'bun:test'
import { partFailure, tracked, watchChunkFailures } from './deferred.tsx'
import { errorPagePart } from './room-parts.ts'

// The error page's chunk fails on its first try: the notice stands until a later try has loaded the page.
test('the error page part that fails once is no missing part once a later try loads', async () => {
  const page = new EventTarget()
  watchChunkFailures(page)
  let tries = 0
  let payload: TypeError | undefined
  const part = errorPagePart(
    tracked(async () => {
      if (++tries === 1) {
        payload = new TypeError('Failed to fetch dynamically imported module')
        page.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }))
        throw payload
      }
      return { RouteError: () => null }
    }),
  )
  await part()
  expect(tries).toBe(1)
  expect(partFailure()).toBe(payload)
  await part()
  expect(tries).toBe(2)
  expect(partFailure()).not.toBe(payload)
})
