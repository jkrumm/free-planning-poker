/**
 * axe in a mounted state (docs/v9/research/r09-testing-ci.md): a moderate, serious or critical finding fails. Every
 * component test of the interface goes through this one helper.
 */
import { expect, type Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'
import { createRequire } from 'node:module'

const SOURCE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const FAILS = new Set(['moderate', 'serious', 'critical'])

const line = (finding: AxeResults['violations'][number]): string =>
  `${finding.impact} ${finding.id}: ${finding.help} (${finding.nodes.map((node) => `${node.target.join(' ')} ${node.failureSummary}`).join(', ')})`

const run = async () =>
  (await (window as unknown as { axe: { run: () => Promise<AxeResults> } }).axe.run()).violations

export async function accessibilityFindings(page: Page) {
  await page.addScriptTag({ path: SOURCE })
  const violations = await page.evaluate(run)
  return violations.filter((finding) => FAILS.has(finding.impact ?? '')).map(line)
}

export async function expectAccessible(page: Page, name: string): Promise<void> {
  expect.soft(await accessibilityFindings(page), `axe in ${name}`).toEqual([])
}
