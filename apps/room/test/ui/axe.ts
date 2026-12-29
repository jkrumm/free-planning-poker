/**
 * axe in a mounted state (docs/v9/research/r09-testing-ci.md): a moderate, serious or critical finding fails. Every
 * component test of the interface goes through this one helper.
 */
import { expect, type Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'
import { createRequire } from 'node:module'

const SOURCE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const FAILS = new Set(['moderate', 'serious', 'critical'])

/** The two rules a basalt-ui 3.75 Sheet head breaks: its `header` counts as a second banner beside the phone bar. */
const BANNER_RULES = new Set(['landmark-no-duplicate-banner', 'landmark-unique'])

/**
 * Waiver, upstream:issue_12787 (the fix is on basalt-ui master, not in any release yet; issue_12803 was its report).
 * A banner is waived only when every other banner axe relates to it is a Sheet head; any other banner still fails.
 * Remove this with the basalt-ui release that carries the fix, and bump the pin in the same change.
 */
type Node = AxeResults['violations'][number]['nodes'][number]

const isSheetHead = (related: { html: string } | undefined) =>
  related?.html.includes('data-panel="header"') === true

const isBannerWithSheetHeads = (node: Node) => {
  const related = node.any.flatMap((check) => check.relatedNodes)
  return related.length > 0 && related.every(isSheetHead)
}

const withoutSheetHeadBanner = (finding: AxeResults['violations'][number]) => {
  if (!BANNER_RULES.has(finding.id)) return [finding]
  const nodes = finding.nodes.filter((node) => !isBannerWithSheetHeads(node))
  return nodes.length === 0 ? [] : [{ ...finding, nodes }]
}

const line = (finding: AxeResults['violations'][number]): string =>
  `${finding.impact} ${finding.id}: ${finding.help} (${finding.nodes.map((node) => `${node.target.join(' ')} ${node.failureSummary}`).join(', ')})`

const run = async () =>
  (await (window as unknown as { axe: { run: () => Promise<AxeResults> } }).axe.run()).violations

export async function accessibilityFindings(page: Page) {
  await page.addScriptTag({ path: SOURCE })
  const violations = await page.evaluate(run)
  return violations
    .flatMap(withoutSheetHeadBanner)
    .filter((finding) => FAILS.has(finding.impact ?? ''))
    .map(line)
}

export async function expectAccessible(page: Page, name: string): Promise<void> {
  expect.soft(await accessibilityFindings(page), `axe in ${name}`).toEqual([])
}
