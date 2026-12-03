/**
 * Serves the built harness (test/ui/dist) on a port the system picks, empties the screenshot directory, and writes
 * its index when the run ends: the PNGs by name, so two runs of one commit write the same bytes.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize, sep } from 'node:path'
import { DIST_DIR, SHOTS_DIR } from './paths.ts'

const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

export default async function setup(): Promise<() => Promise<void>> {
  if (!existsSync(join(DIST_DIR, 'test/ui/index.html')))
    throw new Error('test/ui/dist is missing: run the tests through make ui-test or ui-shots')
  mkdirSync(SHOTS_DIR, { recursive: true })
  for (const file of readdirSync(SHOTS_DIR)) rmSync(join(SHOTS_DIR, file), { recursive: true })

  const server = createServer((request, response) => {
    const path = normalize(
      join(DIST_DIR, decodeURIComponent((request.url ?? '/').split('?')[0] ?? '/')),
    )
    if (!path.startsWith(DIST_DIR + sep) || !existsSync(path) || !statSync(path).isFile()) {
      response.writeHead(404).end()
      return
    }
    response.setHeader('content-type', TYPES[extname(path)] ?? 'application/octet-stream')
    response.end(readFileSync(path))
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  process.env['UI_URL'] = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  return async () => {
    const shots = readdirSync(SHOTS_DIR)
      .filter((file) => file.endsWith('.png'))
      .toSorted()
    writeFileSync(
      join(SHOTS_DIR, 'index.md'),
      [
        '# Screenshots of the room',
        '',
        ...shots.flatMap((file) => [`## ${file.slice(0, -4)}`, '', `![${file}](./${file})`, '']),
      ].join('\n'),
    )
    await new Promise<void>((done) => server.close(() => done()))
  }
}
