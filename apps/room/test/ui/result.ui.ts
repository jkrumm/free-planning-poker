/**
 * The result view at the sizes of row v9-room-result-responsive (docs/v9/evidence/room-verdict-2.md, Result view): a
 * phone's Room sheet at its opening rest, and the result card on a tablet and a laptop. Every case runs axe and the
 * overflow check; a few are screenshots with a baseline. `ui-shots STATES=result--` writes all of them.
 */
import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { overflowFindings } from '@fpp/test-kit/overflow'
import { expectAccessible } from './axe.ts'
import { STATES, type Theme } from './cases.ts'
import { mount } from './mount.ts'
import { MODE, SHOTS_DIR } from './paths.ts'

const SIZES = [
  { id: '360x640', width: 360, height: 640 },
  { id: '390x844', width: 390, height: 844 },
  { id: '768x1024', width: 768, height: 1024 },
  { id: '1024x768', width: 1024, height: 768 },
  { id: '1180x820', width: 1180, height: 820 },
  { id: '1280x800', width: 1280, height: 800 },
] as const
type Size = (typeof SIZES)[number]

/** One card voted by two dozen (a long list of names), a split of four, and a decided round. */
const SCENARIOS = [
  '2-split-reveal',
  '9-split-reveal',
  '30-unanimous-reveal',
  '30-split-reveal',
  '9-settled',
] as const
type Scenario = (typeof SCENARIOS)[number]

/** The scenarios every size is checked in (light, no baseline); `ui-shots` writes every pair in both themes to read. */
const CHECKED: readonly Scenario[] = ['9-split-reveal', '30-unanimous-reveal']

/** The cases that keep a baseline. */
const SHOTS: readonly (readonly [Scenario, Size['id'], Theme])[] = [
  ['9-split-reveal', '360x640', 'light'],
  ['9-split-reveal', '390x844', 'dark'],
  ['9-split-reveal', '768x1024', 'light'],
  ['9-split-reveal', '1024x768', 'light'],
  ['9-split-reveal', '1180x820', 'dark'],
  ['9-split-reveal', '1280x800', 'light'],
  ['30-unanimous-reveal', '360x640', 'light'],
  ['30-unanimous-reveal', '1280x800', 'light'],
  ['30-split-reveal', '390x844', 'light'],
  ['30-split-reveal', '1280x800', 'dark'],
  ['9-settled', '390x844', 'light'],
  ['2-split-reveal', '768x1024', 'light'],
]
const shotOf = (scenario: Scenario, size: Size, theme: Theme) =>
  SHOTS.some(([one, id, shade]) => one === scenario && id === size.id && shade === theme)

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
      const name = `result--${scenario}--${size.id}--${theme}`
      if (MODE !== 'shots' && !shot && !(CHECKED.includes(scenario) && theme === 'light')) continue
      if (pattern !== '' && !name.includes(pattern)) continue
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
          if (shot && MODE !== 'shots')
            expect.soft(png).toMatchSnapshot(`${name}.png`, { threshold: 0.2, maxDiffPixels: 0 })
          await expectAccessible(page, name)
        }
        const overflow = await overflowFindings(page)
        expect
          .soft(
            overflow.map((finding) => `${finding} [${size.id}]`),
            'overflow',
          )
          .toEqual([])
      })
    }
