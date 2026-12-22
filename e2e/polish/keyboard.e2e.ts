/**
 * A whole round with the keyboard alone (docs/v9/UX.md, Accessibility): join, vote by digit, take the vote back,
 * poke who is missing, reset, reveal with its confirmation, vote again, cancel an automatic reveal, decide in the hand,
 * move on, throw a reaction, remove a seat, copy the invite link, open and close the settings. Every action a table offers
 * (@fpp/table's intents) is reached by Tab and pressed with Enter. At every step the focused control shows that it is
 * focused: its pixels differ from the same control without the focus.
 */
import type { Locator, Page } from '@playwright/test'
import {
  card,
  expect,
  expectKeys,
  expectRevealed,
  expectVoting,
  RAIL,
  roundStep,
  test,
} from '../suite/room.ts'
import { joinBySocket } from '../suite/socket.ts'
import { settle } from '../arena/support.ts'

const BASE = process.env['E2E_BASE_URL'] ?? ''
/** More stops than the room has: a control Tab never reaches fails here. */
const STOPS = 200

const focused = (target: Locator) =>
  target.evaluate((element) => element === document.activeElement)

/** Presses Tab until the control has the focus. */
async function tabTo(page: Page, target: Locator, name: string) {
  await expect(target, name).toBeVisible()
  for (let press = 0; press < STOPS; press += 1) {
    if (await focused(target)) return
    await page.keyboard.press('Tab')
  }
  throw new Error(`Tab never reaches ${name}`)
}

/** A step keeps the focus on a control: its successor's where the one pressed has left the page. */
async function expectFocusKept(page: Page, step: string, on?: Locator) {
  await expect
    .poll(() => page.evaluate(() => document.activeElement !== document.body), {
      message: `${step}: the focus fell to the page`,
    })
    .toBe(true)
  if (on !== undefined) await expect(on, `${step}: the successor has the focus`).toBeFocused()
}

/** The focused control looks different from itself without the focus, ring included. */
async function expectFocusSeen(page: Page, name: string) {
  const active = page.locator('*:focus')
  await expect(active, `${name}: something has the focus`).toHaveCount(1)
  await settle(page)
  const box = (await active.boundingBox())!
  const view = page.viewportSize()!
  const margin = 8
  const x = Math.max(0, box.x - margin)
  const y = Math.max(0, box.y - margin)
  const clip = {
    x,
    y,
    width: Math.min(view.width - x, box.width + 2 * margin),
    height: Math.min(view.height - y, box.height + 2 * margin),
  }
  const shot = () => page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
  const handle = (await active.elementHandle())!
  const seen = await shot()
  await handle.evaluate((element) => (element as HTMLElement).blur())
  await settle(page)
  const unseen = await shot()
  await handle.evaluate((element) => (element as HTMLElement).focus())
  expect.soft(seen.equals(unseen), `${name}: the focus is not visible`).toBe(false)
}

test('a whole round with the keyboard alone', async ({ page, context }) => {
  // What the page sends: a reaction is an effect the server does not answer.
  const sent: string[] = []
  page.on('websocket', (socket) =>
    socket.on('framesent', ({ payload }) => sent.push(String(payload))),
  )
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/room/new')
  await page.waitForURL((url) => /^\/room\/(?!new)[^/]+$/.test(url.pathname))
  const slug = new URL(page.url()).pathname.split('/').pop()!
  const name = page.getByTestId('name-input')
  await expect(name).toBeVisible()
  await tabTo(page, name, 'the name field')
  await expectFocusSeen(page, 'the name field')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('Keys')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expectFocusKept(page, 'joined', page.getByTestId('card').first())

  // Ben votes another card, so there is something to decide; Cleo is still thinking, so the reveal asks first.
  const ben = await joinBySocket({ baseURL: BASE, slug, name: 'Ben' })
  const cleo = await joinBySocket({ baseURL: BASE, slug, name: 'Cleo' })
  try {
    await expectKeys(page)
    // P opens the rail's People panel, where the seats are listed.
    await page.keyboard.press('p')
    await expect(page.getByTestId('seat')).toHaveCount(3)
    await ben.vote('8')
    await page.keyboard.press('5')
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'true')

    // Take the vote back on the card itself, and vote it again.
    await tabTo(page, card(page, '5'), 'the voted card')
    await expectFocusSeen(page, 'the voted card')
    await page.keyboard.press('Enter')
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'false')
    await page.keyboard.press('Enter')
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'true')

    // The missing names turn into pokes 20 s into the round, which began with the room.
    const poke = page.getByRole('button', { name: 'Poke Cleo' })
    await expect(poke).toBeVisible({ timeout: 25_000 })
    await tabTo(page, poke, 'Poke Cleo')
    await expectFocusSeen(page, 'Poke Cleo')
    await page.keyboard.press('Enter')
    await expect.poll(() => sent.filter((frame) => frame.includes('"seat.poke"'))).toHaveLength(1)

    const reset = page.getByTestId('centre-reset')
    await tabTo(page, reset, 'Reset')
    await expectFocusSeen(page, 'Reset')
    await page.keyboard.press('Enter')
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'false')
    await expectFocusKept(page, 'reset')
    // Ben's socket may not have heard of the new round yet.
    await expect(() => ben.vote('8')).toPass()
    await page.keyboard.press('5')
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'true')

    const reveal = roundStep(page, 'reveal')
    await tabTo(page, reveal, 'Reveal')
    await expectFocusSeen(page, 'Reveal')
    await page.keyboard.press('Enter')
    const confirm = page.getByTestId('reveal-confirm')
    await expect(confirm).toBeVisible()
    await tabTo(page, confirm, 'the confirmation')
    await expectFocusSeen(page, 'the confirmation')
    await page.keyboard.press('Enter')
    await expectRevealed(page)
    const offered = page.getByTestId('decide').getByRole('button').first()
    await expectFocusKept(page, 'revealed', offered)

    const again = roundStep(page, 'revote')
    await tabTo(page, again, 'Vote again')
    await expectFocusSeen(page, 'Vote again')
    await page.keyboard.press('Enter')
    await expectVoting(page)
    await expectFocusKept(page, 'vote again', page.getByTestId('card').first())

    // Everyone votes in a room that reveals by itself: the countdown can be cancelled.
    await cleo.send('room.setSettings', { autoReveal: true, revealCountdown: 10 })
    await expect(() => ben.vote('8')).toPass()
    await cleo.vote('8')
    await page.keyboard.press('5')
    const cancel = page.getByTestId('centre-cancel')
    await tabTo(page, cancel, 'Cancel')
    await expectFocusSeen(page, 'Cancel')
    await page.keyboard.press('Enter')
    await expect(cancel).toHaveCount(0)
    await expectVoting(page)
    await expectFocusKept(page, 'cancel')
    await cleo.send('room.setSettings', { autoReveal: false, revealCountdown: 10 })
    await tabTo(page, reveal, 'Reveal')
    await page.keyboard.press('Enter')
    await expectRevealed(page)
    await expectFocusKept(page, 'revealed again', offered)

    const decide = page.getByTestId('decide').getByRole('button', { name: 'Decide on 5' })
    await tabTo(page, decide, 'Decide in the hand')
    await expectFocusSeen(page, 'Decide in the hand')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('final-value-result')).toHaveAttribute('data-card', '5')
    await expectFocusKept(page, 'decided', roundStep(page, 'next'))

    const next = roundStep(page, 'next')
    await tabTo(page, next, 'Next topic')
    await expectFocusSeen(page, 'Next topic')
    await page.keyboard.press('Enter')
    await expectVoting(page)
    await expectFocusKept(page, 'next topic', page.getByTestId('card').first())

    const stage = page.getByTestId('stage')
    const reaction = stage.getByRole('button', { name: /^Throw \S+$/ }).first()
    await tabTo(page, reaction, 'a reaction')
    await expectFocusSeen(page, 'a reaction')
    await page.keyboard.press('Enter')
    await expect
      .poll(() =>
        sent.filter((frame) => frame.includes('"frame":"fx"') && !frame.includes('"seat.poke"')),
      )
      .toHaveLength(1)

    // Another person's plate opens their menu; removing them stands last in it, and asks first.
    // The plates are one stop, on the first; the arrows move between them.
    await tabTo(page, stage.getByRole('button', { name: 'Ben', exact: true }), 'the plates')
    await page.keyboard.press('ArrowRight')
    const plate = stage.getByRole('button', { name: 'Cleo', exact: true })
    await expect(plate).toBeFocused()
    await expectFocusSeen(page, "Cleo's plate")
    await page.keyboard.press('Enter')
    // The menu takes the focus a frame after it shows.
    const removal = page.getByRole('menuitem', { name: 'Remove Cleo' })
    await expect(async () => {
      await page.keyboard.press('End')
      await expect(removal).toBeFocused({ timeout: 500 })
    }).toPass()
    await page.keyboard.press('Enter')
    const remove = page.getByTestId('kick-confirm')
    await tabTo(page, remove, 'Remove')
    await expectFocusSeen(page, 'Remove')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('seat')).toHaveCount(2)
    await expectFocusKept(page, 'removed')

    const invite = page.getByTestId('invite')
    await tabTo(page, invite, 'Invite')
    await expectFocusSeen(page, 'Invite')
    await page.keyboard.press('Enter')
    const panel = page.getByTestId('invite-panel')
    await expect(panel).toBeVisible()
    const copy = panel.getByTestId('invite-copy')
    await tabTo(page, copy, 'Copy')
    await expectFocusSeen(page, 'Copy')
    await page.keyboard.press('Enter')
    await expect(panel.getByTestId('invite-outcome')).toHaveAttribute('data-outcome', 'copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/room/${slug}`)
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)

    // The rail is one stop: Tab reaches its first icon, the arrows move down to Settings.
    const settings = page.getByTestId('open-settings')
    await tabTo(page, page.locator(`${RAIL} [data-panel=people]`), 'the rail')
    for (let press = 0; press < 3; press += 1) await page.keyboard.press('ArrowDown')
    await expect(settings, 'the arrows reach Settings').toBeFocused()
    await expectFocusSeen(page, 'Settings')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('settings-sheet')).toBeVisible()
    await page.keyboard.press('Tab')
    await expectFocusSeen(page, 'the first control of the settings')
    // Escape in the panel goes back to the table; backslash closes the panel.
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('table'), 'the focus goes to the table').toBeFocused()
    await page.keyboard.press('Backslash')
    await expect(page.getByTestId('settings-sheet')).toHaveCount(0)
  } finally {
    ben.close()
    cleo.close()
  }
})
