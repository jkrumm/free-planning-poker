/**
 * Mounts a named state in the page: the container's size, the theme and reduced motion as the browser's, the clock
 * fixed, then the harness page. Animation is off in every case unless one asks for `motion: 'full'`.
 */
import type { Page } from '@playwright/test'
import { HEIGHTS, layoutFor, type Case, type Width } from './cases.ts'

/** 2026-01-15T10:00:00Z: what `Date` reads in the page, whatever the day of the run. */
const CLOCK = 1_768_471_200_000

export async function mount(
  page: Page,
  item: Omit<Case, 'shot' | 'width'> & {
    readonly motion?: 'full' | 'reduced'
    /** Any container: the three widths of the cases have their heights, another size names its own. */
    readonly width: number
    readonly height?: number
  },
): Promise<void> {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const height = item.height ?? HEIGHTS[item.width as Width]
  await page.setViewportSize({ width: item.width, height })
  await page.emulateMedia({
    colorScheme: item.theme,
    reducedMotion: item.motion === 'full' ? 'no-preference' : 'reduce',
    contrast: item.contrast ?? 'no-preference',
  })
  await page.clock.setFixedTime(CLOCK)
  const query = new URLSearchParams({
    state: `${item.state.feature}--${item.state.name}`,
    locale: item.locale,
  })
  await page.goto(`${process.env['UI_URL']}/test/ui/index.html?${query.toString()}`)
  // The route and basalt-ui's language pack are lazy chunks.
  await page.waitForLoadState('networkidle')
  // In the phone frame a state may be one tap away that is on the page at a wider box.
  const layout = layoutFor(item.width, height)
  const to = layout === 'narrow' ? (item.state.phone ?? item.state) : item.state
  if (to.click !== undefined) await page.getByTestId(to.click).click()
  if (item.state.press !== undefined)
    await page.getByRole('button', { name: item.state.press }).click()
  if (item.state.key !== undefined) {
    await page.getByTestId('card').first().waitFor()
    await page.keyboard.press(item.state.key)
  }
  await page
    .getByTestId(to.ready)
    .first()
    .waitFor({ timeout: 10_000 })
    .catch((error: unknown) => {
      throw new Error([`${item.state.name} did not mount`, ...errors, String(error)].join('\n'))
    })
  // The room lays itself out by its container's width after the first paint: wait for the layout this width gives. The
  // Insights states then wait for the panel's one read of the room's history, but for the state that shows it loading.
  await page.waitForFunction((want) => {
    const frame = document.querySelector('[data-testid=room]')
    return frame === null || frame.getAttribute('data-layout') === want
  }, layout)
  // The room measures its boxes after the layout lands (ResizeObserver), and an open rail moves them over the next frames:
  // wait until the room's boxes hold still for three frames, so a shot never catches one mid-measure.
  await page.waitForFunction(() => {
    const boxes = JSON.stringify(
      [
        ...document.querySelectorAll(
          '[data-testid=room] [data-testid], [data-slot="panel-rail-panel"]',
        ),
      ].map((element) => {
        const box = element.getBoundingClientRect()
        return [box.x, box.y, box.width, box.height]
      }),
    )
    const held = window as unknown as { boxes?: string; held?: number }
    held.held = boxes === held.boxes ? (held.held ?? 0) + 1 : 0
    held.boxes = boxes
    return held.held >= 3
  })
  // The table comes in chunks of its own (src/shell/room-parts.ts): the room's frame and round bar
  // stand before it, and `networkidle` may be over before a busy browser has run them. A room with no view draws none.
  await page.waitForFunction(() => {
    if (document.querySelector('[data-testid=room]') === null) return true
    if (document.querySelector('[data-testid=status-screen]') !== null) return true
    const tables = [...document.querySelectorAll('[data-testid=table]')]
    return tables.length > 0 && tables.every((table) => table.childElementCount > 0)
  })
  // The table's lazy parts (the result panel, the spectators) stand as a hidden `data-pending` until they load: a shot waits for them.
  await page.waitForFunction(
    () => document.querySelector('[data-testid=table] [data-pending]') === null,
  )
  if (item.state.feature === 'insights' && item.state.name !== 'loading')
    await page.waitForFunction(
      () => document.querySelector('[data-testid=insights][data-phase=loading]') === null,
    )
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  })
  if (errors.length > 0) throw new Error(`the page threw: ${errors.join('\n')}`)
}
