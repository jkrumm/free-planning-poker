/** A locked room: the invite link carries the password in its fragment, also into a browser that keeps nothing. */
import type { Page } from '@playwright/test'
import { card, closeSettings, expect, test, unfoldSettings, vote } from './room.ts'

/** Locks the room with a generated password in the settings sheet, closes the sheet and returns the password. */
async function lock(page: Page) {
  await page.getByTestId('open-settings').click()
  const sheet = page.getByTestId('settings-sheet')
  await unfoldSettings(page, 'room')
  await sheet.getByTestId('lock-generated').click()
  await expect(sheet.getByTestId('access-state')).toHaveAttribute('data-access', 'locked')
  const code = (await sheet.getByTestId('access-code').textContent()) ?? ''
  await closeSettings(page)
  return code
}

/** The link the Invite panel of this page gives. */
async function inviteLink(page: Page): Promise<string> {
  await page.getByTestId('invite').click()
  const link = await page.getByTestId('invite-panel').getByTestId('invite-link').inputValue()
  await page.keyboard.press('Escape')
  return link
}

test(
  'a generated password: the invite link seats a second context without a prompt, with its storage blocked too',
  { tag: '@smoke' },
  async ({ room }) => {
    // oxlint-disable-next-line typescript/unbound-method -- the room fixture holds closures, none uses this
    const { seats, slug, join } = await room(1)
    const [owner] = seats
    if (owner === undefined) throw new Error('one seat')

    const code = await lock(owner.page)
    expect(code).toHaveLength(6)
    const invite = await inviteLink(owner.page)
    expect(invite.endsWith(`/room/${slug}#${encodeURIComponent(code)}`)).toBe(true)

    const guest = await join('Guest', { url: invite, blockedStorage: true })
    await vote(guest, '3')
    await expect(card(guest.page, '3')).toHaveAttribute('aria-pressed', 'true')
    await expect(guest.page.getByTestId('code-input')).toHaveCount(0)
    await expect(owner.page.getByTestId('seat')).toHaveCount(2)
  },
)
