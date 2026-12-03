/**
 * Every case of cases.ts: mounted by name, a screenshot where the case has one, then axe and the overflow check.
 * `UI_MODE`: `test` compares each screenshot with its baseline, `update` rewrites the baselines, `shots` only writes
 * the PNGs. The PNG of a case is written before anything is asserted, so a failing case still shows its screen.
 */
import { expect, test } from '@playwright/test'
import { join } from 'node:path'
import { expectAccessible } from './axe.ts'
import { CASES, nameOf, selectCases } from './cases.ts'
import { mount } from './mount.ts'
import { expectNoOverflow } from './overflow.ts'
import { MODE, SHOTS_DIR } from './paths.ts'

/**
 * The comparison: a pixel differs when its colour is off by more than 0.2 (pixelmatch's YIQ distance, Playwright's
 * default), and one differing pixel fails. The same image on the same architecture (arm64 here and in CI) renders the
 * same bytes, so there is nothing to allow for.
 */
const COMPARISON = { threshold: 0.2, maxDiffPixels: 0 }

const selected = selectCases(CASES, process.env['STATES']).filter(
  (item) => MODE !== 'shots' || item.shot,
)
if (selected.length === 0) throw new Error(`STATES=${process.env['STATES']} matches no case`)

for (const item of selected) {
  const name = nameOf(item)
  test(name, async ({ page }) => {
    await mount(page, item)
    if (item.shot) {
      const png = await page.screenshot({
        path: join(SHOTS_DIR, `${name}.png`),
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
      })
      if (MODE !== 'shots') expect.soft(png).toMatchSnapshot(`${name}.png`, COMPARISON)
    }
    await expectAccessible(page, name)
    await expectNoOverflow(page, item)
  })
}
