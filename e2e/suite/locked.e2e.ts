/** A locked room: the invite link carries the password in its fragment, a bare link is asked for it. */
import type { Page } from '@playwright/test'
import { expect, ownSeat, test, type Seat } from './room.ts'

const PASSWORD = 'Tür #1 中'

/** Locks, or changes the password, in the settings sheet, and closes it. */
async function lock(page: Page, how: { readonly typed?: string; readonly signOut?: boolean } = {}) {
  await page.getByTestId('open-settings').click()
  const sheet = page.getByTestId('settings-sheet')
  if (how.signOut === true) await sheet.getByTestId('sign-out').click()
  if (how.typed === undefined) await sheet.getByTestId('lock-generated').click()
  else {
    await sheet.getByTestId('lock-code').fill(how.typed)
    await sheet.getByTestId('lock-typed').click()
  }
  await expect(sheet.getByTestId('access-state')).toHaveAttribute('data-access', 'locked')
  const code = (await sheet.getByTestId('access-code').textContent()) ?? ''
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  return code
}

/** The link the Invite panel of this page gives. */
async function inviteLink(page: Page): Promise<string> {
  await page.getByTestId('invite').click()
  const link = await page.getByTestId('invite-panel').getByTestId('invite-link').inputValue()
  await page.keyboard.press('Escape')
  return link
}

/** A context on the bare room address that has given its name and stands before the locked room. */
async function knock(seat: Seat, name: string) {
  await seat.page.getByTestId('name-input').fill(name)
  await seat.page.getByTestId('join-room').click()
  await expect(seat.page.getByTestId('status')).toHaveAttribute('data-status', 'locked')
}

async function enter(page: Page, password: string) {
  await page.getByTestId('code-input').fill(password)
  await page.getByTestId('code-submit').click()
}

test(
  'a generated password: the invite link seats a second context without a prompt',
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

    const guest = await join('Guest', { url: invite })
    await expect(guest.page.getByTestId('code-input')).toHaveCount(0)
    await expect(owner.page.getByTestId('seat')).toHaveCount(2)
  },
)

test('a typed password travels in the fragment; the bare link shows one field and nothing of the room', async ({
  room,
}) => {
  // oxlint-disable-next-line typescript/unbound-method -- the room fixture holds closures, none uses this
  const { seats, slug, join, visit } = await room(1, { names: ['Ottilie'] })
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  await owner.page.getByTestId('open-settings').click()
  await owner.page.getByTestId('room-title').fill('Quartz squad')
  await owner.page.getByTestId('room-title-save').click()
  await owner.page.keyboard.press('Escape')
  await expect(owner.page.getByTestId('settings-sheet')).toHaveCount(0)
  await expect(owner.page.getByRole('heading', { level: 1 })).toHaveText('Quartz squad')

  await lock(owner.page, { typed: PASSWORD })
  const invite = await inviteLink(owner.page)
  expect(new URL(invite).hash).toBe(`#${encodeURIComponent(PASSWORD)}`)
  const guest = await join('Guest', { url: invite })
  await expect(guest.page.getByTestId('code-input')).toHaveCount(0)

  const stranger = await visit(`/room/${slug}`)
  await knock(stranger, 'Stranger')
  const nothingOfTheRoom = async () => {
    const markup = await stranger.page.content()
    for (const hidden of ['Quartz squad', 'Ottilie', 'Guest']) expect(markup).not.toContain(hidden)
    await expect(stranger.page.getByTestId('seat')).toHaveCount(0)
  }
  await expect(stranger.page.getByTestId('code-input')).toBeVisible()
  await nothingOfTheRoom()

  await enter(stranger.page, 'not this one')
  await expect(stranger.page.getByTestId('code-refused')).toBeVisible()
  await expect(stranger.page.getByTestId('code-paused')).toHaveCount(0)
  await expect(stranger.page.getByTestId('status')).toHaveAttribute('data-status', 'locked')
  await nothingOfTheRoom()
  await expect(owner.page.getByTestId('seat')).toHaveCount(2)

  await enter(stranger.page, PASSWORD)
  await expect(stranger.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(owner.page.getByTestId('seat')).toHaveCount(3)

  // The seat is remembered: a reload is not asked again.
  await stranger.page.reload()
  await expect(stranger.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(stranger.page.getByTestId('code-input')).toHaveCount(0)
  await expect(ownSeat(stranger.page)).toHaveCount(1)
  await expect(owner.page.getByTestId('seat')).toHaveCount(3)
})

test('everyone enters again: the other seats are closed and stand before the locked room', async ({
  room,
}) => {
  const { seats } = await room(3)
  const [owner, ...others] = seats
  if (owner === undefined) throw new Error('three seats')

  await lock(owner.page, { signOut: true })
  for (const other of others) {
    await expect(other.page.getByTestId('status')).toHaveAttribute('data-status', 'locked')
    await expect(other.page.getByTestId('code-input')).toBeVisible()
    await expect(other.page.getByTestId('seat')).toHaveCount(0)
  }
  await expect(owner.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
})
