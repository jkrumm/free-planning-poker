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

// An open sheet's head is a <header> beside the page's own, which axe counts as a second banner: basalt-ui's to fix
// (upstream:issue_12787). Only the two landmark findings are left out, and only while a sheet's head is in the page.
const run = async () => {
  const { violations } = await (
    window as unknown as { axe: { run: () => Promise<AxeResults> } }
  ).axe.run()
  const sheetHead = document.querySelector('[data-name=sheet-content] header[data-panel=header]')
  return violations.filter(
    (finding) =>
      sheetHead === null ||
      !['landmark-no-duplicate-banner', 'landmark-unique'].includes(finding.id),
  )
}

export async function accessibilityFindings(page: Page) {
  await page.addScriptTag({ path: SOURCE })
  const violations = await page.evaluate(run)
  return violations.filter((finding) => FAILS.has(finding.impact ?? '')).map(line)
}

export async function expectAccessible(page: Page, name: string): Promise<void> {
  expect.soft(await accessibilityFindings(page), `axe in ${name}`).toEqual([])
}
