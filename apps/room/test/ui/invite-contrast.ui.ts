/**
 * The invite link on an empty table's felt reads at 4.5:1 against what lies under it, in both schemes. The ground is
 * sampled from the screenshot with the link's own text hidden, so a gradient counts pixel by pixel: the worst pixel
 * under the words is the one that must pass.
 */
import { expect, test } from '@playwright/test'
import { ALL_CASES, type Theme } from './cases.ts'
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

/** Runs in the page: the lowest contrast of the ink against any pixel of the screenshot of the words' box. */
async function lowestContrast(input: { readonly ink: string; readonly png: string }) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const image = new Image()
  await new Promise((done) => {
    image.addEventListener('load', done)
    image.src = `data:image/png;base64,${input.png}`
  })
  const { width, height } = image
  const canvas = context.canvas
  canvas.width = width
  canvas.height = height
  context.drawImage(image, 0, 0)
  const rgba = (css: string) => {
    const probe = document.createElement('canvas').getContext('2d')!
    probe.fillStyle = css
    probe.fillRect(0, 0, 1, 1)
    return Array.from(probe.getImageData(0, 0, 1, 1).data)
  }
  const luminance = ([r, g, b]: readonly number[]) => {
    const linear = (channel: number) => {
      const value = channel / 255
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)
  }
  const inkLight = luminance(rgba(input.ink))
  const pixels = context.getImageData(0, 0, width, height).data
  let lowest = Infinity
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const ground = luminance([pixels[offset]!, pixels[offset + 1]!, pixels[offset + 2]!])
    const ratio = (Math.max(inkLight, ground) + 0.05) / (Math.min(inkLight, ground) + 0.05)
    lowest = Math.min(lowest, ratio)
  }
  return lowest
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
