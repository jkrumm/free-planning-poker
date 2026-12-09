/**
 * The landing page in a browser (row v9-site-landing, variant B), over make site's fixture-production build: which
 * scripts load when, a round of the game from the first card to the outcome, the page without JavaScript, reduced
 * motion, the join field, Back to and landing_cta. That every heading and claim is in the HTML is
 * apps/site/test/landing.site.test.ts; that the game's rules are the room's is dealer.test.ts.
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

const game = (page: Page) => page.locator('[data-game]')
const hydrated = (page: Page) =>
  expect(page.locator('[data-hero] astro-island[ssr]')).toHaveCount(0)
const pick = (page: Page, label: string) =>
  game(page)
    .getByRole('button', { name: `Vote ${label}`, exact: true })
    .click()

test.use({ viewport: { width: 1280, height: 800 } })

test('at first paint the game loads, and no other island', async ({ page }) => {
  const asked = await serve(page, away)
  await page.goto(`${origin}/`)
  await hydrated(page)
  await page.waitForLoadState('networkidle')
  expect(loaded(asked, 'game')).toBe(true)
  for (const chunk of ['figures', 'weeks', 'cards', 'when'])
    expect(loaded(asked, chunk), chunk).toBe(false)
})

test.describe('a round', () => {
  test('a card, the bots, the countdown, the reveal, then the outcome and the next topic', async ({
    page,
  }) => {
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await expect(game(page).getByText('Fix the typo in the welcome email')).toBeVisible()
    await pick(page, '1')
    await page.clock.runFor(1200)
    await expect(game(page).getByText('Revealing in 2 seconds')).toBeVisible()
    await page.clock.runFor(2200)
    await expect(game(page).getByText('Consensus on 1')).toBeVisible()
    await page.clock.runFor(2000)
    await expect(game(page)).toHaveAttribute('data-step', 'outcome')
    await expect(game(page).getByText('That is the whole game.', { exact: true })).toBeVisible()
    await expect(game(page).getByRole('link', { name: 'Start a real table' })).toHaveAttribute(
      'href',
      '/room/new',
    )
    // The sound is offered after the first round, and is off.
    await expect(game(page).getByRole('switch', { name: 'Sound' })).not.toBeChecked()
    await game(page).getByRole('button', { name: 'Next topic' }).click()
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await expect(game(page).getByText('Export the sprint report as CSV')).toBeVisible()
  })

  test('a split names its ends and who explains first', async ({ page }) => {
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await pick(page, '8')
    await page.clock.runFor(6000)
    await expect(game(page).getByText('No agreement yet.', { exact: true })).toBeVisible()
    await expect(
      game(page).getByText(
        'In a real room, the lowest and the highest card explain first, then everyone votes again.',
        { exact: true },
      ),
    ).toBeVisible()
  })

  test('with reduced motion the outcome stands at once after the reveal, and nothing moves', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    await hydrated(page)
    await pick(page, '1')
    await game(page).getByRole('button', { name: 'Reveal cards' }).click()
    await page.clock.runFor(100)
    await expect(game(page)).toHaveAttribute('data-step', 'outcome')
    const running = await game(page).evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    )
    expect(running).toBe(0)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the table stands, and the way past it, the join field and the link to /room are there', async ({
    page,
  }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await expect(page.getByLabel('Room', { exact: true })).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'The rooms you opened on this device' }),
    ).toHaveAttribute('href', '/room')
    await game(page).getByRole('link', { name: 'Skip the round: start a real table' }).click()
    await expect(page).toHaveURL(`${origin}/room/new`)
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
      await page.getByLabel('Room', { exact: true }).fill(input)
      await page.getByRole('button', { name: 'Join room' }).click()
      await expect(page).toHaveURL(`${origin}${path}`)
    })

  test('a wrong input says what to type and opens nothing', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    const field = page.getByLabel('Room', { exact: true })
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
    () => game(page).getByRole('link', { name: 'Skip the round: start a real table' }).click(),
    {
      location: 'hero',
      way: 'start',
    },
  )
  await click(
    async () => {
      await hydrated(page)
      await pick(page, '1')
      await page.clock.runFor(6000)
      await game(page).getByRole('link', { name: 'Start a real table' }).click()
    },
    { location: 'hero', way: 'start' },
  )
  await click(() => page.locator('header').getByRole('link', { name: 'Start planning' }).click(), {
    location: 'header',
    way: 'start',
  })
  await click(
    () =>
      page.locator('[data-cta="footer"]').getByRole('link', { name: 'Start a real table' }).click(),
    {
      location: 'footer',
      way: 'start',
    },
  )
  await click(
    async () => {
      await page.getByLabel('Room', { exact: true }).fill('482913')
      await page.getByRole('button', { name: 'Join room' }).click()
    },
    { location: 'footer', way: 'join' },
  )
  await click(
    () => page.locator('[data-back-list]').getByRole('link', { name: 'Team Alpha' }).click(),
    {
      location: 'footer',
      way: 'back',
    },
  )
})
