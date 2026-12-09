/**
 * The landing page in a browser (row v9-site-landing), over make site's fixture-production build: that a product shot
 * loads its code only when a visitor reaches it, the page without JavaScript, reduced motion, the film the scroll
 * plays, the join field, Back to and landing_cta. That every heading and claim is in the HTML is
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

/** The hero's table as the wide layout draws it (the page is 1280 px wide). */
const hero = (page: Page) => page.locator('[data-hero] [data-size="wide"] [data-frame]')
const wake = (page: Page) => page.locator('[data-hero]').hover()
const heroHydrated = (page: Page) =>
  expect(page.locator('[data-hero] astro-island[ssr]')).toHaveCount(0)

test.use({ viewport: { width: 1280, height: 800 } })

test('no product shot loads its code until a visitor reaches it: a pointer over the hero, the keyboard on a section', async ({
  page,
}) => {
  const asked = await serve(page, away)
  await page.goto(`${origin}/`)
  await page.waitForLoadState('networkidle')
  expect(loaded(asked, 'shot')).toBe(false)
  await expect(page.locator('astro-island[ssr]')).toHaveCount(5)

  await wake(page)
  await heroHydrated(page)
  expect(loaded(asked, 'shot')).toBe(true)
  // The others still stand as their HTML until they are reached in turn.
  await expect(page.locator('[data-shot] astro-island[ssr]')).toHaveCount(4)
  await page.locator('[data-shot="phone"]').getByRole('button', { name: 'Play the round' }).focus()
  await expect(page.locator('[data-shot="phone"] astro-island[ssr]')).toHaveCount(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the three ways in are there, and Start planning opens /room/new', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByLabel('Link, number or name')).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'The rooms you opened on this device' }),
    ).toHaveAttribute('href', '/room')
    // The hero's static frame stands in the HTML, settled.
    await expect(hero(page)).toHaveAttribute('data-playing', 'false')
    await page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }).click()
    await expect(page).toHaveURL(`${origin}/room/new`)
  })
})

test.describe('motion', () => {
  test('with reduced motion the hero shows the settled table and runs no animation', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    const settled = await hero(page).getAttribute('data-frame')
    await wake(page)
    await heroHydrated(page)
    await page.clock.fastForward(20_000)
    await expect(hero(page)).toHaveAttribute('data-frame', settled ?? '')
    await expect(hero(page)).toHaveAttribute('data-playing', 'false')
    await expect(hero(page).getByText('Average 6.7').first()).toBeVisible()
    await expect(
      page.locator('[data-hero]').getByRole('button', { name: 'Play the round' }),
    ).toBeHidden()
    const running = await hero(page).evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    )
    expect(running).toBe(0)
  })

  test('without reduced motion the hero plays the round once it is reached, and rests on its still', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    const settled = await hero(page).getAttribute('data-frame')
    await page.clock.fastForward(5_000)
    await expect(hero(page)).toHaveAttribute('data-playing', 'false')
    await wake(page)
    await heroHydrated(page)
    // Each frame's timer is set by the one before it, so the clock runs through them rather than jumping.
    await page.clock.runFor(1_000)
    await expect(hero(page)).toHaveAttribute('data-playing', 'true')
    await expect(hero(page)).not.toHaveAttribute('data-frame', settled ?? '')
    await page.clock.runFor(20_000)
    await expect(hero(page)).toHaveAttribute('data-frame', settled ?? '')
    await expect(hero(page)).toHaveAttribute('data-playing', 'false')
    await expect(
      page.locator('[data-hero]').getByRole('button', { name: 'Play it again' }),
    ).toBeVisible()
  })

  test('the film plays one round as the page scrolls, in CSS alone', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    const frames = page.locator('[data-film] li > div:last-child')
    await expect(frames).toHaveCount(3)
    const opacity = (nth: number) =>
      frames.nth(nth).evaluate((element) => Number(getComputedStyle(element).opacity))
    const track = await page.locator('[data-film] ol').evaluate((element) => {
      const box = element.parentElement!.getBoundingClientRect()
      return { top: box.top + window.scrollY, height: box.height }
    })
    await page.evaluate((y) => window.scrollTo(0, y), track.top)
    await expect.poll(() => opacity(2)).toBeLessThan(0.1)
    await page.evaluate((y) => window.scrollTo(0, y), track.top + track.height - 800)
    await expect.poll(() => opacity(2)).toBeGreaterThan(0.9)
  })

  test('with reduced motion the film stands as three steps side by side', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    const frames = page.locator('[data-film] li > div:last-child')
    for (const nth of [0, 1, 2])
      expect(await frames.nth(nth).evaluate((element) => getComputedStyle(element).opacity)).toBe(
        '1',
      )
    const tops = await frames.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().top),
    )
    expect(new Set(tops.map(Math.round)).size).toBe(1)
  })
})

test.describe('Join a room', () => {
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
      await page.getByLabel('Link, number or name').fill(input)
      await page.getByRole('button', { name: 'Join room' }).click()
      await expect(page).toHaveURL(`${origin}${path}`)
    })

  test('a wrong input says what to type and opens nothing', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    const field = page.getByLabel('Link, number or name')
    await field.fill('not a room!')
    await page.getByRole('button', { name: 'Join room' }).click()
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
    await expect(
      page.getByRole('link', { name: 'The rooms you opened on this device' }),
    ).toBeVisible()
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
    () => page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }).click(),
    {
      location: 'hero',
      way: 'start',
    },
  )
  await click(() => page.locator('header').getByRole('link', { name: 'Start planning' }).click(), {
    location: 'header',
    way: 'start',
  })
  await click(
    () => page.locator('[data-cta="footer"]').getByRole('link', { name: 'Start planning' }).click(),
    {
      location: 'footer',
      way: 'start',
    },
  )
  await click(
    async () => {
      await page.getByLabel('Link, number or name').fill('482913')
      await page.getByRole('button', { name: 'Join room' }).click()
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
