/**
 * The room's settings: what one seat sets reaches every seat's hand, a custom deck plays a round, and a spectator,
 * who usually runs the meeting, sets the room as a player does.
 */
import {
  card,
  closeSettings,
  everyone,
  expect,
  expectRevealed,
  openSettings,
  ownSeat,
  test,
  vote,
} from './room.ts'
import type { Page } from '@playwright/test'

/** The labels of the cards in a seat's hand, as the table draws them. */
const hand = (page: Page) => page.getByTestId('card')

const labels = (page: Page) =>
  hand(page).evaluateAll((cards) => cards.map((element) => element.getAttribute('data-card')))

test('a seat switches the deck and every hand follows; a custom deck plays a round', async ({
  room,
}) => {
  const { seats } = await room(2)
  const [a, b] = seats
  if (a === undefined || b === undefined) throw new Error('two seats')

  await openSettings(a.page)
  await a.page.getByTestId('setting-deck').selectOption('t-shirt')
  await closeSettings(a.page)
  await expect(card(b.page, 'XXL')).toBeVisible()
  await expect.poll(() => labels(b.page)).toEqual(['XS', 'S', 'M', 'L', 'XL', 'XXL', '?', '☕'])

  await openSettings(a.page)
  await a.page.getByTestId('setting-deck').selectOption('custom')
  await a.page.getByTestId('custom-deck').fill('1, 2, 4, 8, ?')
  await a.page.getByTestId('custom-deck-save').click()
  await closeSettings(a.page)
  await everyone(seats, async ({ page }) => {
    await expect.poll(() => labels(page)).toEqual(['1', '2', '4', '8', '?', '☕'])
  })

  await vote(a, '4')
  await vote(b, '?')
  await a.page.getByTestId('reveal').click()
  await everyone(seats, async ({ page }) => {
    await expectRevealed(page)
    await expect(page.locator('[data-testid=result-card][data-card="4"]')).toHaveCount(1)
    await expect(page.locator('[data-testid=result-card][data-card="?"]')).toHaveCount(1)
  })
})

test('a spectator sets the room as a player does, and every seat sees it', async ({ room }) => {
  const { seats } = await room(2)
  const [a, watcher] = seats
  if (a === undefined || watcher === undefined) throw new Error('two seats')
  await watcher.page.getByTestId('role-toggle').click()
  await expect(ownSeat(watcher.page)).toHaveAttribute('data-role', 'spectator')

  await openSettings(watcher.page)
  await watcher.page.getByTestId('setting-deck').selectOption('powers-of-two')
  await watcher.page.getByTestId('setting-timer').selectOption('60')
  await watcher.page.getByTestId('setting-reactions').click()
  await closeSettings(watcher.page)

  await expect(card(a.page, '64')).toBeVisible()
  await openSettings(a.page)
  await expect(a.page.getByTestId('setting-timer')).toHaveValue('60')
  await expect(a.page.getByTestId('setting-reactions')).not.toBeChecked()
  await expect(a.page.getByTestId('notice')).toHaveCount(0)
})
