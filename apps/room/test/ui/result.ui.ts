/**
 * The result view at the sizes of row v9-room-result-responsive (docs/v9/evidence/room-verdict-2.md, Result view): a
 * phone's Room sheet at its opening rest, and the result card on a tablet and a laptop. Every case runs the overflow check
 * and the list scroll check; axe runs on a screenshot case only, so the checked light cases with no baseline run no axe. A few
 * are screenshots with a baseline. `ui-shots STATES=result--` writes all of them.
 */
import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { overflowFindings } from '@fpp/test-kit/overflow'
import { SCENARIOS as PLAYED } from '@fpp/table/scenarios'
import { expectAccessible } from './axe.ts'
import { matchesStates, STATES } from './cases.ts'
import { resultName, runsResult, SCENARIOS, shotOf, SIZES } from './result-cases.ts'
import { mount } from './mount.ts'
import { markBaseline, MODE, SHOTS_DIR } from './paths.ts'

type Box = { readonly top: number; readonly bottom: number; readonly right: number }

/** What the sheet shows of its segment: from the segment tabs' foot to the dock's next step. */
async function sheetWindow(page: Page): Promise<{ top: number; bottom: number }> {
  const tabs = await page.getByRole('tablist').last().boundingBox()
  const next = await page.getByTestId('sheet-primary').boundingBox()
  if (tabs === null || next === null) throw new Error('the Room sheet is not open')
  return { top: tabs.y + tabs.height, bottom: next.y }
}

const box = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element): Box => {
      const found = element.getBoundingClientRect()
      return { top: found.top, bottom: found.bottom, right: found.right }
    })

const pattern = process.env['STATES'] ?? ''
for (const size of SIZES)
  for (const scenario of SCENARIOS)
    for (const theme of ['light', 'dark'] as const) {
      const shot = shotOf(scenario, size, theme)
      const name = resultName(scenario, size.id, theme)
      if (!runsResult(scenario, size, theme, MODE === 'shots')) continue
      if (pattern !== '' && !matchesStates(name, pattern)) continue
      test(name, async ({ page }) => {
        const state = STATES.find((one) => one.feature === 'room' && one.name === scenario)!
        await mount(page, { state, width: size.width, height: size.height, theme, locale: 'en' })
        const phone = size.width < 700
        if (phone) {
          await page.getByTestId('phone-outcome').click()
          await page.getByTestId('result').first().waitFor()
        }

        if (phone) {
          // The sheet's opening rest shows the answer and the first row whole, whatever the screen's height.
          await expect(
            page.getByTestId('result-summary'),
            'the Room sheet leads with the average and the decision',
          ).toBeVisible({ timeout: 2000 })
          const shown = await sheetWindow(page)
          const summary = await box(page, '[data-testid=result-summary]')
          expect(summary.top, 'the summary starts in the sheet').toBeGreaterThanOrEqual(
            shown.top - 1,
          )
          expect(summary.bottom, 'the summary ends in the sheet').toBeLessThanOrEqual(
            shown.bottom + 1,
          )
          const chip = await box(page, '[data-testid=result] [data-face]')
          expect(chip.top, "the first row's card starts in the sheet").toBeGreaterThanOrEqual(
            shown.top,
          )
          expect(chip.bottom, "the first row's card ends in the sheet").toBeLessThanOrEqual(
            shown.bottom,
          )
        } else {
          // The spectators' card under it is a lazy chunk of its own with no mark while it loads: a shot taken before it
          // draws misses the whole card.
          if ((PLAYED.find((one) => one.id === scenario)?.people.spectators.length ?? 0) > 0)
            await page.getByTestId('spectators').waitFor()
          // The rows render after the card: wait for the first one, or the insets below measure an empty table.
          await expect(
            page.locator('[data-face]').first(),
            'the result card has rows',
          ).toBeVisible()
          // A name never runs to the edge of the table that holds it.
          const gap = await page.evaluate(() => {
            const gaps: number[] = []
            for (const face of document.querySelectorAll('[data-face]')) {
              const cell = face.closest('[role=row]')?.lastElementChild
              const table = face.closest('[role=grid], table')
              if (!cell || !table) continue
              const range = document.createRange()
              range.selectNodeContents(cell)
              const right = Math.max(...[...range.getClientRects()].map((rect) => rect.right))
              gaps.push(Math.round(table.getBoundingClientRect().right - right))
            }
            return gaps
          })
          expect(gap.length, 'the result card has rows').toBeGreaterThan(0)
          for (const inset of gap)
            expect(inset, 'the names end this far from the card, px').toBeGreaterThanOrEqual(8)
        }

        if (shot || MODE === 'shots') {
          const png = await page.screenshot({
            path: join(SHOTS_DIR, `${name}.png`),
            animations: 'disabled',
            caret: 'hide',
          })
          if (shot && MODE !== 'shots') {
            markBaseline(`${name}.png`)
            expect.soft(png).toMatchSnapshot(`${name}.png`, { threshold: 0.2, maxDiffPixels: 0 })
          }
          await expectAccessible(page, name)
        }
        // The lists scroll sideways only when their names do not fit, never for want of the columns' floor.
        const scrollers = await page.evaluate(() =>
          [...document.querySelectorAll('[data-slot=table-scroller]')].map((scroller) => ({
            wide: scroller.scrollWidth > scroller.clientWidth + 1,
            reads: `${scroller.scrollWidth} wide in ${scroller.clientWidth}`,
          })),
        )
        expect(scrollers.length, 'the result has a list to check').toBeGreaterThan(0)
        expect
          .soft(
            scrollers.filter((scroller) => scroller.wide).map((scroller) => scroller.reads),
            'the result lists scroll sideways',
          )
          .toEqual([])
        const overflow = await overflowFindings(page)
        expect
          .soft(
            overflow.map((finding) => `${finding} [${size.id}]`),
            'overflow',
          )
          .toEqual([])
      })
    }
