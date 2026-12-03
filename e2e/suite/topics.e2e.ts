/** The topic queue: a pasted list with references, moves by keyboard, renames, removals and a corrected final value. */
import { expect, everyone, test, vote, type Seat } from './room.ts'

const names = (seat: Seat) => seat.page.getByTestId('topic-name')
const row = (seat: Seat, title: string) =>
  seat.page
    .getByTestId('topic-queue')
    .getByRole('listitem')
    .filter({ has: seat.page.getByTestId('topic-name').getByText(title, { exact: true }) })

const paste = async (seat: Seat, text: string) => {
  await seat.page.getByTestId('topic-paste').fill(text)
  await seat.page.getByTestId('topic-paste').press('Enter')
}

test('three pasted lines become three topics in order, with their keys', async ({ room }) => {
  const { seats } = await room(2)
  const [a] = seats
  if (a === undefined) throw new Error('a seat')
  await paste(
    a,
    'SHOP-123 Checkout redesign\nhttps://acme.atlassian.net/browse/SHOP-124 Vouchers\nPlain text',
  )
  await everyone(seats, async (seat) => {
    await expect(names(seat)).toHaveText([
      'Untitled topic',
      'Checkout redesign',
      'Vouchers',
      'Plain text',
    ])
    // A key typed alone has no address to link; the tracker's link does.
    await expect(row(seat, 'Checkout redesign').getByTestId('topic-ref')).toHaveText('SHOP-123')
    const link = row(seat, 'Vouchers').getByRole('link', { name: 'SHOP-124' })
    await expect(link).toHaveAttribute('href', 'https://acme.atlassian.net/browse/SHOP-124')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(row(seat, 'Plain text').getByTestId('topic-ref')).toHaveCount(0)
  })
})

test('a move by keyboard, a rename and a removal reach every seat', async ({ room }) => {
  const { seats } = await room(2)
  const [a] = seats
  if (a === undefined) throw new Error('a seat')
  await paste(a, 'Alpha\nBeta\nGamma')
  await everyone(seats, (seat) => expect(names(seat)).toHaveCount(4))

  const handle = row(a, 'Alpha').getByRole('button').first()
  await handle.focus()
  await handle.press('ArrowDown')
  await everyone(seats, (seat) =>
    expect(names(seat)).toHaveText(['Untitled topic', 'Beta', 'Alpha', 'Gamma']),
  )
  await expect(handle).toBeFocused()

  await row(a, 'Alpha').getByTestId('topic-edit').click()
  await a.page.getByTestId('topic-title').fill('Alpha two')
  await a.page.getByTestId('topic-title').press('Enter')
  await row(a, 'Gamma').getByTestId('topic-edit').click()
  await a.page.getByTestId('topic-remove').click()
  await everyone(seats, (seat) =>
    expect(names(seat)).toHaveText(['Untitled topic', 'Beta', 'Alpha two']),
  )
})

test("a dropped CSV export is previewed and added, and a done topic's final value is corrected", async ({
  room,
}) => {
  const { seats } = await room(2)
  const [a, b] = seats
  if (a === undefined || b === undefined) throw new Error('two seats')
  await a.page
    .getByTestId('topic-csv')
    .locator('input[type=file]')
    .setInputFiles({
      name: 'export.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Issue key,Issue id,Summary\nSHOP-1,1,"Cart, again"\nSHOP-2,2,Search\n'),
    })
  await expect(a.page.getByTestId('csv-preview')).toHaveAttribute('data-count', '2')
  await a.page.getByTestId('csv-add').click()
  await everyone(seats, (seat) =>
    expect(names(seat)).toHaveText(['Untitled topic', 'Cart, again', 'Search']),
  )

  await vote(a, '5')
  await vote(b, '5')
  await a.page.getByTestId('reveal').click()
  await a.page.getByTestId('next-topic').click()
  const finalOn = (seat: Seat) => row(seat, 'Untitled topic').getByTestId('topic-final')
  await everyone(seats, async (seat) => {
    await expect(row(seat, 'Untitled topic').getByTestId('topic')).toHaveAttribute(
      'data-state',
      'done',
    )
    await expect(finalOn(seat)).toHaveAttribute('data-card', '5')
  })

  await row(b, 'Untitled topic').getByTestId('topic-edit').click()
  await row(b, 'Untitled topic').locator('[data-testid=topic-settle][data-card="8"]').click()
  await everyone(seats, (seat) => expect(finalOn(seat)).toHaveAttribute('data-card', '8'))
  await a.page.reload()
  await everyone(seats, (seat) => expect(finalOn(seat)).toHaveAttribute('data-card', '8'))
})
