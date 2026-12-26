/** Voting: a card is private until the reveal, and a reload gives the seat back with its card. */
import {
  card,
  expect,
  expectRevealed,
  everyone,
  leakedIn,
  markupWithoutHand,
  ownSeat,
  reveal,
  round,
  seatOf,
  test,
  valuesIn,
  vote,
} from './room.ts'

// Three cards of the default deck that differ from each other and from the counters of a short test: a leak is a value found, not a coincidence.
const VALUES = ['21', '13', '8'] as const

test(
  'three seats vote: nobody sees a card before the reveal, then everybody sees all',
  { tag: '@smoke' },
  async ({ room, page }) => {
    // The search of a page's markup below, held against itself first: an icon's path data holds numbers that are no text
    // a person reads, so a value there is no leak, and a value in text is one.
    await page.setContent('<body><svg viewBox="0 0 24 24"><path d="M 13 8 L 21 3"/></svg></body>')
    expect(valuesIn(await markupWithoutHand(page), VALUES)).toEqual([])
    await page.setContent('<body><p>13</p></body>')
    expect(valuesIn(await markupWithoutHand(page), VALUES)).toEqual(['13'])

    const { seats } = await room(3)
    await Promise.all(seats.map((seat, index) => vote(seat, VALUES[index] ?? '')))
    await everyone(seats, async ({ page }) => {
      await expect(page.locator('[data-testid=seat][data-state=voted]')).toHaveCount(3)
      await expect(page.getByTestId('vote-meter')).toContainText('3 of 3')
    })

    // A reload makes every seat fetch a fresh snapshot of the round while it holds three votes: the projection, not only
    // the live events, is what keeps the others' cards out.
    await Promise.all(seats.map((seat) => seat.page.reload()))
    await everyone(seats, async ({ page }) => {
      await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
      await expect(page.locator('[data-testid=seat][data-state=voted]')).toHaveCount(3)
    })
    for (const [index, seat] of seats.entries()) {
      await expect(ownSeat(seat.page).getByTestId('seat-vote')).toHaveText('voted')
      const others = VALUES.filter((_, other) => other !== index)
      expect(seat.frames.length, `${seat.name} received frames`).toBeGreaterThan(0)
      expect(leakedIn(seat.frames, others), `frames ${seat.name} received`).toEqual([])
      expect(valuesIn(await markupWithoutHand(seat.page), others), `DOM of ${seat.name}`).toEqual(
        [],
      )
      await expect(seat.page.getByTestId('result')).toHaveCount(0)
    }

    const [first] = seats
    if (first === undefined) throw new Error('a seat')
    await reveal(first, 3)
    await everyone(seats, async ({ page }) => {
      await expectRevealed(page)
    })
    // The same two searches find the other cards now that they are down: their silence above meant something.
    for (const [index, seat] of seats.entries()) {
      const others = VALUES.filter((_, other) => other !== index).toSorted()
      await expect
        .poll(() => leakedIn(seat.frames, others).toSorted(), {
          message: `frames ${seat.name} received`,
        })
        .toEqual(others)
      expect(
        valuesIn(await markupWithoutHand(seat.page), others).toSorted(),
        `DOM of ${seat.name}`,
      ).toEqual(others)
    }
    await everyone(seats, async ({ page }) => {
      for (const [index, other] of seats.entries()) {
        await expect(
          page.getByTestId('result').locator(`[data-face="${VALUES[index]}"]`),
        ).toBeVisible()
        await expect(seatOf(page, other.name).getByTestId('seat-vote')).toHaveText(
          VALUES[index] ?? '',
        )
      }
    })
  },
)

test('a seat that reloads mid-round returns to its seat with its vote', async ({ room }) => {
  const { seats } = await room(3)
  const [a, b, c] = seats
  if (a === undefined || b === undefined || c === undefined) throw new Error('three seats')
  await vote(a, '21')
  await vote(b, '13')
  await expect(a.page.locator('[data-testid=seat][data-state=voted]')).toHaveCount(2)
  const index = await ownSeat(b.page).getAttribute('data-seat')

  await b.page.reload()
  await expect(b.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(ownSeat(b.page)).toHaveAttribute('data-seat', index ?? '')
  await expect(card(b.page, '13')).toHaveAttribute('aria-pressed', 'true')
  await expect(b.page.getByTestId('seat')).toHaveCount(3)
  await expect(a.page.getByTestId('seat')).toHaveCount(3)
  await expect(round(b.page)).toHaveAttribute('data-state', 'voting')

  await vote(c, '8')
  await reveal(a, 3)
  await everyone(seats, async ({ page }) => {
    await expectRevealed(page)
    await expect(seatOf(page, b.name).getByTestId('seat-vote')).toHaveText('13')
  })
})
