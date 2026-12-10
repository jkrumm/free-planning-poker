/**
 * The round bar on a wide screen (docs/v9/evidence/room-verdict-2.md, note 1): compact, centred with a maximum width, and
 * the table taking the height the window gives it, so every control of the round is on the first screen at 1280 by 800.
 */
import { expect, test, type Page } from '@playwright/test'
import { HEIGHTS, STATES } from './cases.ts'
import { mount } from './mount.ts'

const screen = (name: string, width: 1280 | 1920) =>
  ({
    state: STATES.find((state) => `${state.feature}--${state.name}` === name)!,
    width,
    theme: 'light',
    locale: 'en',
  }) as const

const boxOf = async (page: Page, id: string | RegExp, last = false) => {
  const items = page.getByTestId(id)
  const box = await (last ? items.last() : items.first()).boundingBox({ timeout: 2_000 })
  if (box === null) throw new Error(`no box for ${id}`)
  return box
}

/** The widest the round bar stands on a wide screen: about the hand's width (packages/table, layout.ts), 48 rem. */
const BAR_MAX_PX = 768
/** The table's least height in its wide layout, which holds 30 seats from a 1100 px box (packages/table, layout.ts). */
const TABLE_FLOOR_PX = 520
/** The height every window gave the table before this row. */
const TABLE_BEFORE_PX = 640

test('1280 px: every control of the round is inside the window, with no scroll', async ({
  page,
}) => {
  for (const [state, controls] of [
    ['round--voting-9', [/^(centre-)?reveal$/]],
    ['round--voting-30', [/^(centre-)?reveal$/]],
    ['round--revealed', [/^(centre-)?revote$/, /^(centre-next|next-topic)$/]],
  ] as const) {
    await mount(page, screen(state, 1280))
    for (const control of controls) {
      const box = await boxOf(page, control)
      expect(
        box.y + box.height,
        `${state}: ${control} ends above the window's foot, px`,
      ).toBeLessThanOrEqual(HEIGHTS[1280])
    }
    const bar = await boxOf(page, 'round')
    expect(
      bar.y + bar.height,
      `${state}: the bar ends above the window's foot, px`,
    ).toBeLessThanOrEqual(HEIGHTS[1280])
    // A room of 30 stands the table on its floor, so only the others have room to spare for the page not to scroll.
    if (state !== 'round--voting-30') {
      const scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      )
      expect(scroll, `${state}: the page does not scroll, px`).toBeLessThanOrEqual(0)
    }
    if (state === 'round--revealed') {
      const last = await boxOf(page, 'decide-card', true)
      expect(
        last.y + last.height,
        "the last decide card ends above the window's foot, px",
      ).toBeLessThanOrEqual(HEIGHTS[1280])
    }
  }
})

// The harness's room never changes, so what the pick does to the round is the component test's (round-decide.test.tsx).
test('1280 px: the keyboard alone opens the rest of the deck, walks it and picks', async ({
  page,
}) => {
  await mount(page, screen('round--revealed', 1280))
  const other = page.getByTestId('decide-other')
  await other.focus()
  await page.keyboard.press('Enter')
  const cards = page.getByRole('menuitem')
  // The menu opens on its first card, the lowest of the deck.
  await expect(cards.first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(cards.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(cards).toHaveCount(0)
  await expect(other).toBeFocused()
})

for (const width of [1280, 1920] as const)
  test(`${width} px: the round bar is centred under the table with a maximum width`, async ({
    page,
  }) => {
    await mount(page, screen('round--revealed', width))
    const bar = await boxOf(page, 'round')
    const table = await boxOf(page, 'table')
    expect(bar.width, 'the bar is no wider than its maximum, px').toBeLessThanOrEqual(BAR_MAX_PX)
    expect(
      Math.abs(bar.x + bar.width / 2 - (table.x + table.width / 2)),
      "the bar's middle is the table's middle, px",
    ).toBeLessThanOrEqual(2)
  })

test('1920 px: the table is taller than 640, and in a window as low as 1280 by 800 it keeps its floor', async ({
  page,
}) => {
  await mount(page, screen('round--voting-9', 1920))
  expect((await boxOf(page, 'table')).height, 'the table at 1920 by 1080, px').toBeGreaterThan(
    TABLE_BEFORE_PX,
  )
  await mount(page, screen('round--voting-30', 1280))
  expect(
    (await boxOf(page, 'table')).height,
    'the table at 1280 by 800, px',
  ).toBeGreaterThanOrEqual(TABLE_FLOOR_PX)
})
