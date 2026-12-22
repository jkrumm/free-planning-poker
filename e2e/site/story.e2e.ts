/**
 * /how-it-is-built in a browser, over make site's fixture-production build: what its HTML cannot prove. Nothing of the simulator
 * loads before a click, the panes run the room's rules, a session's hash is the one of `bun run sim`, the planted bug breaks a rule,
 * and a phone needs no sideways scroll. The words and figures are apps/site/test/story.site.test.ts.
 */
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}`) && path.endsWith('.js'))
const panes = (page: Page) => page.locator('[data-receive]')
const simulator = (page: Page) => page.locator('[data-simulator]')

/** Reaches for an island and waits until it is awake. */
async function wake(page: Page, island: ReturnType<typeof panes>) {
  await island.hover()
  await expect(page.locator('astro-island[ssr]').filter({ has: island })).toHaveCount(0)
}

async function open(page: Page): Promise<string[]> {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const asked = await serve(page, away)
  await page.goto(`${origin}/how-it-is-built`)
  await page.waitForLoadState('networkidle')
  return asked
}

test.use({ viewport: { width: 1440, height: 900 } })

test('the others receive no card before the reveal, and the same message after it', async ({
  page,
}) => {
  const asked = await open(page)
  expect(loaded(asked, 'panes'), 'before a reach').toBe(false)
  await wake(page, panes(page))
  await panes(page).getByRole('button', { name: '13', exact: true }).click()
  const yours = panes(page).getByRole('region', { name: 'Sent to you' }).locator('pre')
  const theirs = panes(page).getByRole('region', { name: 'Sent to Pål' }).locator('pre')
  await expect(yours).toContainText('"label": "13"')
  await expect(theirs).toContainText('null')
  await expect(theirs).not.toContainText('13')
  await panes(page).getByRole('button', { name: 'Turn the cards' }).click()
  await expect(theirs).toContainText('"label": "13"')
  expect(await yours.textContent()).toBe(await theirs.textContent())
  await panes(page).getByRole('button', { name: 'New round' }).click()
  await expect(yours).toContainText('voting')
  await expect(panes(page).getByRole('button', { name: 'Turn the cards' })).toBeDisabled()
  expect(loaded(asked, 'simulator.worker'), 'the simulator stays where it is').toBe(false)
})

test('a double click on the reveal leaves the cards open, and an agreed round is followed by another', async ({
  page,
}) => {
  await open(page)
  await wake(page, panes(page))
  // Pål's card.
  await panes(page).getByRole('button', { name: '5', exact: true }).click()
  await panes(page).getByRole('button', { name: 'Turn the cards' }).dblclick()
  await expect(panes(page)).toHaveAttribute('data-receive', 'revealed')
  await panes(page).getByRole('button', { name: 'New round' }).click()
  await expect(panes(page)).toHaveAttribute('data-receive', 'voting')
  await panes(page).getByRole('button', { name: '5', exact: true }).click()
  await expect(panes(page).getByRole('button', { name: 'Turn the cards' })).toBeEnabled()
})

test('the simulator loads on a click, plays a session by its number and finds the planted bug', async ({
  page,
}) => {
  const asked = await open(page)
  await wake(page, simulator(page))
  expect(loaded(asked, 'simulator.worker'), 'before a click').toBe(false)
  const number = simulator(page).getByLabel('Session number')
  await number.fill('43')
  await number.press('Enter')
  // What `bun run sim --seed 43` prints.
  await expect(simulator(page)).toContainText('41806b299506a4a2')
  await expect(simulator(page)).toHaveAttribute('data-simulator', 'held')
  expect(loaded(asked, 'simulator.worker')).toBe(true)
  await simulator(page).getByRole('switch', { name: 'Planted bug' }).click()
  await expect(simulator(page)).toHaveAttribute('data-simulator', 'broken')
  await expect(simulator(page)).toContainText(/Rule broken at step \d/)
  await expect(simulator(page)).toContainText('bun run sim --seed 43 --fault vote-any-round')
})

test('a hundred sessions hold, and with the bug many do not; a square opens its session', async ({
  page,
}) => {
  // Two hundred sessions take about two seconds; a loaded host takes many times that.
  test.setTimeout(120_000)
  await open(page)
  await wake(page, simulator(page))
  await simulator(page).getByRole('button', { name: 'Run a hundred' }).click()
  await expect(simulator(page)).toContainText('100 of 100 kept every rule.', { timeout: 60_000 })
  await simulator(page).getByRole('switch', { name: 'Planted bug' }).click()
  await expect(simulator(page)).toContainText(/\d+ of 100 broke a rule\./, { timeout: 60_000 })
  const broken = simulator(page)
    .getByRole('button', { name: /: rule broken$/ })
    .nth(1)
  const seed = /\d+/.exec((await broken.getAttribute('aria-label')) ?? '')![0]
  await broken.click()
  await expect(simulator(page)).toContainText(`bun run sim --seed ${seed} --fault`)
  // The switch compares the same hundred, whichever square is open.
  await simulator(page).getByRole('switch', { name: 'Planted bug' }).click()
  await expect(simulator(page)).toContainText('100 of 100 kept every rule.', { timeout: 60_000 })
  await expect(simulator(page).getByRole('button', { name: 'Session 303: held' })).toHaveCount(1)
})

test('a number that is none is named, and the simulator does not run it', async ({ page }) => {
  await open(page)
  await wake(page, simulator(page))
  await simulator(page).getByLabel('Session number').fill('twelve')
  await expect(simulator(page).getByText('A whole number from 0 to 4294967295.')).toBeVisible()
  await expect(simulator(page).getByRole('button', { name: 'Run', exact: true })).toBeDisabled()
})

for (const width of [360, 390, 1024])
  test(`nothing stands wider than a window of ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await open(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
