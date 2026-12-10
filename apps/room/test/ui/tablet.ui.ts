/**
 * The room on a tablet (docs/v9/evidence/room-verdict-2.md, notes 1 and 14; room-layout.md): on its side the table
 * stands beside its result, and the round's controls stand on the first screen in every tablet size.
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
