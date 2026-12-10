/**
 * A whole round with the keyboard alone (docs/v9/UX.md, Accessibility): join, vote by digit, reveal with its
 * confirmation, decide on the table, move on, copy the invite link, open and close the settings. At every step the
 * focused control shows that it is focused: its pixels differ from the same control without the focus.
 */
import type { Locator, Page } from '@playwright/test'
import {
  card,
  expect,
  expectKeys,
  expectRevealed,
  expectVoting,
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

    const decide = page.getByTestId('table').getByRole('button', { name: 'Settle on 5' })
    await tabTo(page, decide, 'Decide on the table')
    await expectFocusSeen(page, 'Decide on the table')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('final-value-result')).toHaveAttribute('data-card', '5')

    const next = roundStep(page, 'next')
    await tabTo(page, next, 'Next topic')
    await expectFocusSeen(page, 'Next topic')
    await page.keyboard.press('Enter')
    await expectVoting(page)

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
    await tabTo(page, page.locator('[data-testid=rail] [data-panel=people]'), 'the rail')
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
