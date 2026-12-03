/** The Insights panel: empty before the first round, then the room's history as figures once a round is revealed and decided. */
import { expect, expectRevealed, everyone, test, vote } from './room.ts'

test('the panel says to reveal the first round, then shows the figures of the rounds played', async ({
  room,
}) => {
  const { seats } = await room(2)
  const [a, b] = seats
  if (a === undefined || b === undefined) throw new Error('two seats')
  await everyone(seats, async (seat) => {
    await expect(seat.page.getByTestId('insights')).toHaveAttribute('data-phase', 'empty')
    await expect(seat.page.getByTestId('insights-empty')).toBeVisible()
  })

  // A split round settled on 5: one round, no consensus, one card that won.
  await vote(a, '3')
  await vote(b, '8')
  await a.page.getByTestId('reveal').click()
  await everyone(seats, (seat) => expectRevealed(seat.page))
  await b.page.locator('[data-testid=final-value][data-card="5"]').click()
  await everyone(seats, async (seat) => {
    await expect(seat.page.getByTestId('insights')).toHaveAttribute('data-phase', 'ready')
    await expect(seat.page.getByTestId('insights-rounds')).toHaveAttribute('data-count', '1')
    await expect(seat.page.getByTestId('insights-consensus')).toHaveAttribute('data-share', '0')
    // 3 and 8 lie two cards apart in the deck.
    await expect(seat.page.getByTestId('insights-spread')).toHaveAttribute('data-positions', '2')
    await expect(seat.page.getByTestId('insights-wins')).toHaveAttribute('data-cards', '1')
    await expect(seat.page.getByTestId('insights-votes')).toHaveAttribute('data-votes', '2')
  })
})
