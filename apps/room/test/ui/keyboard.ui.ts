/**
 * The room by keyboard (docs/v9/UX.md, Accessibility): from the felt's Reset to the end of the page a person in a
 * voting round passes at most 11 tab stops, the hand, the reactions and the other players' plates being one each and
 * each of the result card's lists one, so a further player adds none.
 */
import { expect, test } from '@playwright/test'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'

const MOST = 11

// A larger room holds the same bound: the result card's lists are one stop each (docs/v9/UX.md, Accessibility).
for (const name of ['voting-2', 'voting-9']) {
  const state = STATES.find((item) => item.feature === 'round' && item.name === name)!

  test(`one plate stop from Reset to the end of the page, ${name}`, async ({ page }) => {
    await mount(page, { state, width: 1280, theme: 'light', locale: 'en' })
    await page.getByTestId('centre-reset').focus()
    const stops: string[] = []
    while (stops.length <= 3 * MOST) {
      await page.keyboard.press('Tab')
      const stop = await page.evaluate(() => {
        const at = document.activeElement
        if (at === null || at === document.body) return null
        if (at.matches('[data-seat] [data-roving-item]')) return 'plate'
        return at.getAttribute('data-testid') ?? at.getAttribute('aria-label') ?? at.tagName
      })
      if (stop === null) break
      stops.push(stop)
    }
    expect(stops.filter((stop) => stop === 'card')).toHaveLength(1)
    expect(stops.filter((stop) => stop === 'plate')).toHaveLength(1)
    expect(stops.length, stops.join(', ')).toBeLessThanOrEqual(MOST)
  })
}
