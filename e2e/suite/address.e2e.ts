/** Numbers and names: a booked name moves every seat to its address. */
import type { Page } from '@playwright/test'
import { everyone, expect, openPanel, test, unfoldSettings } from './room.ts'

/** Types a name into "Room address" and leaves the sheet open. */
async function typeName(page: Page, name: string) {
  await page.getByTestId('open-settings').click()
  await unfoldSettings(page, 'room')
  await page.getByTestId('book-name').fill(name)
}

const pathOf = (page: Page) => new URL(page.url()).pathname

test('a booked name moves both seats to its address; the number still opens the room; the name is taken for others', async ({
  room,
}, testInfo) => {
  // A retry meets the first attempt's room still holding its name.
  const name = testInfo.retry === 0 ? 'team-alpha' : `team-alpha-${testInfo.retry}`
  // oxlint-disable-next-line typescript/unbound-method -- the room fixture holds closures, none uses this
  const { seats, slug, join } = await room(2)
  const [first, second] = seats
  if (first === undefined || second === undefined) throw new Error('two seats')

  await typeName(first.page, name)
  await expect(first.page.getByTestId('name-check')).toHaveAttribute('data-state', 'free')
  await first.page.getByTestId('book-name-submit').click()
  await expect(first.page.getByTestId('access-outcome')).toHaveAttribute('data-outcome', 'saved')
  await everyone(seats, async ({ page }) => {
    await expect.poll(() => pathOf(page)).toBe(`/room/${name}`)
    await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
    // The first seat booked the name in the Settings panel; the seats are in the People panel.
    await openPanel(page, 'people')
    await expect(page.getByTestId('seat')).toHaveCount(2)
  })

  const late = await join('Late', { url: `/room/${slug}` })
  await expect.poll(() => pathOf(late.page)).toBe(`/room/${name}`)
  await expect(late.page.getByTestId('seat')).toHaveCount(3)

  // oxlint-disable-next-line typescript/unbound-method -- as above
  const other = await room(1)
  const [stranger] = other.seats
  if (stranger === undefined) throw new Error('one seat')
  await typeName(stranger.page, name)
  await expect(stranger.page.getByTestId('name-check')).toHaveAttribute('data-state', 'taken')
  await expect(stranger.page.getByTestId('book-name-submit')).toBeDisabled()
})
