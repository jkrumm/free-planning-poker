/** The seats of a table: rename, kick, leave, and what a spectator has and has not. */
import { expect, expectRevealed, everyone, ownSeat, seatOf, test, vote } from './room.ts'

test('a seat is renamed, removed and left, and the others see each change', async ({ room }) => {
  const { seats } = await room(3)
  const [a, b, c] = seats
  if (a === undefined || b === undefined || c === undefined) throw new Error('three seats')

  await c.page.getByTestId('rename-input').fill('Cleo')
  await c.page.getByTestId('rename').click()
  await expect(seatOf(a.page, 'Cleo')).toHaveCount(1)
  await expect(seatOf(b.page, 'Cleo')).toHaveCount(1)
  await expect(seatOf(a.page, c.name)).toHaveCount(0)

  await seatOf(a.page, b.name).getByTestId('kick').click()
  await a.page.getByTestId('kick-confirm').click()
  await expect(b.page.getByTestId('status')).toHaveAttribute('data-status', 'kicked')
  await expect(b.page.getByTestId('rejoin')).toBeVisible()
  await expect(a.page.getByTestId('seat')).toHaveCount(2)
  await expect(c.page.getByTestId('seat')).toHaveCount(2)

  await b.page.getByTestId('rejoin').click()
  await expect(b.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(a.page.getByTestId('seat')).toHaveCount(3)

  await c.page.getByTestId('leave').click()
  await expect(a.page.getByTestId('seat')).toHaveCount(2)
})

test('a spectator holds no card and runs the reveal', async ({ room }) => {
  const { seats } = await room(2)
  const [a, watcher] = seats
  if (a === undefined || watcher === undefined) throw new Error('two seats')
  await watcher.page.getByTestId('role-toggle').click()
  await expect(ownSeat(watcher.page)).toHaveAttribute('data-role', 'spectator')
  await expect(seatOf(a.page, watcher.name)).toHaveAttribute('data-role', 'spectator')

  // The spectator's page offers no hand, and the reveal like any seat's once a card is in.
  await expect(watcher.page.getByTestId('deck')).toHaveCount(0)
  await expect(watcher.page.getByTestId('reveal')).toBeDisabled()

  await vote(a, '8')
  await watcher.page.getByTestId('reveal').click()
  await everyone(seats, ({ page }) => expectRevealed(page))
})
