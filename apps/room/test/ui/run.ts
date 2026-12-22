/**
 * Runs the interface tests in the pinned Playwright image: `bun apps/room/test/ui/run.ts <test|shots|update>`, from the
 * Makefile, after the harness page is built. Inside that image already (UI_IN_IMAGE, set by step.Dockerfile: the factory's
 * step hosts run the harness there) every mode runs in place, needs no Docker and writes into the worktree, where
 * project.yaml's `returns` picks it up. Otherwise nothing is mounted, because a host's Docker may not see the checkout (the
 * mini's does not): the little the tests need is staged in a temporary directory, copied into a container with no
 * network, and what the run wrote is copied back. `STATES`, `UI_SWEEP`, `UI_SHARD` and `FACTORY_JUNIT_DIR` come from the environment.
 */
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pruneBaselines } from './prune.ts'

const mode = process.argv[2]
if (mode !== 'test' && mode !== 'shots' && mode !== 'update')
  throw new Error('usage: run.ts <test|shots|update>')
const inImage = process.env['UI_IN_IMAGE'] === '1'
const image = process.env['UI_IMAGE']
if (!inImage && !image)
  throw new Error('UI_IMAGE is not set: run through make ui-test, ui-shots or ui-shots-update')

const root = resolve(import.meta.dirname, '../../../..')
const app = join(root, 'apps/room')
const baselines = join(import.meta.dirname, 'baselines')
const states = process.env['STATES'] ?? ''
const junit = process.env['FACTORY_JUNIT_DIR'] ?? ''
/** The container's memory ceiling: a cgroup OOM ends this container alone, where a host-wide OOM would take the VM's other tenants. Playwright reads the same figure (FACTORY_STEP_MEM_MIB) and picks its workers from it. */
const MEMORY_MIB = 1280 * Number(process.env['UI_WORKERS'] || 1)

/** The directory of a package as `from` resolves it. */
const packageDir = (name: string, from: string): string =>
  dirname(createRequire(join(from, 'package.json')).resolve(`${name}/package.json`))

function stage(into: string): void {
  const copy = (from: string, to: string) =>
    cpSync(from, join(into, to), { recursive: true, dereference: true })
  const test = packageDir('@playwright/test', app)
  const playwright = packageDir('playwright', test)
  copy(test, 'apps/room/node_modules/@playwright/test')
  copy(playwright, 'apps/room/node_modules/playwright')
  copy(packageDir('playwright-core', playwright), 'apps/room/node_modules/playwright-core')
  copy(packageDir('axe-core', app), 'apps/room/node_modules/axe-core')
  // The catalogue imports the arena's scenarios; Playwright compiles TypeScript outside node_modules alone.
  copy(join(root, 'packages/table/package.json'), 'packages/table/package.json')
  copy(join(root, 'packages/table/src'), 'packages/table/src')
  mkdirSync(join(into, 'apps/room/node_modules/@fpp'))
  symlinkSync('../../../../packages/table', join(into, 'apps/room/node_modules/@fpp/table'))
  // The overflow check the end-to-end polish suite shares; it imports Playwright's types alone.
  copy(join(root, 'packages/test-kit/package.json'), 'packages/test-kit/package.json')
  copy(join(root, 'packages/test-kit/src/overflow.ts'), 'packages/test-kit/src/overflow.ts')
  symlinkSync('../../../../packages/test-kit', join(into, 'apps/room/node_modules/@fpp/test-kit'))
  copy(join(app, 'package.json'), 'apps/room/package.json')
  cpSync(import.meta.dirname, join(into, 'apps/room/test/ui'), {
    recursive: true,
    filter: (path) => path !== baselines,
  })
  mkdirSync(join(into, 'apps/room/test/ui/baselines'))
  // An update takes them too: it rewrites only the ones that differ.
  if (mode !== 'shots')
    cpSync(baselines, join(into, 'apps/room/test/ui/baselines'), { recursive: true })
  mkdirSync(join(into, 'apps/room/ui-shots'))
  mkdirSync(join(into, 'apps/room/ui-results'))
  mkdirSync(join(into, 'junit'))
}

const docker = (args: readonly string[], quiet = true) =>
  Bun.spawnSync(['docker', ...args], { stdout: quiet ? 'pipe' : 'inherit', stderr: 'inherit' })

function must(args: readonly string[]): string {
  const done = docker(args)
  if (done.exitCode !== 0) throw new Error(`docker ${args[0]} failed`)
  return done.stdout?.toString().trim() ?? ''
}

/** After an update: only a green run of every case knows which baselines lost theirs. */
function prune(exitCode: number): void {
  if (mode !== 'update' || states !== '' || process.env['UI_SHARD'] || exitCode !== 0) return
  for (const file of pruneBaselines(baselines, join(app, 'ui-results/seen')))
    console.log(`deleted ${file}: no case compares it`)
}

if (inImage) {
  // A step host is handed what the worktree holds of the returned directories: an earlier run's output goes first.
  for (const out of ['ui-shots', 'ui-results'])
    rmSync(join(app, out), { recursive: true, force: true })
  const run = Bun.spawnSync(
    ['node', 'node_modules/@playwright/test/cli.js', 'test', '-c', 'test/ui/playwright.config.ts'],
    {
      cwd: app,
      env: { ...process.env, UI_MODE: mode },
      stdout: 'inherit',
      stderr: 'inherit',
    },
  )
  // A run killed by a signal has no exit code: it failed.
  const exitCode = run.exitCode ?? 1
  prune(exitCode)
  process.exit(exitCode)
}

const staged = mkdtempSync(join(tmpdir(), 'fpp-ui-'))
let container: string | undefined
let code = 1
try {
  stage(staged)
  container = must([
    'create',
    '--init',
    '--ipc=host',
    '--network=none',
    `--memory=${MEMORY_MIB}m`,
    `--memory-swap=${MEMORY_MIB}m`,
    `--env=FACTORY_STEP_MEM_MIB=${MEMORY_MIB}`,
    '--workdir=/work/apps/room',
    '--env=CI',
    '--env=STATES',
    '--env=UI_SWEEP',
    '--env=UI_WORKERS',
    '--env=UI_SHARD',
    `--env=UI_MODE=${mode}`,
    ...(junit === '' ? [] : ['--env=FACTORY_JUNIT_DIR=/work/junit']),
    image as string,
    'sh',
    '-c',
    'node node_modules/@playwright/test/cli.js test -c test/ui/playwright.config.ts; code=$?; ' +
      'echo "peak memory of the container: $(( $(cat /sys/fs/cgroup/memory.peak) / 1048576 )) MiB"; exit $code',
  ])
  must(['cp', `${staged}/.`, `${container}:/work`])
  // A client killed by a signal has no exit code: the run failed.
  code = docker(['start', '--attach', container], false).exitCode ?? 1

  const back = (from: string, to: string) => {
    mkdirSync(to, { recursive: true })
    must(['cp', `${container}:/work/${from}/.`, to])
  }
  for (const out of ['ui-shots', 'ui-results']) {
    rmSync(join(app, out), { recursive: true, force: true })
    back(`apps/room/${out}`, join(app, out))
  }
  if (mode === 'update') {
    back('apps/room/test/ui/baselines', baselines)
    prune(code)
  }
  if (junit !== '') back('junit', junit)
} finally {
  if (container !== undefined) docker(['rm', '--force', container])
  rmSync(staged, { recursive: true, force: true })
}
process.exit(code)
