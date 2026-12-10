import { afterAll, beforeAll, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const GUARD = resolve(import.meta.dirname, 'test-memory-guard.ts')

let directory = ''
beforeAll(() => {
  directory = mkdtempSync(join(tmpdir(), 'fpp-memory-guard-'))
  // A test that grows in one synchronous loop: no test timeout and no timer of its own thread could stop it.
  writeFileSync(
    join(directory, 'leak.test.ts'),
    `import { test } from 'bun:test'
test('leaks', () => {
  const kept: Buffer[] = []
  for (;;) kept.push(Buffer.alloc(8 * 1024 * 1024, 1))
})`,
  )
  // Each memory reserves about 4 GiB of address space and touches a page; the wait lets the guard's timer read it.
  writeFileSync(
    join(directory, 'wasm.test.ts'),
    `import { expect, test } from 'bun:test'
test('reserves', async () => {
  const kept = [new WebAssembly.Memory({ initial: 1 }), new WebAssembly.Memory({ initial: 1 })]
  await Bun.sleep(500)
  expect(kept).toHaveLength(2)
})`,
  )
  writeFileSync(
    join(directory, 'small.test.ts'),
    `import { expect, test } from 'bun:test'
test('stays small', () => expect(Buffer.alloc(1024 * 1024, 1)).toHaveLength(1024 * 1024))`,
  )
})
afterAll(() => rmSync(directory, { recursive: true, force: true }))

/** A `bun test` of one fixture file with the guard as its preload, in a directory outside the checkout. */
const run = async (file: string, limitMib: number) => {
  const child = Bun.spawn(['bun', 'test', file, '--preload', GUARD, '--timeout=30000'], {
    cwd: directory,
    env: { ...process.env, FPP_TEST_MEM_LIMIT_MIB: String(limitMib) },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const [out, err, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { code, output: out + err }
}

test('a test that leaks is stopped, and the message names the limit', async () => {
  const { code, output } = await run('leak.test.ts', 384)
  expect(code).not.toBe(0)
  expect(output).toContain('over its limit of 384 MiB')
  expect(output).toContain('FPP_TEST_MEM_LIMIT_MIB')
  expect(output).not.toContain('pass')
})

test('memory a test only reserves, as a WebAssembly module does, is not counted', async () => {
  const { code, output } = await run('wasm.test.ts', 1024)
  expect(output).toContain('1 pass')
  expect(code).toBe(0)
})

test('a test within the limit runs as it did', async () => {
  const { code, output } = await run('small.test.ts', 1024)
  expect(output).toContain('1 pass')
  expect(code).toBe(0)
})
