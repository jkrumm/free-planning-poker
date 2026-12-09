/**
 * The room's clock must be read at every render. React Compiler caches an expression on what it reads, and
 * `timers.now()` reads nothing it can see change: compiled, `useRoomClock(null)` kept the time of its first render,
 * which is before the welcome, so the table stayed inside its quiet time for good and no cue ever sounded (Issue 6083).
 * Bun runs the sources without the compiler, so this test runs the compiler the build uses over the hook.
 */
import { transformSync } from '@babel/core'
import reactCompiler from 'babel-plugin-react-compiler'
import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('./use-room-clock.ts', import.meta.url), 'utf8')

describe('useRoomClock under the React Compiler', () => {
  test('is left uncompiled, so it returns the time of this render and not of an earlier one', () => {
    const compiled = transformSync(source, {
      filename: 'use-room-clock.ts',
      parserOpts: { plugins: ['typescript'] },
      plugins: [reactCompiler],
      configFile: false,
      babelrc: false,
    })?.code
    expect(compiled).toBeDefined()
    expect(compiled).not.toContain('react/compiler-runtime')
  })
})
