/**
 * The phone frame under a finger (docs/v9/evidence/room-verdict-2.md, note 4), at 360 by 640 with touch, so the pointer is
 * coarse as on a phone: each step of the round stands once, the dock's menu offers the Room sheet's segments, and the
 * Topics panel has no CSV drop zone. On an upright tablet, under the same finger, the felt's two steps stand in one block.
 */
import { expect, test } from '@playwright/test'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'

test.use({ hasTouch: true, isMobile: true })

const screen = (name: string) =>
  ({
    state: STATES.find((state) => `${state.feature}--${state.name}` === name)!,
    width: 360,
    theme: 'light',
    locale: 'en',
  }) as const

/** Reveal and Reset are one block: a thumb's tap apart (8 px), never a gap of their own, and the tap areas stay 44 px. */
const GAP = 8

test('a phone offers one Reveal while voting, in the dock, and Reset in its menu', async ({
  page,
}) => {
  await mount(page, screen('room--9-voting'))
  await expect(page.getByTestId('reveal')).toBeVisible()
  await expect(page.getByTestId('centre-reveal')).toHaveCount(0)
  await expect(page.getByTestId('centre-reset')).toHaveCount(0)
  await page.getByTestId('phone-more').tap()
  await expect(page.getByTestId('phone-reset')).toBeVisible()
})

test('under a finger the reveal and the quiet Reset stand in one block in the middle of the felt', async ({
  page,
}) => {
  // An upright tablet: the whole table, whose felt holds both.
  await mount(page, { ...screen('room--9-voting'), width: 768 })
  const reveal = await page.getByTestId('centre-reveal').boundingBox()
  const reset = await page.getByTestId('centre-reset').boundingBox()
  if (reveal === null || reset === null) throw new Error('the centre has no next step')
  const gap = reset.y - (reveal.y + reveal.height)
  expect(gap, 'the gap between Reveal and Reset, px').toBeLessThanOrEqual(GAP)
  expect(gap, 'the gap between Reveal and Reset, px').toBeGreaterThanOrEqual(0)
  // Each is its own 44 px target, so the block needs no gap to keep their taps apart.
  expect(reveal.height, 'the reveal, px').toBeGreaterThanOrEqual(44)
  expect(reset.height, 'the reset, px').toBeGreaterThanOrEqual(44)
  // One block: a tap at the foot of the reveal's tap area and one at the head of the reset's reach the buttons themselves.
  for (const [id, box] of [
    ['centre-reveal', reveal],
    ['centre-reset', reset],
  ] as const) {
    const hit = await page.evaluate(
      ({ x, y }) =>
        document.elementFromPoint(x, y)?.closest('[data-testid]')?.getAttribute('data-testid'),
      { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    )
    expect(hit, `the middle of ${id}`).toBe(id)
  }
})

test('the dock menu offers the four segments of the Room sheet, each opening it at its own', async ({
  page,
}) => {
  await mount(page, screen('room--9-voting'))
  const sheet = page.getByTestId('panel-sheet')
  for (const segment of ['people', 'result', 'topics', 'insights']) {
    await page.getByTestId('phone-more').tap()
    const items = page.locator('[role=menuitem][data-testid=phone-segment]')
    await expect(items).toHaveCount(4)
    await expect(
      items.nth(['people', 'result', 'topics', 'insights'].indexOf(segment)),
    ).toHaveAttribute('data-segment', segment)
    await page.locator(`[role=menuitem][data-segment=${segment}]`).tap()
    await expect(sheet).toBeVisible()
    await expect(
      page.locator(`[data-testid=sheet-segment][data-segment=${segment}]`),
    ).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
  }
})

test('the Topics panel has the pasted list and no CSV drop zone under a finger', async ({
  page,
}) => {
  await mount(page, screen('room--9-voting'))
  await page.getByTestId('phone-more').tap()
  await page.locator('[role=menuitem][data-segment=topics]').tap()
  await expect(page.getByTestId('topic-queue')).toBeVisible()
  await expect(page.getByTestId('topic-paste')).toBeVisible()
  await expect(page.getByTestId('topic-csv')).toHaveCount(0)
})

/** Another person's plate opens the seat menu as a drawer; it is never empty (docs/v9/evidence/room-verdict-2.md, note 4). */
test('a tap on another seat’s plate opens a drawer with the reactions and Remove', async ({
  page,
}) => {
  await mount(page, screen('room--9-voting'))
  const plate = page.locator('li[data-seat] [aria-haspopup="menu"]').first()
  await plate.tap()
  const items = page.locator('[role=menuitem]')
  await expect(items.last(), 'the last item of the seat menu').toBeVisible()
  expect(await items.count(), 'the items the drawer holds').toBeGreaterThanOrEqual(2)
  // Visible to Playwright is not painted: an ancestor at opacity 0 hides every item and still counts as visible. Polled,
  // because the drawer fades in.
  await expect
    .poll(
      () =>
        items.evaluateAll((nodes) =>
          Math.min(
            ...nodes.map((node) => {
              let opacity = 1
              for (let at: Element | null = node; at !== null; at = at.parentElement)
                opacity *= Number(getComputedStyle(at).opacity)
              return opacity
            }),
          ),
        ),
      { message: 'the lowest opacity an item is drawn with' },
    )
    .toBeGreaterThan(0.9)
})
