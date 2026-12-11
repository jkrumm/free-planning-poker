/**
 * The landing page in a browser (row v9-site-landing), over make site's fixture-production build: that the hero's game
 * and a product shot load their code only when a visitor reaches them, a round played at the game's table, the page
 * without JavaScript, reduced motion, the join field, Back to and landing_cta. That every heading and claim is in the HTML is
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

/** Stands in for Umami's script and returns every call the page makes to it, in order. */
async function recordUmami(page: Page): Promise<unknown[][]> {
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
  return calls
}

const joinLink = (page: Page) => page.getByText('Have an invite? Join a room', { exact: true })

/** The hero's game, and its table as the wide layout draws it (the page is 1280 px wide). */
const game = (page: Page) => page.locator('[data-hero] [data-game]')
const card = (page: Page, label: string) =>
  page.locator(`[data-hero] [data-size="wide"] [data-testid="card"][data-card="${label}"]`)
const wake = (page: Page) => page.locator('[data-hero]').hover()
const heroHydrated = (page: Page) =>
  expect(page.locator('[data-hero] astro-island[ssr]')).toHaveCount(0)

test.use({ viewport: { width: 1280, height: 800 } })

test('on a phone the action and a table with its whole hand stand in the first screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await serve(page, away)
  await page.goto(`${origin}/`)
  const hand = page.locator('[data-hero] [data-size="tall"] [data-testid="card"][data-card="8"]')
  await expect(
    page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }),
  ).toBeInViewport()
  await expect(hand).toBeInViewport({ ratio: 1 })
})

test('no island loads its code until a visitor reaches it: a pointer over the game, the keyboard on a section', async ({
  page,
}) => {
  const asked = await serve(page, away)
  await page.goto(`${origin}/`)
  await page.waitForLoadState('networkidle')
  expect(loaded(asked, 'game')).toBe(false)
  expect(loaded(asked, 'shot')).toBe(false)
  await expect(page.locator('astro-island[ssr]')).toHaveCount(5)

  await wake(page)
  await heroHydrated(page)
  expect(loaded(asked, 'game')).toBe(true)
  // The others still stand as their HTML until they are reached in turn.
  await expect(page.locator('[data-shot] astro-island[ssr]')).toHaveCount(4)
  await page.locator('[data-shot="phone"]').getByRole('button', { name: 'Play the round' }).focus()
  await expect(page.locator('[data-shot="phone"] astro-island[ssr]')).toHaveCount(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the ways in are there, and Start planning opens /room/new', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // The quiet link opens the field with no script, and a device with no rooms is offered none.
    await expect(page.getByLabel('Link, number or name')).toBeHidden()
    await joinLink(page).click()
    await expect(page.getByLabel('Link, number or name')).toBeVisible()
    await expect(page.locator('[data-back]')).toBeHidden()
    // The game's table stands in the HTML as the round opens, with a way past it.
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await expect(card(page, '5')).toBeVisible()
    await expect(
      game(page).getByRole('link', { name: 'Skip the round: start a real table' }),
    ).toHaveAttribute('href', '/room/new')
    await page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }).click()
    await expect(page).toHaveURL(`${origin}/room/new`)
  })
})

test.describe('motion', () => {
  test('a round at the game: a card, three bots, the countdown, the reveal, the result and a way to a real table', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.clock.install()
    const calls = await recordUmami(page)
    await serve(page, away)
    await page.goto(`${origin}/`)
    await wake(page)
    await heroHydrated(page)
    await card(page, '1').click()
    await expect(card(page, '1')).toHaveAttribute('aria-pressed', 'true')
    expect(calls).toEqual([])
    // The bots vote within 1.2 s, the countdown takes 2 s, the cards turn and gather on the agreement.
    await page.clock.runFor(6_000)
    await expect(game(page)).toHaveAttribute('data-step', 'outcome')
    await expect(game(page).getByText('Consensus', { exact: true })).toBeVisible()
    await expect(game(page).getByText('You, Mara, Jonas, Aiko')).toBeVisible()
    await expect(game(page).getByText('That is a whole round.', { exact: true })).toBeVisible()
    await expect(game(page).getByRole('link', { name: 'Start a real table' })).toHaveAttribute(
      'href',
      '/room/new',
    )
    expect(calls).toEqual([['demo_round_done', {}]])
    // The table's own next step opens the next topic, fresh.
    await game(page).getByRole('button', { name: 'Next topic' }).click()
    await expect(game(page)).toHaveAttribute('data-topic', '1')
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    expect(calls).toHaveLength(1)
  })

  test('a split, then the vote again the room offers: the bots meet on 8 and the topic is decided', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await serve(page, away)
    await page.goto(`${origin}/`)
    await wake(page)
    await heroHydrated(page)
    for (const topic of ['1', '2']) {
      await card(page, '1').click()
      await page.clock.runFor(6_000)
      await game(page).getByRole('button', { name: 'Next topic' }).click()
      await expect(game(page)).toHaveAttribute('data-topic', topic)
    }
    await card(page, '3').click()
    await page.clock.runFor(6_000)
    await expect(game(page)).toHaveAttribute('data-step', 'outcome')
    await expect(game(page).getByText('No agreement yet.', { exact: true })).toBeVisible()
    await game(page).getByRole('button', { name: 'Vote again' }).click()
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await card(page, '8').click()
    await page.clock.runFor(6_000)
    await expect(game(page).getByText('Consensus', { exact: true })).toBeVisible()
    // With reduced motion nothing in the game is still running once the round has come out.
    const running = await game(page).evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    )
    expect(running).toBe(0)
  })

  test("a card picked while the game's code loads is played once it is awake", async ({ page }) => {
    await serve(page, away)
    // Hold the game's code back a moment, as a slow network would.
    await page.route('**/_astro/game.*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600))
      await route.fallback()
    })
    await page.goto(`${origin}/`)
    await card(page, '5').click()
    await heroHydrated(page)
    await expect(card(page, '5')).toHaveAttribute('aria-pressed', 'true')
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
      await joinLink(page).click()
      await page.getByLabel('Link, number or name').fill(input)
      await page.getByRole('button', { name: 'Join room' }).click()
      await expect(page).toHaveURL(`${origin}${path}`)
    })

  test('a wrong input says what to type and opens nothing', async ({ page }) => {
    await serve(page, away)
    await page.goto(`${origin}/`)
    await joinLink(page).click()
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
    await expect(page.locator('[data-back]')).toBeHidden()
    await expect(backLinks(page)).toHaveCount(0)
  })
})

test('one landing_cta per click, with where it was and which way it took', async ({ page }) => {
  const calls = await recordUmami(page)
  await page.clock.install({ time: NOW })
  await page.addInitScript((value) => window.localStorage.setItem('fpp:v9:recent', value), RECENT)
  await serve(page, away)
  const click = async (
    act: () => Promise<void>,
    expected: unknown,
    ...then: readonly unknown[][]
  ) => {
    await page.goto(`${origin}/`)
    await page.waitForLoadState('networkidle')
    calls.length = 0
    await act()
    await page.waitForURL((url) => url.pathname !== '/')
    expect(calls).toEqual([['landing_cta', expected], ...then])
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
    () =>
      page
        .locator('[data-hero] [data-game]')
        .getByRole('link', { name: 'Skip the round: start a real table' })
        .click(),
    { location: 'hero', way: 'start' },
    ['demo_skip_to_room', {}],
  )
  await click(
    async () => {
      await joinLink(page).click()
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
