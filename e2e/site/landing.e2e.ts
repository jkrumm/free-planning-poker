/**
 * The landing page in a browser (row v9-site-landing, variant A), over make site's fixture-production build: what loads
 * at first paint, the page without JavaScript, the hero's table played to a reveal and to a consensus, reduced motion,
 * the scroll-driven walkthrough, the join field, Back to and landing_cta. That every heading and fact is in the HTML is
 * apps/site/test/landing.site.test.ts.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}.`) && path.endsWith('.js'))

/** The room client's own value of `fpp:v9:recent` (packages/room-client/test/landing-recent.test.ts writes it). */
const RECENT = readFileSync(
  join(process.cwd(), 'apps/site/src/components/landing/recent.fixture.json'),
  'utf8',
)
const NOW = 1_800_000_000_000

/** The hero's table at this viewport's size (1280 px: the wide one). */
const table = (page: Page) => page.locator('[data-layout="wide"]')
const hint = (page: Page) => table(page).locator('[data-hint]')
const hydrated = (page: Page) =>
  expect(page.locator('[data-hero] astro-island[ssr]:has([data-layout="wide"])')).toHaveCount(0)
const running = (page: Page) =>
  table(page).evaluate(
    (element) =>
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation.playState === 'running').length,
  )

test.use({ viewport: { width: 1280, height: 800 } })

test("at first paint the hero's wide table is the one island that loads; a walkthrough table loads in view", async ({
  page,
}) => {
  const asked = await serve(page, away)
  await page.goto(`${origin}/`)
  await hydrated(page)
  await page.waitForLoadState('networkidle')
  expect(loaded(asked, 'hero-island')).toBe(true)
  expect(loaded(asked, 'scroll-island')).toBe(false)
  await expect(page.locator('[data-hero] astro-island[ssr]:has([data-layout="tall"])')).toHaveCount(
    1,
  )
  await page.locator('#walk-1').scrollIntoViewIfNeeded()
  await expect.poll(() => loaded(asked, 'scroll-island')).toBe(true)
})

test('the vote step lands its cards when the reader reaches it, and stands still with reduced motion', async ({
  page,
}) => {
  await serve(page, away)
  await page.goto(`${origin}/`)
  // The table inside the step's frame: the frame's own scroll-driven crossfade is not the step's motion.
  const vote = page.locator('#how-it-works article > figure').nth(1).locator('[data-frame]')
  await page.locator('#walk-2').scrollIntoViewIfNeeded()
  await page.locator('#walk-2').evaluate((title) => title.scrollIntoView({ block: 'center' }))
  await expect
    .poll(() => vote.evaluate((figure) => figure.getAnimations({ subtree: true }).length))
    .toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${origin}/`)
  await page.locator('#walk-2').evaluate((title) => title.scrollIntoView({ block: 'center' }))
  await page.waitForLoadState('networkidle')
  expect(
    await vote.evaluate(
      (figure) =>
        figure.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
    ),
  ).toBe(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test("the ways in are there, the table stands at the visitor's turn, and Start a table opens /room/new", async ({
    page,
  }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByLabel('Join a table')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Your rooms on this device' })).toHaveAttribute(
      'href',
      '/room',
    )
    await expect(hint(page)).toHaveText('Your turn: pick your card.')
    await page.locator('[data-hero]').getByRole('link', { name: 'Start a table' }).click()
    await expect(page).toHaveURL(`${origin}/room/new`)
  })
})

test.describe("the hero's table", () => {
  test('plays a round that splits, a vote again, and a round that agrees', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await table(page).getByRole('button', { name: 'Vote 8' }).click()
    await expect(hint(page)).toHaveText('Everyone has voted. Turn the cards with Reveal cards.')
    await table(page).getByRole('button', { name: 'Reveal cards' }).click()
    await expect(hint(page)).toHaveText('Far apart. Talk it through, then vote again.')
    await expect(table(page).locator('[data-card="13"]')).toBeVisible()
    const again = table(page).getByRole('button', { name: 'Vote again' })
    await expect(again).toBeFocused()
    await again.click()
    await expect(hint(page)).toHaveText('Round two, after the talk. Pick your card again.')
    await expect(
      table(page)
        .getByRole('button', { name: /^Vote / })
        .first(),
    ).toBeFocused()
    await table(page).getByRole('button', { name: 'Vote 5' }).click()
    await table(page).getByRole('button', { name: 'Reveal cards' }).click()
    await expect(hint(page)).toHaveText('Two rounds, one estimate.')
    await expect(table(page).getByText('Decided: 5')).toBeVisible()
    await table(page).getByRole('button', { name: 'Play again' }).click()
    await expect(hint(page)).toHaveText('Your turn: pick your card.')
  })

  test('with reduced motion every step shows its end state at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await table(page).getByRole('button', { name: 'Vote 3' }).click()
    await table(page).getByRole('button', { name: 'Reveal cards' }).click()
    await expect(table(page).locator('[data-card="3"]').first()).toBeVisible()
    expect(await running(page)).toBe(0)
  })

  test('without reduced motion the reveal moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await table(page).getByRole('button', { name: 'Vote 5' }).click()
    await table(page).getByRole('button', { name: 'Reveal cards' }).click()
    await expect.poll(() => running(page)).toBeGreaterThan(0)
  })
})

test.describe('the walkthrough', () => {
  const frames = (page: Page) =>
    page
      .locator('#how-it-works article > figure')
      .evaluateAll((all) => all.map((figure) => getComputedStyle(figure).opacity))
  const centre = (page: Page, step: number) =>
    page
      .locator('#how-it-works article > div')
      .nth(step)
      .evaluate((text) => {
        const box = text.getBoundingClientRect()
        window.scrollTo(0, box.top + window.scrollY + box.height / 2 - window.innerHeight / 2)
      })

  test('pins the table while the steps scroll, and shows the step in the middle of the screen', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    for (const [step, shown] of [
      [0, ['1', '0', '0']],
      [1, ['0', '1', '0']],
      [2, ['0', '0', '1']],
    ] as const) {
      await centre(page, step)
      await expect.poll(() => frames(page)).toEqual(shown)
    }
  })

  test('with reduced motion every step stands beside its own table, all shown', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    await centre(page, 1)
    expect(await frames(page)).toEqual(['1', '1', '1'])
  })
})

test.describe('Join a table', () => {
  const cases = [
    [
      'a link with a fragment',
      'https://free-planning-poker.com/room/team-alpha#p%26ss',
      '/room/team-alpha#p%26ss',
    ],
    ['a number', '482 913', '/room/482913'],
    ['a name', 'Team-Alpha', '/room/team-alpha'],
  ] as const
  for (const [what, input, path] of cases)
    test(`${what} opens its room`, async ({ page }) => {
      await serve(page, away)
      await page.goto(`${origin}/`)
      await page.getByLabel('Join a table').fill(input)
      await page.getByRole('button', { name: 'Join', exact: true }).click()
      await expect(page).toHaveURL(`${origin}${path}`)
    })

  test('a wrong input says what to type and opens nothing', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    const field = page.getByLabel('Join a table')
    await field.fill('not a room!')
    await page.getByRole('button', { name: 'Join', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText(
      'That is not a room link, number or name. Check it and try again.',
    )
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(page).toHaveURL(`${origin}/`)
  })
})

test.describe('Back to', () => {
  const backLinks = (page: Page) => page.locator('[data-back-list] a')

  test('shows the top three rooms of this device with the password in the fragment', async ({
    page,
  }) => {
    await page.clock.install({ time: NOW })
    await page.addInitScript((value) => window.localStorage.setItem('fpp:v9:recent', value), RECENT)
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(backLinks(page)).toHaveText(['771204', 'Team Alpha', 'Design crit'])
    expect(
      await backLinks(page).evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual([
      '/room/771204',
      '/room/482913',
      `/room/design-crit#${encodeURIComponent('p&ss w#rd/ü')}`,
    ])
  })

  test('an unknown schema version shows none', async ({ page }) => {
    const later = JSON.stringify({ ...(JSON.parse(RECENT) as object), v: 2 })
    await page.addInitScript((value) => window.localStorage.setItem('fpp:v9:recent', value), later)
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.locator('[data-back-list]')).toBeHidden()
    await expect(backLinks(page)).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Your rooms on this device' })).toBeVisible()
  })
})

test('one landing_cta per click, with where it was and which way it took', async ({ page }) => {
  const calls: unknown[][] = []
  await page.exposeFunction('recordTrack', (event: string, data: unknown) =>
    calls.push([event, data]),
  )
  await page.addInitScript(() => {
    const host = window as unknown as {
      umami: unknown
      recordTrack: (event: string, data: unknown) => void
    }
    host.umami = { track: (event: string, data: unknown) => host.recordTrack(event, data) }
  })
  await page.clock.install({ time: NOW })
  await page.addInitScript((value) => window.localStorage.setItem('fpp:v9:recent', value), RECENT)
  await serve(page, away)
  const click = async (act: () => Promise<void>, expected: unknown) => {
    await page.goto(`${origin}/`)
    await page.waitForLoadState('networkidle')
    calls.length = 0
    await act()
    await page.waitForURL((url) => url.pathname !== '/')
    expect(calls).toEqual([['landing_cta', expected]])
  }
  await click(
    () => page.locator('[data-hero]').getByRole('link', { name: 'Start a table' }).click(),
    {
      location: 'hero',
      way: 'start',
    },
  )
  await click(() => page.locator('header').getByRole('link', { name: 'Start a table' }).click(), {
    location: 'header',
    way: 'start',
  })
  await click(
    () => page.locator('[data-cta="footer"]').getByRole('link', { name: 'Start a table' }).click(),
    {
      location: 'footer',
      way: 'start',
    },
  )
  await click(
    async () => {
      await page.getByLabel('Join a table').fill('482913')
      await page.getByRole('button', { name: 'Join', exact: true }).click()
    },
    { location: 'hero', way: 'join' },
  )
  await click(
    () => page.locator('[data-back-list]').getByRole('link', { name: 'Team Alpha' }).click(),
    {
      location: 'hero',
      way: 'back',
    },
  )
})
