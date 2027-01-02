/**
 * The rail's feel (basalt-ui's PanelRail): the open panel stays inside the window, scrolls and resizes, a rail button
 * carries no native title and shows a tip, and the opening has its content in place when its slide starts.
 */
import { expect, type Page, test } from '@playwright/test'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'

const STATE = STATES.find((state) => state.feature === 'rail' && state.name === 'insights')!
const CASE = { state: STATE, width: 1280, theme: 'light', locale: 'en' } as const
const STRIP = '[data-slot="panel-rail-strip"]'
const PANEL = '[data-slot="panel-rail-panel"]'

/** Resolves once every animation that ends has ended: the slide, the marker and the cross-fade. */
const settled = (page: Page) =>
  page.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'))

/** The bar, the panel's title and its scroll region, as laid out now. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const rect = (selector: string) =>
      document.querySelector<HTMLElement>(selector)!.getBoundingClientRect()
    const area = document.querySelector<HTMLElement>(
      '[data-slot="panel-rail-panel"] [data-slot="scroll-area"]',
    )!
    return {
      window: window.innerHeight,
      barBottom: rect('[data-testid="room"] header:not([data-panel])').bottom,
      titleTop: rect('[data-slot="panel-rail-title"]').top,
      areaBottom: area.getBoundingClientRect().bottom,
      scrollable: area.scrollHeight - area.clientHeight,
    }
  })
}

for (const height of [800, 600]) {
  test(`the open Insights panel stands inside a window 1280 by ${height}, under the bar, and its body scrolls`, async ({
    page,
  }) => {
    await mount(page, CASE)
    await page.setViewportSize({ width: 1280, height })
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
    await expect(page.getByTestId('insights')).toHaveAttribute('data-phase', 'ready')
    // The panel as it opens fits the window (room.ui.ts); with its step open it is longer than the window.
    await page.getByTestId('insights-more').click()
    // Without motion the step is still 0 px high for its first frame, its cards already "visible" and nothing animating:
    // wait until the step is as tall as what it holds.
    await page.waitForFunction(() => {
      const step = document.querySelector(
        '[data-testid="insights"] [data-slot="collapsible-panel"]',
      )
      const cards = step?.firstElementChild?.getBoundingClientRect().height ?? 0
      return cards > 0 && step!.getBoundingClientRect().height >= cards
    })
    await settled(page)
    // At the top of the page and scrolled to its end: the panel ends where the window ends, and never under the bar.
    for (const scroll of [0, 100_000]) {
      await page.evaluate((to) => window.scrollTo(0, to), scroll)
      const box = await measure(page)
      expect(
        box.areaBottom,
        `its scroll region ends in the window (page scrolled to ${scroll})`,
      ).toBeLessThanOrEqual(box.window)
      expect(box.areaBottom, 'and does not stop short of it').toBeGreaterThanOrEqual(box.window - 1)
      expect(box.titleTop, 'the title is not under the bar').toBeGreaterThanOrEqual(
        box.barBottom - 1,
      )
      expect(box.scrollable, 'the cards are taller than the region, which scrolls').toBeGreaterThan(
        0,
      )
    }
    // The end of the content is reachable: scrolled to the end, the last card ends inside the window.
    const last = await page.evaluate(() => {
      const area = document.querySelector<HTMLElement>(
        '[data-slot="panel-rail-panel"] [data-slot="scroll-area"]',
      )!
      area.scrollTop = area.scrollHeight
      const cards = document.querySelectorAll('[data-testid="insights"] > *')
      return {
        bottom: cards[cards.length - 1]!.getBoundingClientRect().bottom,
        window: innerHeight,
      }
    })
    expect(last.bottom).toBeLessThanOrEqual(last.window)
  })
}

test('a rail button has no native title and shows its tip on hover and on focus, with its key', async ({
  page,
}) => {
  await mount(page, CASE)
  const buttons = page.locator(`${STRIP} button`)
  expect(await buttons.count()).toBe(4)
  for (const button of await buttons.all()) await expect(button).not.toHaveAttribute('title', /.*/)
  await page.locator(`${STRIP} [data-panel="people"]`).hover()
  const tip = page.locator('[data-slot="tooltip-content"]')
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('People')
  await expect(tip).toContainText('Who is at the table')
  await expect(tip.locator('kbd')).toHaveText('P')
  await page.mouse.move(0, 0)
  await expect(tip).toBeHidden()
  // Reached by keyboard: Tab into the rail, which is one stop, then an arrow down.
  await page.locator(`${STRIP} [data-panel="people"]`).focus()
  await page.keyboard.press('ArrowDown')
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('Topics')
  await expect(tip.locator('kbd')).toHaveText('T')
})

test('the handle takes the panel from 320 px to what leaves the table 720 px, and the width stays', async ({
  page,
}) => {
  await mount(page, CASE)
  const panel = page.locator(PANEL)
  const handle = panel.getByRole('separator', { name: 'Resize panel' })
  const widthIs = (px: number) =>
    expect.poll(async () => (await panel.boundingBox())?.width).toBe(px)
  await widthIs(400)
  await handle.focus()
  await page.keyboard.press('End')
  // 1280 px of room, less the 56 px strip and the table's 720.
  await widthIs(504)
  await page.keyboard.press('Home')
  await widthIs(320)
  await page.locator(`${STRIP} [data-panel="insights"]`).click()
  await expect(panel).toBeHidden()
  await page.locator(`${STRIP} [data-panel="insights"]`).click()
  await widthIs(320)
})

type Started = {
  readonly panel: boolean
  readonly moves: boolean
  content: number
  opacity: number
}

/**
 * The opening, read as its animations start and not by sampling a clock, so a loaded runner reads the same: what moves,
 * and what of the panel's content is laid out and visible in the first frame after it.
 */
async function opening(page: Page) {
  await page.evaluate(() => {
    const started: Started[] = []
    Object.assign(window, { started })
    const animate = Reflect.get(Element.prototype, 'animate') as Element['animate']
    Element.prototype.animate = function record(keyframes, options) {
      const one = {
        panel: this.matches('[data-slot="panel-rail-panel"]'),
        moves: JSON.stringify(keyframes).includes('translate'),
        content: 0,
        opacity: 0,
      }
      started.push(one)
      requestAnimationFrame(() => {
        const content = this.querySelector('[data-testid="insights"]')
        // The content's own opacity under the panel: the panel itself may be fading in.
        let opacity = 1
        for (let node = content; node && node !== this; node = node.parentElement)
          opacity *= Number(getComputedStyle(node).opacity)
        one.content = Math.round(content?.getBoundingClientRect().height ?? 0)
        one.opacity = opacity
      })
      return animate.call(this, keyframes, options)
    }
  })
  await page.locator(`${STRIP} [data-panel="insights"]`).click()
  await expect(page.locator(PANEL)).toBeVisible()
  await settled(page)
  const content = await page
    .getByTestId('insights')
    .evaluate((element) => element.getBoundingClientRect().height)
  const started = await page.evaluate(() => (window as never as { started: Started[] }).started)
  return { started, content: Math.round(content) }
}

// Calm mode is `data-motion="reduced"` on the html element (basalt-root.test.tsx), under a system that allows motion.
for (const motion of ['full', 'reduced', 'calm'] as const) {
  const moves = motion === 'full'
  test(`with ${motion} motion the content stands in place as the panel arrives, and ${moves ? 'the panel and the table slide' : 'nothing moves'}`, async ({
    page,
  }) => {
    await mount(page, { ...CASE, motion: motion === 'reduced' ? 'reduced' : 'full' })
    if (motion === 'calm')
      await page.evaluate(() => (document.documentElement.dataset['motion'] = 'reduced'))
    await page.locator(`${STRIP} [data-panel="insights"]`).click()
    await expect(page.locator(PANEL)).toBeHidden()
    await settled(page)
    const { started, content } = await opening(page)
    const panel = started.filter((one) => one.panel)
    expect(panel, 'the panel arrives by one animation').toHaveLength(1)
    expect(panel[0]!.opacity, 'its content is opaque as it starts').toBe(1)
    expect(panel[0]!.content, 'and as tall as it ends').toBe(content)
    expect(panel[0]!.moves).toBe(moves)
    expect(started.some((one) => one.moves)).toBe(moves)
  })
}
