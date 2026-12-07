#!/usr/bin/env bun
/**
 * Lighthouse over the landing page of the beta build (docs/v9/ARCHITECTURE.md, Testing, row Budgets): LCP at most
 * 2.0 s and CLS at most 0.1, in Lighthouse's lab conditions, mobile and desktop. Serves `dist/beta` on a port the
 * system picks, runs Lighthouse's CLI in Playwright's bundled headless shell (`CHROME_PATH`, else the newest one in
 * Playwright's cache: `make site-browser` installs it), prints the figures and exits 1 over a budget.
 * `make site-lighthouse`, after `make site`.
 */
import { existsSync, readdirSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { extname, join } from 'node:path'

const BUDGET = { lcpMs: 2000, cls: 0.1 } as const
const PRESETS = ['mobile', 'desktop'] as const
const dist = join(import.meta.dir, '../dist/beta')
const lighthouse = join(import.meta.dir, '../node_modules/.bin/lighthouse')

/** The newest bundled headless shell in Playwright's cache. */
function headlessShell(): string {
  const roots = [
    process.env['PLAYWRIGHT_BROWSERS_PATH'],
    join(homedir(), 'Library/Caches/ms-playwright'),
    join(homedir(), '.cache/ms-playwright'),
  ].filter((root): root is string => root !== undefined && existsSync(root))
  for (const root of roots) {
    const shells = readdirSync(root)
      .filter((name) => name.startsWith('chromium_headless_shell-'))
      .toSorted((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    for (const shell of shells)
      for (const build of readdirSync(join(root, shell))) {
        const binary = join(root, shell, build, 'chrome-headless-shell')
        if (existsSync(binary)) return binary
      }
  }
  throw new Error('no headless shell: run make site-browser, or set CHROME_PATH')
}

if (!existsSync(join(dist, 'index.html')))
  throw new Error(`no beta build at ${dist}: run make site first`)

/** Text goes out gzipped, as the edge sends it: Lighthouse counts the bytes on the wire. */
const COMPRESSED = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt'])

const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  async fetch(request) {
    const path = new URL(request.url).pathname
    const name = path === '/' ? '/index.html' : extname(path) === '' ? `${path}.html` : path
    const file = Bun.file(join(dist, name))
    if (!(await file.exists())) return new Response('not found', { status: 404 })
    const headers = { 'content-type': file.type }
    if (!COMPRESSED.has(extname(name)) || !request.headers.get('accept-encoding')?.includes('gzip'))
      return new Response(file, { headers })
    return new Response(Bun.gzipSync(await file.bytes()), {
      headers: { ...headers, 'content-encoding': 'gzip' },
    })
  },
})

type Node = { readonly nodeLabel?: string; readonly selector?: string }
type Report = {
  audits: Record<
    string,
    {
      numericValue?: number
      details?: { items?: ({ type?: string; node?: Node; score?: number } & Node)[] }
    }
  >
}

/** What Lighthouse names the largest paint and the shifts by, so a reader sees which element they are. */
const lcpElement = (report: Report) => {
  const node = report.audits['lcp-breakdown-insight']?.details?.items?.find(
    (item) => item.type === 'node',
  )
  return node === undefined ? 'unknown' : `${node.selector ?? ''} "${node.nodeLabel ?? ''}"`
}
const shifts = (report: Report) =>
  (report.audits['layout-shifts']?.details?.items ?? []).map(
    (item) => `${item.node?.selector ?? 'unknown'} (${(item.score ?? 0).toFixed(3)})`,
  )

const chrome = process.env['CHROME_PATH'] ?? headlessShell()
const work = await mkdtemp(join(tmpdir(), 'fpp-lighthouse-'))
const over: string[] = []
try {
  for (const preset of PRESETS) {
    const out = join(work, `${preset}.json`)
    const run = Bun.spawn(
      [
        lighthouse,
        `http://127.0.0.1:${server.port}/`,
        '--output=json',
        `--output-path=${out}`,
        '--only-categories=performance',
        '--chrome-flags=--headless=new --no-sandbox',
        '--quiet',
        ...(preset === 'desktop' ? ['--preset=desktop'] : []),
      ],
      { env: { ...process.env, CHROME_PATH: chrome }, stdout: 'inherit', stderr: 'inherit' },
    )
    if ((await run.exited) !== 0) throw new Error(`lighthouse (${preset}) exited ${run.exitCode}`)
    const report = JSON.parse(await readFile(out, 'utf8')) as Report
    const lcp = report.audits['largest-contentful-paint']?.numericValue ?? Number.NaN
    const cls = report.audits['cumulative-layout-shift']?.numericValue ?? Number.NaN
    console.log(
      `lighthouse ${preset}: LCP ${Math.round(lcp)} ms (budget ${BUDGET.lcpMs}), CLS ${cls.toFixed(3)} (budget ${BUDGET.cls})`,
    )
    console.log(`  largest paint: ${lcpElement(report)}`)
    for (const shift of shifts(report)) console.log(`  shift: ${shift}`)
    if (!(lcp <= BUDGET.lcpMs)) over.push(`${preset} LCP ${Math.round(lcp)} ms`)
    if (!(cls <= BUDGET.cls)) over.push(`${preset} CLS ${cls.toFixed(3)}`)
  }
} finally {
  await server.stop(true)
  await rm(work, { recursive: true, force: true })
}
if (over.length > 0) {
  console.error(`over budget: ${over.join(', ')}`)
  process.exit(1)
}
