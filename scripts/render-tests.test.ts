import { afterAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { changedFiles, leaveOut } from './render-tests.ts'

const made: string[] = []
afterAll(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true })
})

/** A repository with one commit that `origin/master` points at. */
function repository(): {
  dir: string
  put: (path: string) => void
  git: (...args: string[]) => void
} {
  const dir = mkdtempSync(join(tmpdir(), 'fpp-render-tests-'))
  made.push(dir)
  const git = (...args: string[]) => {
    // without the caller's GIT_DIR and the like, which would point these commands at its repository
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')),
    )
    const run = Bun.spawnSync(
      ['git', '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args],
      { cwd: dir, env },
    )
    if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  }
  const put = (path: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), String(Math.random()))
  }
  git('init', '--quiet')
  put('README.md')
  put('apps/room/src/a.tsx')
  git('add', '.')
  git('commit', '--quiet', '-m', 'one')
  git('update-ref', 'refs/remotes/origin/master', 'HEAD')
  return { dir, put, git }
}

describe('what the render tests are left out for', () => {
  test('a change that cannot reach them', () => {
    expect(
      leaveOut(['docs/a.md', 'apps/api/src/a.ts', 'apps/site/src/a.astro', 'e2e/suite/a.ts']),
    ).toBe(true)
  })

  test('a change of Markdown or of the browser harness, even under an input', () => {
    expect(
      leaveOut([
        'apps/room/AGENTS.md',
        'packages/table/AGENTS.md',
        'apps/room/test/ui/cases.ts',
        'apps/room/test/ui/shots/a.png',
      ]),
    ).toBe(true)
  })

  test.each([
    'apps/room/src/shell/a.tsx',
    'apps/room/test/harness.tsx',
    'packages/room-core/src/view.ts',
    'packages/i18n/locales/home/de.po',
    'package.json',
    'bun.lock',
    'bunfig.toml',
    'tsconfig.dom.json',
    'scripts/test-memory-guard.ts',
    'Makefile',
  ])('not for a change of %s', (file) => {
    expect(leaveOut(['docs/a.md', file])).toBe(false)
  })

  test('not where nothing changed, nor where git cannot say', () => {
    expect(leaveOut([])).toBe(false)
    expect(leaveOut(null)).toBe(false)
  })
})

describe('the changed files', () => {
  test('are those committed since origin/master, edited and new', () => {
    const { dir, put, git } = repository()
    put('docs/committed.md')
    git('add', '.')
    git('commit', '--quiet', '-m', 'two')
    put('apps/room/src/a.tsx')
    put('docs/new.md')
    expect(changedFiles(dir)?.toSorted()).toEqual([
      'apps/room/src/a.tsx',
      'docs/committed.md',
      'docs/new.md',
    ])
  })

  test('name both sides of a move', () => {
    const { dir, git } = repository()
    mkdirSync(join(dir, 'docs'))
    git('mv', 'apps/room/src/a.tsx', 'docs/a.tsx')
    expect(changedFiles(dir)?.toSorted()).toEqual(['apps/room/src/a.tsx', 'docs/a.tsx'])
  })

  test('are unknown without origin/master', () => {
    const { dir, git } = repository()
    git('update-ref', '-d', 'refs/remotes/origin/master')
    expect(changedFiles(dir)).toBeNull()
  })
})

// A step host runs a lead's own check-fast in a container that sets CI=true; the factory's FACTORY_STEP_CORES tells it apart.
describe('the unit step of make check-fast', () => {
  // A stand-in for bun answers the selection make asks for, so what it finds does not depend on the branch's own diff.
  const stub = mkdtempSync(join(tmpdir(), 'fpp-render-stub-'))
  made.push(stub)
  writeFileSync(join(stub, 'bun'), '#!/bin/sh\necho --render-left-out\n', { mode: 0o755 })

  const unitStep = (env: Record<string, string>): string => {
    const {
      CI: _ci,
      FACTORY_STEP_CORES: _cores,
      LANE_APP: _app,
      MAKEFLAGS: _flags,
      MAKELEVEL: _level,
      ...rest
    } = process.env
    const run = Bun.spawnSync(['make', '-n', 'check-fast-steps'], {
      cwd: join(import.meta.dir, '..'),
      env: { ...rest, PATH: `${stub}:${process.env['PATH']}`, ...env },
    })
    if (run.exitCode !== 0) throw new Error(run.stderr.toString())
    const line = run.stdout
      .toString()
      .split('\n')
      .find((l) => l.includes('bun test '))
    if (line === undefined) throw new Error('check-fast-steps runs no bun test')
    return line
  }

  test('runs every test in CI', () => {
    expect(unitStep({ CI: 'true' })).not.toContain('--render-left-out')
    expect(unitStep({ CI: 'true', LANE_APP: 'true' })).not.toContain('--render-left-out')
  })

  test('selects render tests in CI without lane app', () => {
    expect(unitStep({ CI: 'true', LANE_APP: 'false' })).toContain('--render-left-out')
  })

  test('selects render tests on a step host, as on the mini', () => {
    expect(unitStep({ CI: 'true', FACTORY_STEP_CORES: '10' })).toContain('--render-left-out')
  })

  test('measures no coverage anywhere', () => {
    expect(unitStep({ CI: 'true' })).not.toContain('--coverage')
  })
})
