import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { outputRoot, realOutputs } from './output.ts'

// A browser asks the origin root for /favicon.ico whatever the page names; the Worker serves it from the build.
test.each(realOutputs)('the %s build serves /favicon.ico', (output) => {
  expect(existsSync(join(outputRoot(output), 'favicon.ico'))).toBe(true)
})
