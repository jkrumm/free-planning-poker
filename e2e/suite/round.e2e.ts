/**
 * The round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility): a spectator running the round, and the keys
 * of a real browser with the list of them.
 */
import { AxeBuilder } from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import {
  card,
  expect,
  expectKeys,
  expectRevealed,
  expectVoting,
  everyone,
  ownSeat,
  reveal,
  roundStep,
  round,
  test,
  vote,
} from './room.ts'

/** What the room answers a `poker.vote` of the seat this page holds, sent on a socket of its own. */
const voteOnOwnSocket = (page: Page, slug: string) =>
  page.evaluate(
    (address) =>
      new Promise<string>((done, failed) => {
        const stored = JSON.parse(localStorage.getItem(`fpp:v9:seat:${address}`) ?? 'null') as {
          token: string
        }
        const socket = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/api/ws/${address}`)
        socket.addEventListener('error', () => failed(new Error('the socket failed')))
        socket.addEventListener('open', () =>
          socket.send(
            JSON.stringify({
              frame: 'hello',
              v: 1,
              build: 'e2e',
              name: 'Watcher',
              avatar: 'seed',
              seatToken: stored.token,
            }),
          ),
        )
        socket.addEventListener('message', (message) => {
          const frame = JSON.parse(String(message.data)) as {
            frame: string
            reason?: string
            view?: { activity: { current: string } }
          }
          if (frame.frame === 'welcome')
            socket.send(
              JSON.stringify({
                frame: 'cmd',
                id: 'e2e-vote',
                type: 'poker.vote',
                payload: { round: frame.view?.activity.current, card: '5' },
              }),
            )
          if (frame.frame !== 'ack' && frame.frame !== 'nack') return
          socket.close()
          done(frame.reason ?? 'ack')
        })
      }),
    slug,
  )

test('a spectator edits the topic, reveals, re-votes, settles on the table and moves on, and cannot vote', async ({
  room,
}) => {
  const { seats, slug } = await room(3)
  const [a, b, watcher] = seats
  if (a === undefined || b === undefined || watcher === undefined) throw new Error('three seats')
  await watcher.page.getByTestId('role-toggle').click()
  await expect(ownSeat(watcher.page)).toHaveAttribute('data-role', 'spectator')
  expect(await voteOnOwnSocket(watcher.page, slug)).toBe('forbidden')

  await watcher.page.getByTestId('round-topic').click()
  await watcher.page.getByTestId('round-topic-input').fill('Checkout flow')
  await watcher.page.getByTestId('round-topic-input').press('Enter')
  await everyone(seats, ({ page }) =>
    expect(page.getByTestId('round-topic')).toHaveText('Checkout flow'),
  )

  await vote(a, '3')
  await vote(b, '8')
  await reveal(watcher, 2)
  await everyone(seats, ({ page }) => expectRevealed(page))
  await roundStep(watcher.page, 'revote').click()
  await everyone(seats, ({ page }) => expectVoting(page))

  await vote(a, '3')
  await vote(b, '8')
  await reveal(watcher, 2)
  await everyone(seats, ({ page }) => expectRevealed(page))
  // The table's own control: its `settle` intent, which the host sends as the command.
  await watcher.page
    .getByTestId('decide')
    .getByRole('button', { name: 'Decide on 8', exact: true })
    .click()
  await everyone(seats, ({ page }) =>
    expect(page.getByTestId('final-value-result')).toHaveAttribute('data-card', '8'),
  )
  await roundStep(watcher.page, 'next').click()
  await everyone(seats, async ({ page }) => {
    await expectVoting(page)
    await expect(round(page)).toHaveAttribute('data-state', 'voting')
    await expect(page.getByTestId('round-topic')).not.toHaveText('Checkout flow')
  })
})

/**
 * The serious and critical axe findings of the page, once nothing on it is still fading in: the dialog, and what the
 * reveal brought in behind it, which axe reads too. An endless animation never finishes and a cancelled one rejects.
 */
const accessible = async (page: Page) => {
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished),
    ),
  )
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations
    .filter((finding) => finding.impact === 'serious' || finding.impact === 'critical')
    .flatMap((finding) => finding.nodes.map((node) => `${finding.id}: ${node.target.join(' ')}`))
}

test('the keys of a real browser: a digit votes, E edits the topic, Enter on a card does not reveal', async ({
  room,
}) => {
  const { seats } = await room(1)
  const [a] = seats
  if (a === undefined) throw new Error('a seat')
  await expectKeys(a.page)
  await a.page.keyboard.press('3')
  await expect(card(a.page, '3')).toHaveAttribute('aria-pressed', 'true')

  await card(a.page, '5').focus()
  await a.page.keyboard.press('Enter')
  await expect(card(a.page, '5')).toHaveAttribute('aria-pressed', 'true')
  await expectVoting(a.page)

  await card(a.page, '5').blur()
  await a.page.keyboard.press('e')
  await expect(a.page.getByTestId('round-topic-input')).toBeFocused()
  await a.page.keyboard.type('Story 5')
  await a.page.keyboard.press('Enter')
  await expect(a.page.getByTestId('round-topic')).toHaveText('Story 5')

  // From the palette: its search field still holds the focus when an entry runs.
  const pick = async (label: string) => {
    await a.page.keyboard.press('ControlOrMeta+k')
    const search = a.page.locator('[role=dialog][aria-labelledby]').getByRole('combobox')
    await expect(search).toBeFocused()
    await search.fill(label)
    await a.page.getByRole('option', { name: label }).click()
    // Gone before the next opening: a palette reopened while it fades out is not the one a person meets.
    await expect(a.page.locator('[role=dialog][aria-labelledby]')).toHaveCount(0)
  }
  await pick('Edit the topic')
  await expect(a.page.getByTestId('round-topic-input')).toBeFocused()
  await a.page.keyboard.press('Escape')
  await pick('Reveal cards')
  await expectRevealed(a.page)
  await a.page.keyboard.press('n')
  await expectVoting(a.page)

  await vote(a, '3')
  await ownSeat(a.page).blur()
  await card(a.page, '3').blur()
  await a.page.keyboard.press('Enter')
  await expectRevealed(a.page)

  // The list of the keys: `?` opens it, and it breaks no rule of axe that matters.
  await a.page.keyboard.press('?')
  await expect(a.page.locator('[role=dialog][aria-labelledby]')).toBeVisible()
  expect(await accessible(a.page)).toEqual([])
})
