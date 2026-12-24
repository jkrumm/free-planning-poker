/**
 * The landing page in a browser (row v9-site-landing, the design sitting's page since 2026-12-21), over make site's
 * fixture-production build: the demo runs by itself once the page is idle and hands over when reached, the result card
 * and the phone's game load their code only when a visitor reaches them, a round played at the demo's table, the page
 * without JavaScript, reduced motion and the pause control, the join field, Back to and landing_cta. That every heading and claim is in the HTML is
 * apps/site/test/landing.site.test.ts.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'
import { recordUmami } from './umami.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}.`) && path.endsWith('.js'))

/** The room client's own value of `fpp:v9:recent` (packages/room-client/test/landing-recent.test.ts writes it). */
const RECENT = readFileSync(
  join(process.cwd(), 'apps/site/src/components/landing/recent.fixture.json'),
  'utf8',
)
const NOW = 1_800_000_000_000

const joinLink = (page: Page) => page.getByText('Join existing room', { exact: true })

/** The demo's game, and its table as the wide layout draws it (the page is 1280 px wide). */
const game = (page: Page) => page.locator('[data-hero] [data-game]')
/** What a screen reader hears once a round has come out: the demo has no bar under its table. */
const said = (page: Page) => game(page).locator('[data-said]')
const card = (page: Page, label: string) =>
  page.locator(`[data-hero] [data-size="wide"] [data-testid="card"][data-card="${label}"]`)
const wake = (page: Page) => page.locator('[data-hero]').hover()
const heroHydrated = (page: Page) =>
  expect(page.locator('[data-hero] astro-island[ssr]')).toHaveCount(0)

/** Counts the changes a screen reader would hear in the demo: text that changes inside one of its live regions. */
const listen = (page: Page) =>
  page.evaluate(() => {
    const game = document.querySelector('[data-hero] [data-game]')
    if (game === null) throw new Error('the demo is not in the page')
    const heard = { count: 0 }
    ;(window as unknown as { heard: typeof heard }).heard = heard
    new MutationObserver((records) => {
      for (const record of records) {
        const node = record.target instanceof Element ? record.target : record.target.parentElement
        const live = node?.closest('[aria-live]')
        if (live && game.contains(live)) heard.count += 1
      }
    }).observe(game, { subtree: true, childList: true, characterData: true })
  })
const heard = (page: Page) =>
  page.evaluate(() => (window as unknown as { heard: { count: number } }).heard.count)

test.use({ viewport: { width: 1280, height: 800 } })

test('on a phone the action stands in the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await serve(page, away)
  await page.goto(`${origin}/`)
  await expect(
    page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }),
  ).toBeInViewport()
})

test('the demo loads once the page is idle; the result card and the phone wait for a visitor', async ({
  page,
}) => {
  const asked = await serve(page, away)
  await page.goto(`${origin}/`)
  await page.waitForLoadState('networkidle')
  await heroHydrated(page)
  expect(loaded(asked, 'game')).toBe(true)
  expect(loaded(asked, 'shot')).toBe(false)
  // The others still stand as their HTML until they are reached in turn.
  await expect(page.locator('[data-shot] astro-island[ssr]')).toHaveCount(2)
  await page.locator('[data-shot="phone"] [data-testid="card"]:visible').first().focus()
  await expect(page.locator('[data-shot="phone"] astro-island[ssr]')).toHaveCount(0)
})

test('a translated page hydrates its islands with the words its HTML holds', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrat|React error/i.test(message.text()))
      errors.push(message.text())
  })
  await serve(page, away)
  await page.goto(`${origin}/de`)
  await heroHydrated(page)
  const shot = page.locator('[data-shot="result"]')
  await shot.hover()
  await expect(shot.locator('astro-island[ssr]')).toHaveCount(0)
  await expect(shot.locator('[data-slot="table-resize"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the demo runs by itself until a visitor reaches for it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await serve(page, away)
  await page.goto(`${origin}/`)
  await heroHydrated(page)
  await expect(game(page)).toHaveAttribute('data-auto', '')
  await wake(page)
  await expect(game(page)).not.toHaveAttribute('data-auto', '')
  await expect(game(page)).toHaveAttribute('data-step', 'voting')
})

test("the demo says nothing to a screen reader while it plays by itself, and a visitor's vote is heard", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install()
  await serve(page, away)
  await page.goto(`${origin}/`)
  await heroHydrated(page)
  await expect(game(page)).toHaveAttribute('data-auto', '')
  await listen(page)
  // Under the fold of this window only a strip of it shows, and it rests: no round is played that nobody sees.
  // A second at a time: the page renders between the steps, as one long run of the clock would not let it.
  for (let second = 0; second < 12; second++) await page.clock.runFor(1_000)
  await expect(game(page)).toHaveAttribute('data-topic', '0')
  await expect(game(page)).toHaveAttribute('data-step', 'voting')
  await game(page).evaluate((element) => element.scrollIntoView())
  await expect(game(page)).not.toHaveAttribute('data-resting')
  // Twenty seconds of its own rounds, with nobody at the table: the topic moves on, and no line of the table changes.
  await page.clock.runFor(20_000)
  await expect(game(page)).not.toHaveAttribute('data-topic', '0')
  await expect(game(page)).toHaveAttribute('data-auto', '')
  expect(await heard(page)).toBe(0)
  await wake(page)
  await expect(game(page)).not.toHaveAttribute('data-auto', '')
  await card(page, '1').click()
  await expect.poll(() => heard(page)).toBeGreaterThan(0)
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
    // With no script the pause control could do nothing.
    await expect(page.locator('[data-basalt-motion]')).toBeHidden()
    // The game's table stands in the HTML as the round opens.
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await expect(card(page, '5')).toBeVisible()
    await page.locator('[data-ways]').getByRole('link', { name: 'Start planning' }).click()
    await expect(page).toHaveURL(`${origin}/room/new`)
  })
})

test.describe('motion', () => {
  test('a round at the game: a card, three bots near it, the reveal, the decided card and the next topic', async ({
    page,
  }) => {
    // With reduced motion the demo waits for the visitor's card instead of running by itself.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    const calls = await recordUmami(page)
    await serve(page, away)
    await page.goto(`${origin}/`)
    await wake(page)
    await heroHydrated(page)
    await card(page, '1').click()
    await expect(card(page, '1')).toHaveAttribute('aria-pressed', 'true')
    expect(calls).toEqual([])
    // The bots vote within 1.2 s, the countdown takes 2 s and the cards turn on a spread.
    await page.clock.runFor(6_000)
    await expect(game(page)).toHaveAttribute('data-step', 'outcome')
    // The bots answer near the visitor's card (plays.ts, NEAR_PLAYS): 1, 1, 2 and 2.
    await expect(said(page)).toContainText('Nearly agreed.')
    await game(page).getByRole('button', { name: 'Decide on 2' }).click()
    await expect(said(page)).toContainText('That is a whole round.')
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
    const calls = await recordUmami(page)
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
    await expect(said(page)).toContainText('No agreement yet.')
    expect(calls).toHaveLength(3)
    await game(page).getByRole('button', { name: 'Vote again' }).click()
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
    await card(page, '8').click()
    await page.clock.runFor(6_000)
    await expect(game(page).getByText('Consensus', { exact: true })).toBeVisible()
    expect(calls).toEqual(Array.from({ length: 4 }, () => ['demo_round_done', {}]))
    // With reduced motion nothing in the game is still running once the round has come out.
    const running = await game(page).evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    )
    expect(running).toBe(0)
  })

  // The phone's game waits for a visitor (client:interaction), so a card pressed while its code loads is pressed again
  // once it is awake; the demo loads on idle, before a visitor reaches it.
  test("a card picked while the phone's game loads is played once it is awake", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    // Hold the game's code back a moment, as a slow network would.
    await page.route('**/_astro/game.*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600))
      await route.fallback()
    })
    await page.goto(`${origin}/`)
    const phoneCard = page.locator(
      '[data-shot="phone"] [data-testid="card"][data-card="5"]:visible',
    )
    await phoneCard.click()
    await expect(page.locator('[data-shot="phone"] astro-island[ssr]')).toHaveCount(0)
    await expect(phoneCard).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('pause motion', () => {
  test('a click stops the loops of the page, and a second click starts them again', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    const toggle = page.locator('[data-basalt-motion]')
    const loop = page.locator('[data-tile="topics"] li').first()
    await heroHydrated(page)
    await expect(game(page)).toHaveAttribute('data-auto', '')
    await expect(toggle).toHaveAccessibleName('Pause motion')
    await expect(loop).not.toHaveCSS('animation-name', 'none')
    await toggle.click()
    await expect(page.locator('main')).toHaveAttribute('data-motion', 'reduced')
    await expect(toggle).toHaveAccessibleName('Resume motion')
    // basalt's data-motion="reduced" sets every duration to zero: the loops end on their resting frame.
    await expect(loop).toHaveCSS('animation-name', 'none')
    // The demo stops running by itself.
    await expect(game(page)).not.toHaveAttribute('data-auto', '')
    await toggle.click()
    await expect(page.locator('main')).not.toHaveAttribute('data-motion', 'reduced')
    await expect(toggle).toHaveAccessibleName('Pause motion')
    await expect(loop).not.toHaveCSS('animation-name', 'none')
    // The pause handed the demo over, as a reach does: it waits for the visitor's card from now on.
    await expect(game(page)).not.toHaveAttribute('data-auto', '')
    await expect(game(page)).toHaveAttribute('data-step', 'voting')
  })

  test('with reduced motion there is nothing to pause, and no control', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    await page.goto(`${origin}/`)
    await expect(page.locator('[data-basalt-motion]')).toBeHidden()
  })
})

test('every language link of the close is at least 24 px high', async ({ page }) => {
  await serve(page, away)
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto(`${origin}/`)
    const links = page.locator('nav[data-languages] a')
    await links.first().scrollIntoViewIfNeeded()
    const heights = await links.evaluateAll((all) =>
      all.map((link) => link.getBoundingClientRect().height),
    )
    // The fixture build publishes English and German only.
    expect(heights.length).toBeGreaterThan(1)
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(24)
  }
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
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

test.describe('the stage', () => {
  const box = (selector: string, page: Page) =>
    page.locator(selector).evaluateAll((elements) =>
      elements
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map(({ left, right, top, bottom }) => ({ left, right, top, bottom })),
    )

  // Reduced motion stills the drifting cards, and hides a shot's play button, which stands beside the picture.
  const open = async (
    page: Page,
    width: number,
    height: number,
    motion: 'reduce' | 'no-preference' = 'reduce',
  ) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: motion })
    await serve(page, away)
    await page.goto(`${origin}/`)
  }

  test('a picture stays inside its tile', async ({ page }) => {
    await open(page, 390, 844, 'no-preference')
    const tiles = await box('[data-tile]', page)
    for (const tile of tiles) {
      expect(Math.abs(tile.left - tiles[0]!.left)).toBeLessThanOrEqual(1)
      expect(Math.abs(tile.right - tiles[0]!.right)).toBeLessThanOrEqual(1)
    }
    // The design size's box and the zoomed drawing in it: the first can be right while the second hangs out.
    const spills = await page.locator('[data-tile] [data-size]').evaluateAll((sizes) =>
      sizes.flatMap((size) => {
        const tile = size.closest('[data-tile]')!.getBoundingClientRect()
        return [size, size.firstElementChild!]
          .map((element) => element.getBoundingClientRect())
          .filter((rect) => rect.width > 0 && rect.height > 0)
          .filter((rect) => rect.left < tile.left - 1 || rect.right > tile.right + 1)
          .map((rect) => ({ left: rect.left, right: rect.right, tile: [tile.left, tile.right] }))
      }),
    )
    expect(spills).toEqual([])

    await page.setViewportSize({ width: 1440, height: 900 })
    const [result] = await box('[data-tile="result"]', page)
    const [link] = await box('[data-tile="link"]', page)
    expect(Math.abs(result!.top - link!.top)).toBeLessThanOrEqual(1)
  })

  test("the timer's digits clear its ring", async ({ page }) => {
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ] as const) {
      await open(page, width, height)
      // The room between the digits and the ring's inner edge, on the tighter side.
      const room = await page.locator('[data-tile="timer"] [aria-hidden] span').evaluate((dial) => {
        const digits = document.createRange()
        digits.selectNodeContents(dial)
        return (dial.clientWidth - digits.getBoundingClientRect().width) / 2
      })
      expect(room).toBeGreaterThanOrEqual(8)
    }
  })

  test('the demo table has one frame', async ({ page }) => {
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ] as const) {
      await open(page, width, height)
      const frame = await page.locator('[data-hero]').evaluate((element) => {
        const style = getComputedStyle(element)
        return [style.borderTopWidth, style.paddingTop, style.backgroundColor]
      })
      expect(frame).toEqual(['0px', '0px', 'rgba(0, 0, 0, 0)'])
      // The one frame is the game's own.
      await expect(page.locator('[data-hero] [data-game]')).toHaveCSS('border-top-width', '1px')
    }
  })

  test('no card hangs behind the headline, and the phone table is tall', async ({ page }) => {
    for (const [width, height] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ] as const) {
      await open(page, width, height)
      const cards = await box('[data-deck="stage"] li', page)
      expect(cards.length).toBeGreaterThan(0)
      const words = [...(await box('h1', page)), ...(await box('h1 + p', page))]
      expect(words).toHaveLength(2)
      const hits = cards.filter((card) =>
        words.some(
          (word) =>
            card.left < word.right &&
            card.right > word.left &&
            card.top < word.bottom &&
            card.bottom > word.top,
        ),
      )
      expect(hits).toEqual([])
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0)
    }
    await open(page, 390, 844)
    expect(await box('[data-deck="stage"] li', page)).toEqual([])
    const [table] = await box('[data-hero] [data-size="tall"]', page)
    expect((table!.bottom - table!.top) / (table!.right - table!.left)).toBeGreaterThanOrEqual(1.6)
  })
})

test('a browser that blocks site data gets the whole page and logs no error', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, name, {
        get: () => {
          throw new DOMException('The operation is insecure.', 'SecurityError')
        },
      })
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // The test answers /api/stats with a 503, which the browser logs itself.
    if (message.type() === 'error' && !message.text().includes('503')) errors.push(message.text())
  })
  await serve(page, away)
  await page.goto(`${origin}/`)
  await page.waitForLoadState('networkidle')
  await wake(page)
  await heroHydrated(page)
  await joinLink(page).click()
  await expect(page.locator('[data-join] input[name="join"]')).toBeVisible()
  await expect(page.locator('[data-back]')).toBeHidden()
  expect(errors).toEqual([])
})
