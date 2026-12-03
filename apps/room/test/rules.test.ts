/**
 * What the room promises about itself, as tests: a literal in JSX fails the lint (basalt-ui's preset, set by the manifest's
 * languages), and every test id of the source is listed in e2e/TESTIDS.md.
 */
import { expect, test } from 'bun:test'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dirname, '../../..')

test('literal text in JSX fails basalt-ui lint in the room app', () => {
  // The preset sets `react/jsx-no-literals` because the manifest declares two or more languages (rule strings.md).
  const manifest = JSON.parse(readFileSync(join(root, '.basalt/manifest.json'), 'utf8')) as {
    locales?: string[]
    roots: Record<string, string>
  }
  expect(manifest.roots['apps/room/src']).toBe('app')
  expect(manifest.locales?.length).toBeGreaterThanOrEqual(2)

  const dir = mkdtempSync(join(tmpdir(), 'fpp-lint-'))
  try {
    const run = (name: string, source: string) => {
      writeFileSync(join(dir, name), source)
      return Bun.spawnSync(
        ['bunx', '--no-install', 'oxlint', '-c', join(root, '.oxlintrc.json'), join(dir, name)],
        { cwd: root, stdout: 'pipe', stderr: 'pipe' },
      )
    }
    const planted = run('planted.tsx', 'export const A = () => <p>Reveal cards</p>\n')
    expect(planted.exitCode).toBe(1)
    expect(planted.stdout.toString()).toContain('jsx-no-literals')
    const clean = run('clean.tsx', 'export const A = (props: { t: string }) => <p>{props.t}</p>\n')
    expect(clean.exitCode).toBe(0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('e2e/TESTIDS.md lists every test id of the source, and only those', () => {
  const listed = new Set(
    [...readFileSync(join(root, 'e2e/TESTIDS.md'), 'utf8').matchAll(/`([a-z][a-z-]+)`/g)].map(
      (match) => match[1] as string,
    ),
  )
  const used = new Set<string>()
  // The room's own source and the table it mounts: the table draws the hand, whose ids the suite selects too.
  const mounted = /@fpp\/arena-entries\/([a-z0-9-]+)'/.exec(
    readFileSync(join(root, 'apps/room/src/table-entry.ts'), 'utf8'),
  )?.[1]
  expect(mounted).toBeDefined()
  for (const dir of ['apps/room/src', `arena/entries/${mounted}`]) {
    const sources = readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    for (const entry of sources.filter((file) => file.isFile() && file.name.endsWith('.tsx'))) {
      const text = readFileSync(join(entry.parentPath, entry.name), 'utf8')
      for (const match of text.matchAll(/data-testid="([a-z-]+)"/g)) used.add(match[1] as string)
    }
  }
  expect([...used].filter((id) => !listed.has(id)).toSorted()).toEqual([])
  const testids = readFileSync(join(root, 'e2e/TESTIDS.md'), 'utf8')
  const rowIds = [...testids.matchAll(/^\| `([a-z-]+)`/gm)].map((match) => match[1] as string)
  expect(rowIds.filter((id) => !used.has(id)).toSorted()).toEqual([])
})
