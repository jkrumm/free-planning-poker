import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cached, toolchainKey } from './lingui-cache.ts'

const root = mkdtempSync(join(tmpdir(), 'lingui-cache-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

describe('the compiled-message cache of the test preload', () => {
  test('compiles once for the same inputs and again when one of them changes', async () => {
    const directory = join(root, 'cache')
    let compiled = 0
    const compile = (source: string) =>
      cached(directory, ['toolchain', source], async () => {
        compiled += 1
        return `compiled ${source}`
      })

    expect(await compile('a')).toBe('compiled a')
    expect(await compile('a')).toBe('compiled a')
    expect(compiled).toBe(1)
    expect(await compile('b')).toBe('compiled b')
    expect(compiled).toBe(2)
  })

  test('the toolchain key changes with the content of a file that decides the output', () => {
    const lock = join(root, 'lock')
    writeFileSync(lock, 'macro@1')
    const before = toolchainKey([lock])
    writeFileSync(lock, 'macro@2')

    expect(toolchainKey([lock])).not.toBe(before)
  })
})
