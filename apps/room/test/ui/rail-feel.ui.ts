/**
 * The rail's feel (row v9-room-rail-feel): the open panel stays inside the window and scrolls, a rail button carries no
 * native title and shows the room's own tip, and the opening has its content in place when the table's slide ends.
 */
import { expect, type Page, test } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'
import { SHOTS_DIR } from './paths.ts'

const STATE = STATES.find((state) => state.feature === 'rail' && state.name === 'insights')!
const CASE = { state: STATE, width: 1280, theme: 'light', locale: 'en' } as const

/** Resolves once the table has stood still for twenty frames: a slide has ended. */
const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        let last = Number.NaN
        let still = 0
        const tick = () => {
          const left = document.querySelector('[data-testid="table"]')!.getBoundingClientRect().left
          still = left === last ? still + 1 : 0
          last = left
          if (still >= 20) done()
          else requestAnimationFrame(tick)
        }
        tick()
      }),
  )

/** The bar, the panel's title and its scroll region, as laid out now. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const rect = (selector: string) =>
      document.querySelector<HTMLElement>(selector)!.getBoundingClientRect()
    const area = document.querySelector<HTMLElement>(
      '[data-testid="panel"] [data-slot="scroll-area"]',
    )!
    return {
      window: window.innerHeight,
      barBottom: rect('[data-testid="room"] header').bottom,
      titleTop: rect('[data-testid="panel-title"]').top,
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
    await page.waitForFunction(() =>
      document.getAnimations().every((one) => one.playState !== 'running'),
    )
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
        '[data-testid="panel"] [data-slot="scroll-area"]',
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

test('a rail button has no native title and shows the room tip on hover and on focus, with its key', async ({
  page,
}) => {
  await mount(page, CASE)
  const buttons = page.locator('[data-testid="rail"] button')
  expect(await buttons.count()).toBe(4)
  for (const button of await buttons.all()) await expect(button).not.toHaveAttribute('title', /.*/)
  const people = page.locator('[data-testid="rail"] [data-panel="people"]')
  await people.hover()
  const tip = page.getByTestId('bar-tip')
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('People')
  await expect(tip.locator('kbd')).toHaveText('P')
  expect(await tip.locator('p').count(), 'a name and a line').toBe(2)
  await page.mouse.move(0, 0)
  await expect(tip).toBeHidden()
  await page.keyboard.press('Shift')
  await page.locator('[data-testid="rail"] [data-panel="topics"]').focus()
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('Topics')
  await expect(tip.locator('kbd')).toHaveText('T')
})

/**
 * The opening, frame by frame: a sampler on requestAnimationFrame from the click until the table's slide has ended.
 * What it reads in each frame: the table's left edge, and how much of the panel's content is laid out and visible.
 * The clock is the test's: it stands still, and each step below runs one 16 ms frame, so the first frame that shows the
 * panel sits at the same place in the spring on a loaded runner as on an idle one.
 */
type Frame = {
  t: number
  table: number
  panel: number
  left: number
  /** The panel's own horizontal offset from where it stands: the slide, not the table's move. */
  offset: number
  content: number
  opacity: number
}

async function opening(page: Page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now()))
  await page.evaluate(() => {
    const frames: Frame[] = []
    Object.assign(window, { frames })
    const start = performance.now()
    const sample = () => {
      const table = document.querySelector('[data-testid="table"]')!.getBoundingClientRect()
      const panelElement = document.querySelector<HTMLElement>('[data-testid="panel"]')
      const panel = panelElement?.getBoundingClientRect()
      const transform = panelElement === null ? 'none' : getComputedStyle(panelElement).transform
      const content = document.querySelector('[data-testid="insights"]')
      let opacity = 1
      for (let node = content; node && node !== document.body; node = node.parentElement)
        opacity *= Number(getComputedStyle(node).opacity)
      frames.push({
        t: Math.round(performance.now() - start),
        table: Math.round(table.left * 10) / 10,
        panel: Math.round(panel?.width ?? 0),
        left: Math.round((panel?.left ?? 0) * 10) / 10,
        offset: Math.round((transform === 'none' ? 0 : new DOMMatrix(transform).m41) * 10) / 10,
        content: Math.round(content?.getBoundingClientRect().height ?? 0),
        opacity: Math.round(opacity * 100) / 100,
      })
      if (performance.now() - start < 1200) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.locator('[data-testid="rail"] [data-panel="insights"]').click()
  // The sampler stops itself after 1200 ms of these steps.
  for (let step = 0; step < 100; step += 1) await page.clock.runFor(16)
  return page.evaluate(() => (window as never as { frames: Frame[] }).frames)
}

test('the content stands in place in the first frame of the opening, and nothing re-lays out after the slide', async ({
  page,
}) => {
  await mount(page, { ...CASE, motion: 'full' })
  await page.locator('[data-testid="rail"] [data-panel="insights"]').click()
  await expect(page.getByTestId('panel')).toBeHidden()
  // The closing slide ends before the opening is measured.
  await settled(page)
  const frames = await opening(page)
  const shown = frames.filter((frame) => frame.panel > 0)
  expect(shown.length).toBeGreaterThan(0)
  const first = shown[0]!
  const last = frames.at(-1)!
  expect(first.opacity, 'the content is opaque in the frame the panel appears').toBe(1)
  expect(first.content, 'and as tall as it ends').toBe(last.content)
  expect(
    first.offset - last.offset,
    'the panel slides in from the rail: it still stands off its place in the first frame that shows it',
  ).toBeGreaterThan(0)
  const sliding = frames.filter((frame) => frame.table !== last.table)
  const slideEnd = sliding.at(-1)?.t ?? 0
  const after = frames.filter((frame) => frame.t > slideEnd)
  expect(
    new Set(after.map((frame) => frame.content)).size,
    'no layout step once the slide ended',
  ).toBe(1)
})

test('the opening, frame by frame, is written as a contact sheet', async ({ page }) => {
  await mount(page, { ...CASE, motion: 'full' })
  await page.locator('[data-testid="rail"] [data-panel="insights"]').click()
  await expect(page.getByTestId('panel')).toBeHidden()
  await settled(page)
  const cdp = await page.context().newCDPSession(page)
  const frames: { readonly data: string; readonly at: number }[] = []
  cdp.on('Page.screencastFrame', (frame) => {
    frames.push({ data: frame.data, at: frame.metadata.timestamp ?? 0 })
    void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId })
  })
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 80,
    maxWidth: 640,
    maxHeight: 400,
    everyNthFrame: 1,
  })
  await page.locator('[data-testid="rail"] [data-panel="insights"]').click()
  await expect(page.getByTestId('insights')).toHaveAttribute('data-phase', 'ready')
  await settled(page)
  await cdp.send('Page.stopScreencast')
  expect(frames.length, 'the screencast saw the opening move').toBeGreaterThan(8)
  // The frames from the first one that shows the panel, twelve of them evenly over the opening.
  const from = frames.findIndex(
    (frame, index) => index > 0 && frame.data !== frames[index - 1]!.data,
  )
  const span = frames.slice(Math.max(from, 0))
  const picks = Array.from(
    { length: 12 },
    (_, index) => span[Math.min(span.length - 1, Math.round((index * (span.length - 1)) / 11))]!,
  )
  const start = picks[0]!.at
  const cells = picks
    .map(
      (frame) =>
        `<figure style="margin:0"><img width="640" src="data:image/jpeg;base64,${frame.data}"/><figcaption>+${Math.round((frame.at - start) * 1000)} ms</figcaption></figure>`,
    )
    .join('')
  const sheet = await page.context().newPage()
  await sheet.setViewportSize({ width: 1940, height: 1380 })
  await sheet.setContent(
    `<body style="margin:8px;background:#fff;font:14px sans-serif"><div style="display:grid;grid-template-columns:repeat(3,640px);gap:8px">${cells}</div></body>`,
  )
  writeFileSync(
    join(SHOTS_DIR, 'rail-opening-frames.jpg'),
    await sheet.screenshot({ fullPage: true, type: 'jpeg', quality: 72 }),
  )
  await sheet.close()
})
