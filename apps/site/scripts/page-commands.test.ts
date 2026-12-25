import { describe, expect, test } from 'bun:test'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { commandsOf, selfHostingPage } from './page-commands.ts'

const source = [
  '<pre data-commands="one"><code>echo "a" &amp;&amp; echo b &gt; c',
  'echo d</code></pre>',
  '<pre data-commands="two"><code>true</code></pre>',
].join('\n')

// Runs a block of the page as a shell would, in a directory holding a backup, with a `docker` that fails.
function runBlock(
  name: string,
  backup: string,
): { exit: number | null; left: string; calls: string } {
  const dir = mkdtempSync(join(tmpdir(), 'fpp-commands-'))
  try {
    writeFileSync(join(dir, 'docker'), '#!/bin/sh\necho "$@" >> calls\nexit 1\n')
    chmodSync(join(dir, 'docker'), 0o755)
    writeFileSync(join(dir, 'fpp-backup.sql.gz'), backup)
    writeFileSync(join(dir, 'calls'), '')
    const run = Bun.spawnSync(
      ['bash', '-c', commandsOf(readFileSync(selfHostingPage, 'utf8'), name)],
      { cwd: dir, env: { PATH: `${dir}:/usr/bin:/bin` } },
    )
    return {
      exit: run.exitCode,
      left: readFileSync(join(dir, 'fpp-backup.sql.gz'), 'utf8'),
      calls: readFileSync(join(dir, 'calls'), 'utf8'),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

describe("the page's backup and restore", () => {
  test('a failed dump exits non-zero and leaves the last backup as it was', () => {
    const { exit, left } = runBlock('backup', 'the last good backup')
    expect(exit).not.toBe(0)
    expect(left).toBe('the last good backup')
  })

  test('a damaged backup is never loaded', () => {
    expect(runBlock('restore', 'not a gzip file').calls).not.toContain('psql')
  })
})

describe('commandsOf', () => {
  test('returns one block as the shell reads it', () => {
    expect(commandsOf(source, 'one')).toBe('echo "a" && echo b > c\necho d\n')
    expect(commandsOf(source, 'two')).toBe('true\n')
  })

  test('names the blocks there are when one is missing', () => {
    expect(() => commandsOf(source, 'three')).toThrow('blocks: one, two')
  })

  test('the self-hosting page holds the blocks the workflow runs, each once', () => {
    const page = readFileSync(selfHostingPage, 'utf8')
    for (const name of ['start', 'backup', 'restore', 'update'])
      expect(commandsOf(page, name).length).toBeGreaterThan(0)
  })
})
