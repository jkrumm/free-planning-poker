import { afterAll, beforeAll, describe, expect, spyOn, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { main, scanText } from './public-scan.ts'

// Red values are joined here, so that this tracked file holds none of them.
const ipv4 = [10, 1, 2, 3].join('.')
const filler = 'a1b2c3d4'.repeat(5)

const glue = (...parts: string[]): string => parts.join('')

const RED: Array<[rule: string, line: string]> = [
  ['ipv4', `server = ${ipv4}`],
  ['ipv4', `listen ${ipv4}:8080.`],
  ['tailnet-host', ['box', 'tail1234', 'ts', 'net'].join('.')],
  ['internal-host', ['nas', 'home', 'arpa'].join('.')],
  ['internal-host', glue('http:', '//', ['db', 'internal'].join('.'), '/x')],
  ['internal-host', glue(['printer', 'lan'].join('.'), ':631')],
  ['token:npm', glue('npm', '_', filler)],
  ['token:github', glue('gh', 'p_', filler)],
  ['token:github', glue('github', '_pat_', filler)],
  ['token:sk', glue('sk', '-', filler)],
  ['token:slack', glue('xox', 'b-', filler)],
  ['token:aws', glue('AK', 'IA', 'ABCD1234'.repeat(2))],
  ['token:pem', glue('-----BEGIN ', 'PRIVATE', ' KEY-----')],
  ['token:jwt', glue('ey', 'J', filler, '.', filler, '.sig')],
  ['token:assigned-secret', `API_TOKEN=${filler}`],
  ['token:assigned-secret', `"clientSecret": "${filler}"`],
  ...[':=', '::=', ':::=', '?=', '+='].map((operator): [string, string] => [
    'token:assigned-secret',
    `export API_KEY ${operator} ${filler}`,
  ]),
  ['op-reference', glue('op:', '//', 'vault/item/field')],
]

const GREEN = [
  'HOST=0.0.0.0 and http://127.0.0.1:3000 and 192.0.2.7',
  'versions 1.2.3, 1.2.3.4.5 and 999.1.1.1',
  '.claude/settings.local.json and .env.local and config.internal.value',
  'const token = readTokenFromEnvironmentVariable',
  'an `op://` reference is refused',
  'uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
]

let root: string
beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'public-scan-'))
})
afterAll(async () => {
  await rm(root, { recursive: true, force: true })
})

/** A git repository that tracks `files`. */
async function repo(name: string, files: Record<string, string>): Promise<string> {
  const dir = join(root, name)
  for (const [path, text] of Object.entries(files)) await Bun.write(join(dir, path), text)
  for (const args of [
    ['init', '--quiet'],
    ['add', '--all'],
  ]) {
    expect(Bun.spawnSync(['git', ...args], { cwd: dir }).exitCode).toBe(0)
  }
  return dir
}

async function run(dir: string): Promise<{ code: number; output: string }> {
  const lines: string[] = []
  const log = spyOn(console, 'log').mockImplementation((line) => void lines.push(String(line)))
  const error = spyOn(console, 'error').mockImplementation((line) => void lines.push(String(line)))
  try {
    return { code: await main([dir]), output: lines.join('\n') }
  } finally {
    log.mockRestore()
    error.mockRestore()
  }
}

describe('scanText', () => {
  test.each(RED)('reports %s', (rule, line) => {
    expect(scanText('file', line).map((finding) => finding.rule)).toContain(rule)
  })

  test.each(GREEN)('passes: %s', (line) => {
    expect(scanText('file', line)).toEqual([])
  })
})

describe('the public scan', () => {
  test('is red for an address and a token, and prints neither', async () => {
    const dir = await repo('red', {
      'notes.md': `one\n${ipv4}\n`,
      'src/env': `${glue('npm', '_', filler)}\n`,
    })
    const { code, output } = await run(dir)
    expect(code).toBe(1)
    expect(output).toContain('notes.md:2: ipv4 (')
    expect(output).toContain('src/env:1: token:npm (npm_…)')
    expect(output).not.toContain(ipv4)
    expect(output).not.toContain(filler)
  })

  test('is green without them, and leaves untracked and binary files alone', async () => {
    const dir = await repo('green', { 'a.md': GREEN.join('\n'), blob: `\0${ipv4}` })
    await Bun.write(join(dir, 'untracked'), ipv4)
    expect((await run(dir)).code).toBe(0)
  })

  test('reads a file whose only NUL byte lies past its first 8000 bytes, and scans it', async () => {
    const dir = await repo('late-nul', {
      'notes.md': `${'x'.repeat(8000)}\0\n${glue('npm', '_', filler)}\n`,
    })
    const { code, output } = await run(dir)
    expect(code).toBe(1)
    expect(output).toContain('notes.md:2: token:npm (npm_…)')
  })

  test('passes over a tracked file that was deleted and not yet staged', async () => {
    const dir = await repo('deleted', { 'kept.md': 'kept', 'gone.md': ipv4 })
    await rm(join(dir, 'gone.md'))
    expect((await run(dir)).code).toBe(0)
  })

  test('is red where there is no repository', async () => {
    const { code, output } = await run(root)
    expect(code).toBe(1)
    expect(output).toContain('public scan failed: ')
  })

  test('is red when it has nothing to scan', async () => {
    const dir = join(root, 'empty')
    await Bun.write(join(dir, 'untracked'), '')
    expect(Bun.spawnSync(['git', 'init', '--quiet'], { cwd: dir }).exitCode).toBe(0)
    expect((await run(dir)).output).toContain('no tracked file to scan')
  })
})
