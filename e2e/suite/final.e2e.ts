/** The final value of a topic, as the room and its summary route hold it. */
import {
  expect,
  expectRevealed,
  everyone,
  openPanel,
  reveal,
  test,
  vote,
  type Seat,
} from './room.ts'

const finalOn = (seat: Seat) => seat.page.getByTestId('final-value-result')

test('after a split reveal one seat sets the final value, every seat sees it and the summary holds it', async ({
  room,
}) => {
  const { seats, slug } = await room(2)
  const [a, b] = seats
  if (a === undefined || b === undefined) throw new Error('two seats')
  await everyone(seats, (seat) => openPanel(seat.page, 'topics'))
  await vote(a, '3')
  await vote(b, '8')
  await reveal(a, 2)
  await everyone(seats, async (seat) => {
    await expectRevealed(seat.page)
    await expect(finalOn(seat)).toHaveCount(0)
  })

  await b.page.locator('[data-testid=final-value][data-card="5"]').click()
  await everyone(seats, async (seat) => {
    await expect(finalOn(seat)).toHaveAttribute('data-card', '5')
    await expect(seat.page.getByTestId('topic-final')).toHaveAttribute('data-card', '5')
  })

  // The summary route answers a seat of the room (docs/v9/ARCHITECTURE.md, HTTP API); the decision is stored behind the event.
  const token = await a.page.evaluate(
    (key) =>
      (JSON.parse(localStorage.getItem(key) ?? 'null') as { token?: string } | null)?.token ?? '',
    `fpp:v9:seat:${slug}`,
  )
  expect(token, 'the seat secret of the first seat').not.toBe('')
  await expect
    .poll(async () => {
      const response = await a.context.request.get(`/api/rooms/${slug}/summary`, {
        headers: { authorization: `Bearer ${token}` },
      })
      if (response.status() !== 200) return `status ${response.status()}`
      const body = (await response.json()) as {
        topics: { final: { label: string } | null }[]
        totals: { decided: number }
      }
      return `${body.topics.map((topic) => topic.final?.label ?? '-').join(',')} decided ${body.totals.decided}`
    })
    .toBe('5 decided 1')
})
