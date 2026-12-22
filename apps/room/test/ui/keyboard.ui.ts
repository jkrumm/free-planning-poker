/**
 * The room by keyboard (docs/v9/UX.md, Accessibility): from the felt's Reset to the end of the page a person in a
 * voting round of two passes at most 11 tab stops, the hand and the reactions being one each. Every further player adds
 * their plate on the felt.
 */
import { expect, test } from '@playwright/test'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'

const MOST = 11
const state = STATES.find((item) => item.feature === 'round' && item.name === 'voting-2')!

test('at most 11 tab stops from Reset to the end of the page', async ({ page }) => {
  await mount(page, { state, width: 1280, theme: 'light', locale: 'en' })
  await page.getByTestId('centre-reset').focus()
  const stops: string[] = []
  while (stops.length <= 3 * MOST) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => {
      const at = document.activeElement
      if (at === null || at === document.body) return null
      return at.getAttribute('data-testid') ?? at.getAttribute('aria-label') ?? at.tagName
    })
    if (stop === null) break
    stops.push(stop)
  }
  expect(stops.filter((stop) => stop === 'card')).toHaveLength(1)
  expect(stops.length, stops.join(', ')).toBeLessThanOrEqual(MOST)
})
