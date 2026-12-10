import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expectEveryFrameRenders, floorShare } from '../test/floor.tsx'

describe('the floor of the scorecard, where no browser is needed', () => {
  const sources = readdirSync(import.meta.dir).filter(
    (file) => /\.(tsx?|css)$/.test(file) && !file.includes('.test.'),
  )

  test('no colour literal: every colour is a token', () => {
    const literals = sources.flatMap((file) =>
      [
        ...readFileSync(join(import.meta.dir, file), 'utf8').matchAll(
          /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(/gi,
        ),
      ].map((match) => `${file}: ${match[0]}`),
    )
    expect(literals).toEqual([])
  })

  // One test per scenario: the loop as one test took 12 s of CPU on a step host and 30 s beside another worker, which is bun's timeout here.
  for (const scenario of floorShare(0))
    test(`every frame of ${scenario.id} renders in every container`, () =>
      expectEveryFrameRenders(scenario))
})
