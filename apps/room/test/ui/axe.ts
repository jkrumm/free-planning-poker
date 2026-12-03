/**
 * axe in a mounted state (docs/v9/research/r09-testing-ci.md): a serious or critical finding fails, a moderate one is
 * printed. Every component test of the interface goes through this one helper.
 */
import { expect, type Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'
import { createRequire } from 'node:module'

const SOURCE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const line = (finding: AxeResults['violations'][number]): string =>
  `${finding.impact} ${finding.id}: ${finding.help} (${finding.nodes.map((node) => node.target.join(' ')).join(', ')})`

export async function accessibilityFindings(page: Page) {
  await page.addScriptTag({ path: SOURCE })
  const results = await page.evaluate(() =>
    (window as unknown as { axe: { run: () => Promise<AxeResults> } }).axe.run(),
  )
  const failing = results.violations.filter(
    (finding) => finding.impact === 'serious' || finding.impact === 'critical',
  )
  const moderate = results.violations.filter((finding) => finding.impact === 'moderate')
  return { failing: failing.map(line), moderate: moderate.map(line) }
}

export async function expectAccessible(page: Page, name: string): Promise<void> {
  const { failing, moderate } = await accessibilityFindings(page)
  for (const finding of moderate) console.log(`axe ${name}: ${finding}`)
  expect.soft(failing, `axe in ${name}`).toEqual([])
}
