import { expect, test } from 'bun:test'
import { isRoute, routeOf } from '@fpp/telemetry/page'
import { allOutputs, listFiles, outputRoot } from './output.ts'

// A page whose address is no known pattern would report its errors as `other`: a new page kind adds itself to
// packages/telemetry/src/page.ts.
test.each(allOutputs)('every page of the %s build has a route pattern', async (output) => {
  const pages = (await listFiles(outputRoot(output))).filter(
    (file) =>
      file.endsWith('.html') && !/(^|\/)404\.html$/.test(file) && !file.startsWith('arena/'),
  )
  expect(pages.length).toBeGreaterThan(10)
  const unknown = pages.filter((file) => {
    const route = routeOf(`/${file === 'index.html' ? '' : file}`)
    return route === 'other' || !isRoute(route)
  })
  expect(unknown).toEqual([])
})
