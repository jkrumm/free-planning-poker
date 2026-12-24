/**
 * What the room promises about itself, as tests: a literal in JSX fails the lint (basalt-ui's preset, set by the manifest's
 * languages), and every test id of the source is listed in e2e/TESTIDS.md.
 */
import { expect, test } from 'bun:test'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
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

  // The preset's rules apply to files under the room root only (overrides in .oxlintrc.basalt.json), so the planted file
  // sits at that path inside a private copy of the configuration: nothing is written into the checkout.
  const dir = mkdtempSync(join(tmpdir(), 'fpp-lint-'))
  try {
    for (const name of ['.oxlintrc.json', '.oxlintrc.base.json', '.oxlintrc.basalt.json']) {
      copyFileSync(join(root, name), join(dir, name))
    }
    symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'))
    mkdirSync(join(dir, 'apps/room/src'), { recursive: true })
    const run = (name: string, source: string) => {
      const path = join('apps/room/src', name)
      writeFileSync(join(dir, path), source)
      return Bun.spawnSync(['bun', 'lint', '--no-script', '-c', '.oxlintrc.json', path], {
        cwd: dir,
        stdout: 'pipe',
        stderr: 'pipe',
      })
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
  // packages/table (the picked table) or an arena entry, by the import of table-entry.ts.
  const source = readFileSync(join(root, 'apps/room/src/table-entry.ts'), 'utf8')
  const entryName = /@fpp\/arena-entries\/([a-z0-9-]+)'/.exec(source)?.[1]
  const mounted = /'@fpp\/table'/.test(source)
    ? 'packages/table/src'
    : entryName === undefined
      ? undefined
      : `arena/entries/${entryName}`
  expect(mounted).toBeDefined()
  for (const dir of ['apps/room/src', mounted as string]) {
    const sources = readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    // A render test sits beside its code and names ids it expects to be absent: it is no source.
    for (const entry of sources.filter(
      (file) => file.isFile() && file.name.endsWith('.tsx') && !file.name.endsWith('.test.tsx'),
    )) {
      const text = readFileSync(join(entry.parentPath, entry.name), 'utf8')
      // A literal, one chosen by a condition (`data-testid={revealed ? 'result' : undefined}`), or one handed to a part
      // as an attribute (`buttonAttributes: { 'data-testid': 'open-panel' }`).
      for (const match of text.matchAll(
        /data-testid=(?:"([a-z-]+)"|\{[^{}']*'([a-z-]+)'[^{}]*\})|'data-testid': '([a-z-]+)'/g,
      ))
        used.add((match[1] ?? match[2] ?? match[3]) as string)
      // A basalt part that sets the ids itself takes them as one object (`testIds={{ panel: 'kick-dialog' }}`).
      for (const [, object] of text.matchAll(/testIds=\{\{([^{}]*)\}\}/g))
        for (const [, id] of (object as string).matchAll(/'([a-z-]+)'/g)) used.add(id as string)
    }
  }
  expect([...used].filter((id) => !listed.has(id)).toSorted()).toEqual([])
  const testids = readFileSync(join(root, 'e2e/TESTIDS.md'), 'utf8')
  const rowIds = [...testids.matchAll(/^\| `([a-z-]+)`/gm)].map((match) => match[1] as string)
  expect(rowIds.filter((id) => !used.has(id)).toSorted()).toEqual([])
})
