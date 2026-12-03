import { expect, test } from 'bun:test'
import { pageScriptBytes, scriptBudgetBytes } from './script-budget.ts'

// Random bytes do not compress, so the planted script weighs what it holds.
function plantedScript(bytes: number): string {
  return `<script>var x="${Buffer.from(crypto.getRandomValues(new Uint8Array(bytes))).toString('base64')}"</script>`
}

test('a planted script of 13 kB gzip is over the budget', () => {
  const weight = pageScriptBytes(`<!doctype html><title>x</title>${plantedScript(13 * 1024)}`)
  expect(weight).toBeGreaterThan(13 * 1024)
  expect(weight).toBeGreaterThan(scriptBudgetBytes)
})

test('the scripts of a page add up', () => {
  const one = pageScriptBytes(plantedScript(8 * 1024))
  const two = pageScriptBytes(plantedScript(8 * 1024) + plantedScript(8 * 1024))
  expect(one).toBeLessThan(scriptBudgetBytes)
  expect(two).toBeGreaterThan(scriptBudgetBytes)
})

test('data, a script with a src and an island are not counted', () => {
  const big = plantedScript(20 * 1024)
  expect(
    pageScriptBytes(`<script type="application/ld+json">${'{"a":"b"}'.repeat(2000)}</script>`),
  ).toBe(0)
  expect(pageScriptBytes('<script defer src="/api/u/p.js"></script>')).toBe(0)
  expect(pageScriptBytes(`<astro-island uid="1">${big}</astro-island>`)).toBe(0)
  expect(pageScriptBytes('<p>no script</p>')).toBe(0)
})
