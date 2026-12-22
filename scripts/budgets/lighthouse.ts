#!/usr/bin/env bun
/**
 * The lab budgets (docs/v9/evidence/budgets.md): Lighthouse CI over the built site, served statically from its beta
 * build, or over the room shell, served by the API image from deploy/compose.yml. Prints each URL's median beside its
 * limit and exits 1 when Lighthouse CI's assertions (lighthouserc.cjs, and the slowed line in lighthouserc.line.cjs) fail. `bun scripts/budgets/lighthouse.ts
 * site|room`; `make lab-site`, `make lab-room`. NO_BUILD=1 starts the image that is already there (FPP_IMAGE).
 * A mobile run's CPU slowdown is calibrated to the host first (calibration.ts).
 */
import { existsSync, readdirSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { cpuSlowdown, FASTEST, SLOWEST } from './calibration'
import { asEdge } from './edge'
import load from './lighthouserc.cjs'
import line from './lighthouserc.line.cjs'

const root = resolve(import.meta.dir, '../..')
const lhci = join(root, 'node_modules/.bin/lhci')

/** The two passes: each its configuration file and, for a URL's path, the limit of each figure it holds. */
type Pass = {
  readonly name: 'simulated' | 'slowed line'
  readonly rc: string
  readonly limits: (url: string) => Readonly<Record<string, Assertion>>
  /** What the desktop preset needs beside it in this pass. */
  readonly desktop: readonly string[]
}
type Assertion = (typeof load.ci.assert.assertions)['largest-contentful-paint']

const PASSES: readonly Pass[] = [
  {
    name: 'simulated',
    rc: join(import.meta.dir, 'lighthouserc.cjs'),
    limits: () => load.ci.assert.assertions,
    desktop: [],
  },
  {
    name: 'slowed line',
    rc: join(import.meta.dir, 'lighthouserc.line.cjs'),
    limits: (url) =>
      line.ci.assert.assertMatrix.find((each) => new RegExp(each.matchingUrlPattern).test(url))
        ?.assertions ?? {},
    // The preset names a simulated line only (40 ms, 10 Mbit/s): the really slowed one gets those figures with the
    // factors Lighthouse applies to its mobile line.
    desktop: [
      '--settings.throttling.requestLatencyMs=150',
      '--settings.throttling.downloadThroughputKbps=9216',
      '--settings.throttling.uploadThroughputKbps=9216',
    ],
  },
]

/** The newest bundled headless shell in Playwright's cache. */
function headlessShell(): string {
  const caches = [
    process.env['PLAYWRIGHT_BROWSERS_PATH'],
    join(homedir(), 'Library/Caches/ms-playwright'),
    join(homedir(), '.cache/ms-playwright'),
  ].filter((cache): cache is string => cache !== undefined && existsSync(cache))
  for (const cache of caches) {
    const shells = readdirSync(cache)
      .filter((name) => name.startsWith('chromium_headless_shell-'))
      .toSorted((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    for (const shell of shells)
      for (const build of readdirSync(join(cache, shell))) {
        const binary = join(cache, shell, build, 'chrome-headless-shell')
        if (existsSync(binary)) return binary
      }
  }
  throw new Error('no headless shell: install it (make lab-site does), or set CHROME_PATH')
}
const env = { ...process.env, CHROME_PATH: process.env['CHROME_PATH'] ?? headlessShell() }

/** A target: where it answers, the paths measured per profile, and how to take it down. */
type Target = {
  readonly origin: string
  readonly profiles: readonly { readonly name: 'mobile' | 'desktop'; readonly paths: string[] }[]
  readonly stop: () => Promise<void>
}

function site(): Target {
  const dist = join(root, 'apps/site/dist/beta')
  if (!existsSync(join(dist, 'index.html')))
    throw new Error(`no beta build at ${dist}: run make site first`)
  const server = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    async fetch(request) {
      const path = new URL(request.url).pathname
      const name = path === '/' ? '/index.html' : extname(path) === '' ? `${path}.html` : path
      const file = Bun.file(join(dist, name))
      if (!(await file.exists())) return new Response('not found', { status: 404 })
      return asEdge(request, new Response(file, { headers: { 'content-type': file.type } }))
    },
  })
  return {
    origin: `http://127.0.0.1:${server.port}`,
    profiles: [
      { name: 'mobile', paths: ['/', '/guide', '/self-hosting'] },
      { name: 'desktop', paths: ['/'] },
    ],
    stop: () => server.stop(true),
  }
}

async function make(target: string, extra: Record<string, string>): Promise<void> {
  const run = Bun.spawn(['make', '--no-print-directory', target], {
    cwd: root,
    env: { ...process.env, ...extra },
    stdout: 'inherit',
    stderr: 'inherit',
  })
  if ((await run.exited) !== 0) throw new Error(`make ${target} exited ${run.exitCode}`)
}

/** The stack the end-to-end suite starts in image mode, on a port the system picks and with secrets of this run. */
async function room(): Promise<Target> {
  const probe = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: () => new Response() })
  const port = probe.port
  await probe.stop(true)
  // In front of the stack, what stands in front of the public one: an edge that compresses. The pages here open no socket.
  const edge = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    async fetch(request) {
      const { pathname, search } = new URL(request.url)
      const answer = await fetch(`http://127.0.0.1:${port}${pathname}${search}`, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        redirect: 'manual',
      })
      return asEdge(request, answer)
    },
  })
  const build = (process.env['NO_BUILD'] ?? '') === ''
  const image = build
    ? `fpp-api:budgets-${process.pid}`
    : (process.env['FPP_IMAGE'] ?? 'fpp-api:local')
  const origin = `http://127.0.0.1:${edge.port}`
  const stack = {
    V9_PROJECT: `fpp-budgets-${process.pid}`,
    FPP_PORT: String(port),
    FPP_IMAGE: image,
    POSTGRES_PASSWORD: crypto.randomUUID(),
    VISITOR_KEY: `${crypto.randomUUID()}${crypto.randomUUID()}`,
    ALLOWED_ORIGINS: origin,
    V9_UP_FLAGS: '--no-build',
  }
  // One removal, shared by the end of the run and a signal (a Ctrl-C, a slot's timeout). A run that is killed outright
  // is swept by the next one (make v9-sweep).
  let removal: Promise<void> | undefined
  const stop = () => {
    removal ??= (async () => {
      await edge.stop(true)
      await make('v9-down', stack)
      if (build) await Bun.spawn(['docker', 'image', 'rm', '--force', image]).exited
    })()
    return removal
  }
  for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.on(signal, () => void stop().finally(() => process.exit(130)))
  await make('v9-sweep', {})
  try {
    if (build) await make('v9-image', stack)
    await make('v9-up', stack)
  } catch (error) {
    await make('v9-logs', stack).catch(() => undefined)
    await stop()
    throw error
  }
  // A room just made, with nobody in it: a new visitor gets the shell and its join screen. An address no room holds ends
  // in another screen once it has answered, whose paint comes after the join screen's (docs/v9/evidence/budgets.md).
  const made = await fetch(`${origin}/api/rooms`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  if (made.status !== 201) {
    await stop()
    throw new Error(`POST /api/rooms answered ${made.status}`)
  }
  const { slug } = (await made.json()) as { readonly slug: string }
  return { origin, profiles: [{ name: 'mobile', paths: ['/room', `/room/${slug}`] }], stop }
}

async function lighthouse(args: string[], cwd: string, rc: string): Promise<number> {
  const run = Bun.spawn([lhci, ...args, `--config=${rc}`], {
    cwd,
    env,
    stdout: 'inherit',
    stderr: 'inherit',
  })
  return run.exited
}

type Node = { readonly selector?: string; readonly nodeLabel?: string }
type Item = { readonly type?: string; readonly node?: Node; readonly score?: number } & Node
type Report = {
  requestedUrl: string
  environment?: { benchmarkIndex?: number }
  configSettings?: { throttling?: { cpuSlowdownMultiplier?: number } }
  audits: Record<string, { numericValue?: number; details?: { items?: Item[] } }>
}

const METRICS = [
  ['largest-contentful-paint', 'LCP', (value: number) => `${Math.round(value)} ms`],
  ['cumulative-layout-shift', 'CLS', (value: number) => value.toFixed(3)],
  ['total-blocking-time', 'TBT', (value: number) => `${Math.round(value)} ms`],
] as const

async function reportsIn(directory: string): Promise<Report[]> {
  const results = join(directory, '.lighthouseci')
  return Promise.all(
    readdirSync(results)
      .filter((name) => name.startsWith('lhr-') && name.endsWith('.json'))
      .map(async (name) => JSON.parse(await readFile(join(results, name), 'utf8')) as Report),
  )
}

const median = (values: number[]) =>
  values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? Number.NaN

/** The flag that slows this host's CPU to the lab's phone, from the benchmark index of three runs of one page. */
async function calibrate(url: string): Promise<string> {
  const directory = await mkdtemp(join(work, 'calibration-'))
  const collected = await lighthouse(['collect', `--url=${url}`], directory, PASSES[0]!.rc)
  if (collected !== 0) throw new Error(`lhci collect (calibration) exited ${collected}`)
  const speed = median(
    (await reportsIn(directory)).map((each) => each.environment?.benchmarkIndex ?? Number.NaN),
  )
  const slowdown = cpuSlowdown(speed)
  const bound = slowdown === SLOWEST || slowdown === FASTEST ? ' (held at the bound)' : ''
  console.log(
    `lighthouse calibration: benchmark ${Math.round(speed)}, CPU slowed ${slowdown} times${bound}`,
  )
  return `--settings.throttling.cpuSlowdownMultiplier=${slowdown}`
}

/** Each URL's medians beside their limits, with the element behind a figure that is over. */
async function report(directory: string, profile: string, pass: Pass): Promise<void> {
  const reports = await reportsIn(directory)
  for (const url of new Set(reports.map((each) => each.requestedUrl))) {
    const runs = reports.filter((each) => each.requestedUrl === url)
    const path = new URL(url).pathname
    const over: string[] = []
    const limits = pass.limits(url)
    const figures = METRICS.flatMap(([audit, label, format]) => {
      const limit = limits[audit]?.[1].maxNumericValue
      if (limit === undefined) return []
      const value = median(runs.map((each) => each.audits[audit]?.numericValue ?? Number.NaN))
      if (!(value <= limit)) over.push(label)
      return [`${label} ${format(value)} / limit ${format(limit)}${value <= limit ? '' : ' OVER'}`]
    })
    // The host's speed as Lighthouse measured it and the slowdown the run applied, as the report itself records it.
    const speed = Math.round(runs[0]?.environment?.benchmarkIndex ?? Number.NaN)
    const slowdown = runs[0]?.configSettings?.throttling?.cpuSlowdownMultiplier
    console.log(
      `lighthouse ${pass.name} ${profile} ${path} (median of ${runs.length}, benchmark ${speed}, CPU ${slowdown}x): ${figures.join(', ')}`,
    )
    if (over.includes('LCP')) {
      const node = runs[0]?.audits['lcp-breakdown-insight']?.details?.items?.find(
        (item) => item.type === 'node',
      )
      console.log(`  largest paint: ${node?.selector ?? 'unknown'} "${node?.nodeLabel ?? ''}"`)
    }
    if (over.includes('CLS'))
      for (const item of runs[0]?.audits['layout-shifts']?.details?.items ?? [])
        console.log(
          `  shift: ${item.node?.selector ?? 'unknown'} (${(item.score ?? 0).toFixed(3)})`,
        )
  }
}

const which = process.argv[2]
if (which !== 'site' && which !== 'room') throw new Error('usage: lighthouse.ts site|room')
const target = which === 'site' ? site() : await room()
const work = await mkdtemp(join(tmpdir(), 'fpp-lighthouse-'))
let failed = false
try {
  const first = `${target.origin}${target.profiles[0]?.paths[0] ?? '/'}`
  const calibrated = await calibrate(first)
  for (const pass of PASSES)
    for (const profile of target.profiles) {
      const directory = await mkdtemp(join(work, `${profile.name}-`))
      const collected = await lighthouse(
        [
          'collect',
          ...profile.paths.map((path) => `--url=${target.origin}${path}`),
          // The desktop preset slows no CPU, so there is nothing to calibrate.
          ...(profile.name === 'desktop'
            ? ['--settings.preset=desktop', ...pass.desktop]
            : [calibrated]),
        ],
        directory,
        pass.rc,
      )
      if (collected !== 0) throw new Error(`lhci collect (${profile.name}) exited ${collected}`)
      await report(directory, profile.name, pass)
      if ((await lighthouse(['assert'], directory, pass.rc)) !== 0) failed = true
    }
} finally {
  await target.stop()
  await rm(work, { recursive: true, force: true })
}
if (failed) {
  console.error('over budget: see the lines marked OVER')
  process.exit(1)
}
