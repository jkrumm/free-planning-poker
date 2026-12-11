/**
 * Writes the landing page's captured reveal (apps/site/src/data/reveal-capture.json) from a room of this server, on
 * a free port, with rooms in memory: `bun apps/api/scripts/capture-reveal.ts`. Re-run it when a frame changes shape;
 * `test/contract/reveal-capture.server.test.ts` says so.
 */
import { freePort } from 'basalt-server/test'
import { startServer } from '../test/contract/harness.ts'
import { captureReveal } from '../test/contract/reveal-capture.ts'

const OUT = new URL('../../site/src/data/reveal-capture.json', import.meta.url).pathname

const server = await startServer('bun', await freePort())
try {
  await Bun.write(OUT, `${JSON.stringify(await captureReveal(server), null, 2)}\n`)
} finally {
  await server.stop()
}
