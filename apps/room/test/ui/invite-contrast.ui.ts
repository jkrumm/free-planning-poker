/**
 * The invite link on an empty table's felt reads at 4.5:1 against what lies under it, in both schemes. The ground is
 * sampled from the screenshot with the link's own text hidden, so a gradient counts pixel by pixel: the worst pixel
 * under the words is the one that must pass.
 */
import { expect, test } from '@playwright/test'
import { ALL_CASES, type Theme } from './cases.ts'
import { lowestContrast } from './contrast.ts'
import { mount } from './mount.ts'

const caseOf = (theme: Theme, width: number) =>
  ALL_CASES.find(
    (item) =>
      item.state.feature === 'access' &&
      item.state.name === 'empty-table' &&
      item.width === width &&
      item.theme === theme &&
      item.locale === 'en',
  )!

/** The copy button sits in the field's end padding (`pe-8`, 32 px): the words are what lies left of it. */
const END_PADDING = 32

/** Runs in the page: the link's ink, and the box its words are drawn in. */
function wordsBox(padding: number) {
  const field = document.querySelector<HTMLElement>('[data-testid="invite-link"]')!
  const box = field.getBoundingClientRect()
  return {
    ink: getComputedStyle(field).color,
    box: { x: box.left, y: box.top, width: box.width - padding, height: box.height },
  }
}

for (const width of [360, 1280] as const)
  for (const theme of ['light', 'dark'] as const) {
    test(`the invite link reads at 4.5:1 on the empty felt at ${width} px in ${theme}`, async ({
      page,
    }) => {
      await mount(page, caseOf(theme, width))
      const field = page.getByTestId('invite-link')
      const { ink, box } = await page.evaluate(wordsBox, END_PADDING)
      await field.evaluate((element) => {
        element.style.color = 'transparent'
      })
      const png = await page.screenshot({ clip: box })
      await field.evaluate((element) => {
        element.style.color = ''
      })
      const lowest = await page.evaluate(lowestContrast, { ink, png: png.toString('base64') })
      expect(lowest, `lowest contrast of ${ink} under the link`).toBeGreaterThanOrEqual(4.5)
    })
  }
