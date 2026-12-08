/** The session summary: the panel's lines, the Markdown it copies and the CSV it exports, both as the API route writes them. */
import { readFile } from 'node:fs/promises'
import {
  everyone,
  expect,
  expectRevealed,
  expectVoting,
  openPanel,
  test,
  vote,
  type Seat,
} from './room.ts'

/** The seat's secret, which a page keeps under its room's address (the Authorization header is how it is shown). */
const secretOf = (seat: Seat, slug: string) =>
  seat.page.evaluate(
    (key) =>
      (JSON.parse(localStorage.getItem(key) ?? 'null') as { token?: string } | null)?.token ?? '',
    `fpp:v9:seat:${slug}`,
  )

test("two decided topics and one without a final value are listed, the Markdown copied and the CSV exported are the route's, and no address carries the secret", async ({
  room,
}) => {
  const { seats, slug } = await room(3, {
    contextOptions: {
      permissions: ['clipboard-read', 'clipboard-write'],
      viewport: { width: 1400, height: 1000 },
    },
  })
  const [a, b, c] = seats
  if (a === undefined || b === undefined || c === undefined) throw new Error('three seats')
  const addresses: string[] = []
  a.page.on('request', (request) => void addresses.push(request.url()))

  // The summary stands under the topic queue, in the Topics panel.
  await openPanel(a.page, 'topics')
  await a.page.getByTestId('topic-paste').fill(['Beta', 'Gamma'].join('\n'))
  await a.page.getByTestId('topic-add').click()
  await expect(a.page.locator('[data-testid=topic][data-state=queued]')).toHaveCount(2)

  /** Everyone votes, then the first seat reveals. Each seat waits for the round to open before its card: a click on the last round's card lands nowhere. */
  const play = async (cards: readonly [string, string, string]) => {
    await everyone(seats, (seat) => expectVoting(seat.page))
    await vote(a, cards[0])
    await vote(b, cards[1])
    await vote(c, cards[2])
    await a.page.getByTestId('reveal').click()
    await everyone(seats, (seat) => expectRevealed(seat.page))
  }
  // The first topic is the one every room starts with: no title, estimated from the first round.
  await play(['5', '5', '5'])
  await a.page.getByTestId('next-topic').click()
  await play(['2', '2', '2'])
  await a.page.getByTestId('next-topic').click()
  // A split with no majority for a final value: the topic stays open, and its most played card is 3.
  await play(['3', '3', '8'])

  const token = await secretOf(a, slug)
  expect(token, 'the seat secret of the first seat').not.toBe('')
  const rows = a.page.getByTestId('summary-topic')
  // The route answers from what is stored, behind the event: the panel reads again a moment after the change on its own.
  await expect(rows).toHaveCount(3, { timeout: 15_000 })
  await expect(rows.nth(2)).toHaveAttribute('data-open', 'true')
  await expect(rows.nth(0)).toHaveAttribute('data-open', 'false')
  await expect(rows.nth(0).getByTestId('summary-value')).toHaveAttribute('data-card', '5')
  await expect(rows.nth(1).getByTestId('summary-value')).toHaveAttribute('data-card', '2')
  await expect(rows.nth(2).getByTestId('summary-open')).toBeVisible()
  await expect(rows.nth(2).getByTestId('summary-value')).toHaveAttribute('data-card', '3')

  const read = async (format: 'markdown' | 'csv') => {
    const response = await a.context.request.get(`/api/rooms/${slug}/summary?format=${format}`, {
      headers: { authorization: `Bearer ${token}` },
    })
    expect(response.status()).toBe(200)
    return response.text()
  }

  await a.page.getByTestId('summary-copy').click()
  await expect(a.page.getByTestId('summary-outcome')).toHaveAttribute('data-outcome', 'copied')
  expect(await a.page.evaluate(() => navigator.clipboard.readText())).toBe(await read('markdown'))

  const [download] = await Promise.all([
    a.page.waitForEvent('download'),
    a.page.getByTestId('summary-download').click(),
  ])
  await expect(a.page.getByTestId('summary-outcome')).toHaveAttribute('data-outcome', 'downloaded')
  expect(download.suggestedFilename()).toMatch(new RegExp(`^${slug}-\\d{4}-\\d{2}-\\d{2}\\.csv$`))
  expect(await readFile(await download.path(), 'utf8')).toBe(await read('csv'))

  // The secret is a header and never part of an address.
  const summaryReads = addresses.filter((url) => url.includes('/summary'))
  expect(summaryReads.length).toBeGreaterThanOrEqual(3)
  for (const url of addresses) expect(url).not.toContain(token)
})
