/**
 * The round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility): the confirmation of an early reveal, a
 * spectator running the round, the keys of a real browser and the two lists of them, in English and German.
 */
import { AxeBuilder } from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import {
  card,
  expect,
  expectRevealed,
  expectVoting,
  everyone,
  ownSeat,
  round,
  test,
  vote,
} from './room.ts'

const confirm = (page: Page) => page.getByTestId('confirm-reveal')

test('a reveal with a seat still thinking asks first; with every card in it reveals at once', async ({
  room,
}) => {
  const { seats } = await room(2)
  const [a, b] = seats
  if (a === undefined || b === undefined) throw new Error('two seats')
  await vote(a, '5')
  await a.page.getByTestId('reveal').click()
  await expect(confirm(a.page)).toBeVisible()
  await expectVoting(b.page)
  await a.page.getByTestId('reveal-confirm').click()
  await everyone(seats, ({ page }) => expectRevealed(page))

  await a.page.getByTestId('next-topic').click()
  await everyone(seats, ({ page }) => expectVoting(page))
  await vote(a, '3')
  await vote(b, '8')
  await a.page.getByTestId('reveal').click()
  await everyone(seats, ({ page }) => expectRevealed(page))
  await expect(confirm(a.page)).toHaveCount(0)
})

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
  await expect(watcher.page.getByTestId('vote-meter')).toContainText('2 of 2')
  await watcher.page.getByTestId('reveal').click()
  await everyone(seats, ({ page }) => expectRevealed(page))
  await watcher.page.getByTestId('revote').click()
  await everyone(seats, ({ page }) => expectVoting(page))

  await vote(a, '3')
  await vote(b, '8')
  await watcher.page.getByTestId('reveal').click()
  await everyone(seats, ({ page }) => expectRevealed(page))
  // The table's own control: its `settle` intent, which the host sends as the command.
  await watcher.page
    .getByTestId('table')
    .getByRole('button', { name: 'Settle on 8', exact: true })
    .click()
  await everyone(seats, ({ page }) =>
    expect(page.getByTestId('final-value-result')).toHaveAttribute('data-card', '8'),
  )
  await watcher.page.getByTestId('next-topic').click()
  await everyone(seats, async ({ page }) => {
    await expectVoting(page)
    await expect(round(page)).toHaveAttribute('data-state', 'voting')
    await expect(page.getByTestId('round-topic')).not.toHaveText('Checkout flow')
  })
})

test('the keys of a real browser: a digit votes, E edits the topic, Enter on a card does not reveal', async ({
  room,
}) => {
  const { seats } = await room(1)
  const [a] = seats
  if (a === undefined) throw new Error('a seat')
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
})

/** basalt-ui 3.0.0 draws the palette's list as a dialog without a name; filed upstream (basalt-ui issue_4625). */
const UPSTREAM = { id: 'aria-dialog-name', node: 'data-slot="autocomplete-content"' }

/** The serious and critical axe findings of the page, the upstream one aside, once the dialog has finished fading in. */
const accessible = async (page: Page) => {
  await page
    .locator('[role=dialog][aria-labelledby]')
    .evaluate((dialog) =>
      Promise.all(dialog.getAnimations({ subtree: true }).map((animation) => animation.finished)),
    )
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations
    .filter((finding) => finding.impact === 'serious' || finding.impact === 'critical')
    .flatMap((finding) =>
      finding.nodes
        .filter((node) => finding.id !== UPSTREAM.id || !node.html.includes(UPSTREAM.node))
        .map((node) => `${finding.id}: ${node.target.join(' ')}`),
    )
}

for (const { locale, listed } of [
  { locale: 'en-US', listed: ['Vote card number 1', 'Reveal cards', 'Edit the topic'] },
  { locale: 'de-DE', listed: ['Karte Nummer 1 wählen', 'Karten aufdecken', 'Thema bearbeiten'] },
]) {
  test(`Cmd+K opens the palette and ? the key list, accessible, in ${locale}`, async ({ room }) => {
    const { seats } = await room(1, { contextOptions: { locale } })
    const [a] = seats
    if (a === undefined) throw new Error('a seat')
    // The dialogs name themselves; the palette's list inside is a second, unnamed dialog.
    const dialog = a.page.locator('[role=dialog][aria-labelledby]')

    await a.page.keyboard.press('ControlOrMeta+k')
    await expect(dialog).toBeVisible()
    for (const label of listed) await expect(dialog).toContainText(label)
    expect(await accessible(a.page)).toEqual([])
    await a.page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    await a.page.keyboard.press('?')
    await expect(dialog).toBeVisible()
    for (const label of listed) await expect(dialog).toContainText(label)
    expect(await accessible(a.page)).toEqual([])
  })
}
