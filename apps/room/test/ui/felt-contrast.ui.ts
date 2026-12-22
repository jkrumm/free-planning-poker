/**
 * The felt's quiet words (the progress line, a split's average and Reset) read at 4.5:1 against what lies under them,
 * the felt's soft light included, in both schemes. The ground is sampled from the screenshot with the words hidden, so
 * the gradient counts pixel by pixel.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { STATES, type Theme } from './cases.ts'
import { lowestContrast } from './contrast.ts'
import { mount } from './mount.ts'

const roundState = (name: string) =>
  STATES.find((item) => item.feature === 'round' && item.name === name)!

const WORDS = [
  { name: 'the progress line', state: 'voting-9', on: '[data-testid=stage] [data-felt-progress]' },
  { name: 'Reset', state: 'voting-9', on: '[data-testid=centre-reset]' },
  { name: 'the average', state: 'revealed', on: '[data-testid=stage] [data-felt-figures]' },
] as const

async function contrastOf(page: Page, words: Locator) {
  const ink = await words.evaluate((element) => getComputedStyle(element).color)
  const box = (await words.boundingBox())!
  await words.evaluate((element) => {
    ;(element as HTMLElement).style.visibility = 'hidden'
  })
  const png = await page.screenshot({ clip: box })
  await words.evaluate((element) => {
    ;(element as HTMLElement).style.visibility = ''
  })
  return page.evaluate(lowestContrast, { ink, png: png.toString('base64') })
}

for (const theme of ['light', 'dark'] satisfies Theme[])
  for (const item of WORDS) {
    test(`${item.name} reads at 4.5:1 on the felt in ${theme}`, async ({ page }) => {
      await mount(page, { state: roundState(item.state), width: 1280, theme, locale: 'en' })
      const lowest = await contrastOf(page, page.locator(item.on).first())
      expect(lowest, 'lowest contrast under the words').toBeGreaterThanOrEqual(4.5)
    })
  }
