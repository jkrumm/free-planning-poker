import { afterAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pruneBaselines } from './prune.ts'

const made = mkdtempSync(join(tmpdir(), 'fpp-prune-'))
afterAll(() => rmSync(made, { recursive: true, force: true }))

function dir(name: string, files: readonly string[]): string {
  const path = join(made, name)
  mkdirSync(path)
  for (const file of files) writeFileSync(join(path, file), '')
  return path
}

describe('a whole baseline update', () => {
  test('deletes the baselines no case compared, and only those', () => {
    const baselines = dir('baselines', ['kept.png', 'orphan.png'])
    expect(pruneBaselines(baselines, dir('seen', ['kept.png']))).toEqual(['orphan.png'])
    expect(readdirSync(baselines)).toEqual(['kept.png'])
  })

  test('deletes nothing when the run recorded no case', () => {
    const baselines = dir('untouched', ['kept.png'])
    expect(pruneBaselines(baselines, join(made, 'missing'))).toEqual([])
    expect(readdirSync(baselines)).toEqual(['kept.png'])
  })
})
