/**
 * The room on a tablet (docs/v9/evidence/room-verdict-2.md, notes 1 and 14): on its side it keeps the table beside
 * its result, and the round's controls stand on the first screen, close under the hand, in every tablet size.
 */
import { expect, test, type Page } from '@playwright/test'
import { HEIGHTS, STATES, TABLET_WIDTHS } from './cases.ts'
import { mount } from './mount.ts'

const screen = (name: string, width: (typeof TABLET_WIDTHS)[number]) =>
  ({
    state: STATES.find((state) => `${state.feature}--${state.name}` === name)!,
    width,
    theme: 'light',
    locale: 'en',
  }) as const

const boxOf = async (page: Page, id: string | RegExp) => {
  const box = await page.getByTestId(id).first().boundingBox({ timeout: 2_000 })
  if (box === null) throw new Error(`no box for ${id}`)
  return box
}

/** The most a thumb crosses from the last card of the hand to the round bar's first line: the dock's air, a gap and the bar's padding. */
const REACH_PX = 72

const LANDSCAPE = [1024, 1180] as const

for (const width of LANDSCAPE)
  for (const state of ['round--voting-9', 'round--revealed'] as const)
    test(`${width} px ${state}: the result card stands beside the felt, not under it`, async ({
      page,
    }) => {
      await mount(page, screen(state, width))
      await expect(page.getByTestId('table-result').locator('table').first()).toBeVisible()
      const felt = await boxOf(page, 'table')
      const result = await boxOf(page, 'table-result')
      expect(result.x, 'the result starts where the felt ends, px').toBeGreaterThanOrEqual(
        felt.x + felt.width - 1,
      )
      expect(result.y, 'the result starts beside the felt, px').toBeLessThan(felt.y + felt.height)
    })

for (const width of TABLET_WIDTHS) {
  test(`${width} px: the round's controls stand on the first screen`, async ({ page }) => {
    for (const [state, control] of [
      ['round--voting-9', /^(centre-)?reveal$/],
      // The largest room: the felt grows with the seats, and the bar still stands on the screen.
      ['round--voting-30', /^(centre-)?reveal$/],
      ['round--revealed', /^(centre-next|next-topic)$/],
    ] as const) {
      await mount(page, screen(state, width))
      const box = await boxOf(page, control)
      expect(box.y + box.height, `${control} ends above the screen's foot, px`).toBeLessThanOrEqual(
        HEIGHTS[width],
      )
    }
  })
}

for (const width of LANDSCAPE)
  test(`${width} px: the round bar stands within a thumb of the hand`, async ({ page }) => {
    await mount(page, screen('round--voting-9', width))
    const cards = await page.getByTestId('card').all()
    const feet = await Promise.all(
      cards.map(async (card) => {
        const box = await card.boundingBox()
        return box === null ? 0 : box.y + box.height
      }),
    )
    const bar = await boxOf(page, 'round')
    expect(bar.y - Math.max(...feet), 'from the hand to the round bar, px').toBeLessThanOrEqual(
      REACH_PX,
    )
  })
