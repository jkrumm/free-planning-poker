/**
 * One thumb on a phone (docs/v9/evidence/room-polish.md, The rule of one thumb), at 360 by 640 and 430 by 932: a pinned
 * bar and strip, the table in a box of its own and a dock under the thumb. It holds that
 * - every target's tap area is at least 44 by 44 CSS px, found by hit testing, so an invisible hit area counts and a
 *   neighbour that covers it does not;
 * - the page never scrolls: the bar, the strip, the whole hand and the next step are on the first screen, and every
 *   feature is at most two taps away;
 * - the dock, the table's box and every plate keep their place between voting and the reveal, and a notice moves none;
 * - the next step stands in the lower third, 16 px clear of the edge, and a long room name moves nothing;
 * - no text is cut and nothing scrolls sideways, upright or on its side;
 * - a seat survives the browser in the background.
 */
import type { Locator, Page } from '@playwright/test'
import { overflowFindings } from '@fpp/test-kit/overflow'
import { settle } from '../arena/support.ts'
import { expect, expectRevealed, expectVoting, test } from '../suite/room.ts'
import { FULL, LANGUAGES, speak } from './inspect.ts'
import { joinBySocket } from '../suite/socket.ts'
import { scenario, stage } from './stage.ts'

const PORTRAIT = [
  { width: 360, height: 640 },
  { width: 430, height: 932 },
] as const
const LANDSCAPE = [
  { width: 844, height: 390 },
  { width: 932, height: 430 },
] as const
const TOUCH = { viewport: PORTRAIT[0], isMobile: true, hasTouch: true }
const TARGET = 44
/** The next step stands this far above the screen's edge, at least. */
const CLEAR = 16
const LONG_NAME = 'Platform and infrastructure planning for the autumn releases'

/** The sides of a 44 px square about the element's centre that a tap would not give to the element. */
const missedSides = async (target: Locator) => {
  // A dialog that is still growing in is smaller than it will be.
  await settle(target.page())
  return target.evaluate((element, size) => {
    const box = element.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    // One pixel inside the square: Chrome rounds a point that lies on the edge of two hit areas to either.
    const reach = size / 2 - 1
    const probes = {
      top: [x, y - reach],
      bottom: [x, y + reach],
      start: [x - reach, y],
      end: [x + reach, y],
    } as const
    return Object.entries(probes).flatMap(([side, [px, py]]) => {
      const hit = document.elementFromPoint(px, py)
      if (element.contains(hit)) return []
      const other = hit?.closest('[data-testid]')?.getAttribute('data-testid') ?? hit?.tagName
      return [
        `${side}: ${other ?? 'off the screen'} (button ${Math.round(box.width)}x${Math.round(box.height)} at y ${Math.round(box.top)})`,
      ]
    })
  }, TARGET)
}

/**
 * Every side of the target takes a tap, once what holds it is at rest. A menu or a sheet can be visible before it takes
 * one (WebKit, nightly), and `bring` is repeated because a sheet that still moves takes the target along.
 */
const tappable = (target: Locator, name: string, bring?: () => Promise<unknown>) =>
  expect
    .configure({ soft: true })
    .poll(
      async () => {
        await bring?.()
        return missedSides(target)
      },
      { message: `${name}: a 44 px tap misses` },
    )
    .toEqual([])

const boxOf = async (target: Locator, name: string) => {
  const box = await target.boundingBox()
  if (box === null) throw new Error(`${name} is not on the page`)
  return box
}

/** The element is wholly on the screen, with the page where it opened: nothing is a scroll away. */
async function onScreen(page: Page, target: Locator, name: string) {
  const box = await boxOf(target, name)
  const view = page.viewportSize()!
  expect.soft(box.y, `${name}: its head, px`).toBeGreaterThanOrEqual(0)
  expect.soft(box.y + box.height, `${name}: its foot, px`).toBeLessThanOrEqual(view.height)
  expect.soft(box.x, `${name}: its start, px`).toBeGreaterThanOrEqual(0)
  expect.soft(box.x + box.width, `${name}: its end, px`).toBeLessThanOrEqual(view.width)
}

/**
 * Scrolls the element into view as a finger can: only the nearest box that scrolls moves. `scrollIntoView` also moves a
 * box that merely hides what does not fit, which no person can: in WebKit it lifted the whole sheet and left a final
 * value under its footer. `middle` brings it clear of the box's edges, where its tap area would be cut.
 */
const scrollToByHand = (target: Locator, to: 'edge' | 'middle' = 'edge') =>
  target.evaluate((element, to) => {
    let box = element.parentElement
    while (box !== null && !['auto', 'scroll'].includes(getComputedStyle(box).overflowY))
      box = box.parentElement
    if (box === null) return
    const own = element.getBoundingClientRect()
    const frame = box.getBoundingClientRect()
    box.scrollTop +=
      to === 'middle'
        ? own.top + own.height / 2 - (frame.top + frame.height / 2)
        : own.top < frame.top
          ? own.top - frame.top
          : Math.max(0, own.bottom - frame.bottom)
  }, to)

/** The next step: in the lower third of the screen, clear of its edge (a headless browser has no safe-area inset). */
async function underThumb(page: Page, target: Locator, name: string) {
  const box = await boxOf(target, name)
  const { height } = page.viewportSize()!
  const centre = box.y + box.height / 2
  expect.soft(centre, `${name}: its centre, px`).toBeGreaterThanOrEqual((height * 2) / 3)
  expect.soft(height - centre, `${name}: from the edge, px`).toBeGreaterThanOrEqual(CLEAR)
}

/** Nothing scrolls the page, and no text is cut or leaves its box. */
async function whole(page: Page, name: string) {
  await settle(page)
  const scroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  expect.soft(scroll, `${name}: the page scrolls, px`).toBeLessThanOrEqual(0)
  expect.soft(await overflowFindings(page), `${name}: clipped or sideways`).toEqual([])
}

/** Every button of the dock, the cards, reactions and the values to decide on among them, the bar's and the strip's. */
async function targets(page: Page, name: string) {
  const dock = await page.getByTestId('phone-dock').locator('button').all()
  expect(dock.length, `${name}: buttons in the dock`).toBeGreaterThan(2)
  for (const button of dock)
    await tappable(
      button,
      `${name} ${(await button.getAttribute('aria-label')) ?? (await button.textContent())}`,
    )
  // The strip's two ways in: the topic, and after the reveal the outcome, which leads to the votes.
  const strip = (await page.getByTestId('phone-outcome').isVisible())
    ? ['round-topic', 'phone-outcome']
    : ['round-topic']
  for (const id of ['home', 'invite', 'help', ...strip])
    await tappable(page.getByTestId(id), `${name} ${id}`)
}

/** Where the dock, the table's box and every plate stand. */
const places = async (page: Page) => {
  await settle(page)
  return page.evaluate(() => {
    const box = (element: Element) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return [x, y, width, height].map(Math.round).join(' ')
    }
    return {
      dock: box(document.querySelector('[data-testid=phone-dock]')!),
      felt: box(document.querySelector('[data-testid=phone-felt]')!),
      plates: [
        ...document.querySelectorAll('[data-testid=phone-felt] li[data-seat] > span:first-child'),
      ].map(box),
    }
  })
}

/** Closes whatever lies over the room. */
const dismiss = async (page: Page) => {
  await page.keyboard.press('Escape')
  await expect(page.locator('[role=dialog], [role=menu]')).toHaveCount(0)
}

const spoken = FULL ? LANGUAGES : (['en', 'de', 'fr'] as const)

// The nightly (POLISH=full) runs every size; a pull request runs the two ends of the range.
const SEAT_COUNTS = FULL ? [5, 9, 30] : [5, 30]

for (const seats of SEAT_COUNTS) {
  test(`thumb: voting at ${seats} seats`, async ({ room }) => {
    const set = await stage(room, scenario(`${seats}-voting`), { contextOptions: TOUCH })
    try {
      const { page } = set.viewer
      const reveal = page.getByTestId('reveal')
      for (const size of PORTRAIT) {
        await page.setViewportSize(size)
        for (const language of spoken) {
          await speak(page, language)
          const name = `${size.width} ${language}`
          await whole(page, name)
          for (const id of ['phone-bar', 'round', 'deck', 'reveal'])
            await onScreen(page, page.getByTestId(id), `${name} ${id}`)
          await targets(page, name)
          await underThumb(page, reveal, `${name} reveal`)

          await page.getByTestId('phone-people').tap()
          const kicks = page.getByTestId('panel-sheet').getByTestId('kick')
          await expect(kicks.first()).toBeVisible()
          for (const kick of (await kicks.all()).slice(0, 4)) {
            await tappable(kick, `${name} kick`, () => scrollToByHand(kick, 'middle'))
          }
          await dismiss(page)

          // Players are still thinking, so the reveal asks first.
          await reveal.tap()
          for (const answer of ['reveal-confirm', 'reveal-cancel']) {
            const button = page.getByTestId(answer)
            await expect(button).toBeVisible()
            await tappable(button, `${name} ${answer}`)
            const box = await boxOf(button, answer)
            expect.soft(box.y, `${name} ${answer}`).toBeGreaterThanOrEqual(size.height / 3)
          }
          await page.getByTestId('reveal-cancel').tap()
          await expect(page.getByTestId('confirm-reveal')).toHaveCount(0)
        }
      }

      // Two taps reach everything: the dock's menu, the bar's help, the people with the Room sheet's segments.
      await page.getByTestId('phone-more').tap()
      for (const item of ['[data-testid=phone-reset]', '[data-testid=open-settings]'])
        await expect(page.locator(item), item).toBeVisible()
      // The Room sheet's four segments are in the menu as well, so none is hidden behind the People button.
      await expect(page.locator('[data-testid=phone-segment]')).toHaveCount(4)
      await dismiss(page)
      await page.getByTestId('phone-people').tap()
      for (const item of [
        '[data-testid=sheet-segment][data-segment=topics]',
        '[data-testid=sheet-segment][data-segment=insights]',
        '[data-testid=panel-sheet] [data-testid=open-settings]',
      ])
        await expect(page.locator(item), item).toBeVisible()
      await dismiss(page)
      await page.getByTestId('help').tap()
      for (const id of ['help-shortcuts', 'help-feedback'])
        await expect(page.getByTestId(id)).toBeVisible()
      await dismiss(page)

      // A long name stays on one line: the hand does not move, and the name stands whole over the people.
      const card = page.getByTestId('card').first()
      const before = await boxOf(card, 'the first card')
      await set.operator.send('room.setTitle', { name: LONG_NAME })
      await expect(page.getByTestId('phone-bar')).toContainText(LONG_NAME)
      await whole(page, 'a long name')
      expect((await boxOf(card, 'the first card')).y, 'the hand, px').toBe(before.y)
      await page.getByTestId('phone-people').tap()
      await expect(page.getByTestId('panel-sheet').getByText(LONG_NAME)).toBeVisible()
      await whole(page, 'the people under a long name')
      await dismiss(page)

      // A phone on its side: the dock is a column at the right.
      for (const size of LANDSCAPE) {
        await page.setViewportSize(size)
        const name = `${size.width} by ${size.height}`
        await expect(page.getByTestId('phone-bar')).toBeVisible()
        await whole(page, name)
        for (const id of ['phone-bar', 'round', 'deck', 'reveal'])
          await onScreen(page, page.getByTestId(id), `${name} ${id}`)
        await targets(page, name)
        await underThumb(page, reveal, `${name} reveal`)
        expect((await boxOf(page.getByTestId('phone-dock'), 'dock')).width).toBe(288)
      }
    } finally {
      set.close()
    }
  })

  test(`thumb: after the reveal at ${seats} seats`, async ({ room, browserName }) => {
    const set = await stage(room, scenario(`${seats}-voting`), { contextOptions: TOUCH })
    try {
      const { page } = set.viewer
      for (const size of PORTRAIT) {
        await page.setViewportSize(size)
        for (const language of spoken) {
          await speak(page, language)
          const name = `${size.width} ${language}`
          await expectVoting(page)
          const voting = await places(page)
          // The thirty of the largest scenario hold spectators, who have no plate.
          expect(voting.plates.length, `${name}: plates`).toBeGreaterThan(seats * 0.8)
          // The layout shift of the reveal itself: it arrives from the server, with nobody's tap to excuse a jump.
          await page.evaluate(() => {
            const shifts: number[] = []
            Object.assign(window, { shifts })
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries())
                shifts.push((entry as unknown as { value: number }).value)
            }).observe({ type: 'layout-shift' })
          })
          await set.operator.send('poker.reveal', { round: set.operator.round() })
          await expectRevealed(page)
          expect.soft(await places(page), `${name}: places after the reveal`).toEqual(voting)
          const shift = await page.evaluate(() =>
            (window as unknown as { shifts: number[] }).shifts.reduce(
              (sum, value) => sum + value,
              0,
            ),
          )
          // WebKit records no `layout-shift` entries: there the places above alone hold the reveal still.
          if (browserName === 'chromium')
            expect.soft(shift, `${name}: layout shift of the reveal`).toBe(0)

          await whole(page, name)
          // The votes are apart, so the values to decide on stand in the dock, each a tap target like the rest.
          await expect(page.getByTestId('decide')).toBeVisible()
          await targets(page, name)
          const next = page.getByTestId('next-topic')
          await underThumb(page, next, `${name} next-topic`)
          await page.getByTestId('phone-more').tap()
          await expect(page.getByTestId('revote')).toBeVisible()
          await tappable(page.getByTestId('revote'), `${name} revote`)
          await dismiss(page)
          await page.getByTestId('phone-outcome').tap()
          await expect(page.getByTestId('result')).toBeVisible()
          await whole(page, `${name}: the result`)
          // Under the result card, so the sheet at its lowest rest scrolls to them.
          for (const value of (await page.getByTestId('final-value').all()).slice(0, 3)) {
            await tappable(value, `${name} final value`, () => scrollToByHand(value, 'middle'))
          }
          await dismiss(page)
          await next.tap()
          await expectVoting(page)
          // Cards apart, so the round is not decided at once and can be voted again.
          await set.seat(1).vote('5')
          await set.seat(2).vote('13')
        }
      }
      for (const size of LANDSCAPE) {
        await page.setViewportSize(size)
        const voting = await places(page)
        await set.operator.send('poker.reveal', { round: set.operator.round() })
        await expectRevealed(page)
        const name = `${size.width} by ${size.height}`
        expect.soft(await places(page), `${name}: places after the reveal`).toEqual(voting)
        await whole(page, name)
        await underThumb(page, page.getByTestId('next-topic'), `${name} next-topic`)
        await page.getByTestId('next-topic').tap()
        await expectVoting(page)
        await set.seat(1).vote('5')
      }
    } finally {
      set.close()
    }
  })
}

/** The contrast of two colours as the browser paints them, whatever notation they are written in. Runs in the page. */
const CONTRAST = `(front, back) => {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
  const light = (colour) => {
    pen.fillStyle = colour
    pen.fillRect(0, 0, 1, 1)
    const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((part) => {
      const share = part / 255
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [low, high] = [light(front), light(back)].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}`

test('thumb: at 390 px the next step reads from its first frame, after the reveal and after the decision', async ({
  room,
}) => {
  const { seats, slug } = await room(1, {
    contextOptions: { ...TOUCH, viewport: { width: 390, height: 844 } },
  })
  const { page } = seats[0]!
  const operator = await joinBySocket({
    baseURL: process.env['E2E_BASE_URL'] ?? '',
    slug,
    name: 'Operator',
  })
  try {
    await expect(page.getByTestId('phone-people')).toHaveAttribute('data-seated', '2')
    await operator.vote('5')
    // Every frame that shows the button, from the first: its words against its face.
    await page.evaluate(`(() => {
      const contrast = ${CONTRAST}
      window.frames390 = []
      const look = () => {
        const button = document.querySelector('[data-testid=phone-dock] [data-testid=next-topic]')
        if (button !== null) {
          const { color, backgroundColor } = getComputedStyle(button)
          window.frames390.push(contrast(color, backgroundColor))
        }
        requestAnimationFrame(look)
      }
      look()
    })()`)
    // The last vote and the reveal in one breath, as two people do it: the step's emphasis comes while its words change.
    // From inside the page, because a tap from outside takes longer than the change.
    await page.evaluate(async () => {
      const press = (selector: string) => document.querySelector<HTMLElement>(selector)!.click()
      const frame = () => new Promise((done) => requestAnimationFrame(done))
      press('[data-testid=card][data-card="8"]')
      await frame()
      await frame()
      press('[data-testid=phone-dock] [data-testid=reveal]')
    })
    await expectRevealed(page)
    await page.getByTestId('decide-card').first().tap()
    // What is painted, not only what is computed: the words' lightest pixel against the face's darkest.
    const png = (await page.getByTestId('next-topic').screenshot()).toString('base64')
    const painted = await page.evaluate(async (data) => {
      // Decoded here: the room's content policy refuses a fetch, of a data URL too.
      const bytes = Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0))
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const canvas = Object.assign(document.createElement('canvas'), {
        width: image.width,
        height: image.height,
      })
      const pen = canvas.getContext('2d')!
      pen.drawImage(image, 0, 0)
      // Inside its rounded corners, where the page behind it would count as a word.
      const inset = 10
      const { data: parts } = pen.getImageData(
        inset,
        inset,
        image.width - 2 * inset,
        image.height - 2 * inset,
      )
      let [low, high] = [255, 0]
      for (let at = 0; at < parts.length; at += 4) {
        low = Math.min(low, parts[at]!)
        high = Math.max(high, parts[at]!)
      }
      return high - low
    }, png)
    expect(painted, 'the painted words against their face, of 255').toBeGreaterThan(150)
    await settle(page)
    const frames = await page.evaluate(
      () => (window as unknown as { frames390: number[] }).frames390,
    )
    expect(frames.length).toBeGreaterThan(2)
    expect(Math.min(...frames), 'the weakest frame').toBeGreaterThanOrEqual(4.5)
  } finally {
    operator.close()
  }
})

// A phone on its side with its notch and home indicator, which a headless browser only has when told.
const INSETS = { left: 59, right: 59, bottom: 21 }
const LONGEST_DECK = Array.from({ length: 20 }, (_, nth) => ({
  label: `${nth + 1}`,
  value: nth + 1,
}))

test('thumb: a 20-card deck on its side, every card a tap away', async ({ room, browserName }) => {
  // Safe-area insets are set over CDP, which only Chromium has: WebKit holds the flat screen alone.
  const cdpInsets = browserName === 'chromium'
  const { seats, slug } = await room(1, { contextOptions: TOUCH })
  const { page } = seats[0]!
  await page.setViewportSize(LANDSCAPE[0])
  const operator = await joinBySocket({
    baseURL: process.env['E2E_BASE_URL'] ?? '',
    slug,
    name: 'Operator',
  })
  try {
    await operator.send('room.setSettings', { deck: { id: 'custom', cards: LONGEST_DECK } })
    const cards = page.getByTestId('card')
    // Twenty and the two special cards.
    await expect(cards).toHaveCount(22)
    // The next step takes a tap only once somebody voted.
    await operator.vote('5')
    const cdp = cdpInsets ? await page.context().newCDPSession(page) : undefined
    // The whole height of the screen, and what a browser's own bar leaves of it.
    for (const [height, insets] of [
      [390, {}],
      ...(cdpInsets
        ? ([
            [390, INSETS],
            [340, INSETS],
          ] as const)
        : ([[340, {}]] as const)),
    ] as const) {
      await page.setViewportSize({ width: LANDSCAPE[0].width, height })
      await cdp?.send('Emulation.setSafeAreaInsetsOverride', { insets })
      await settle(page)
      const name = `${height} ${'left' in insets ? 'with insets' : 'flat'}`
      // The hand may scroll in its box; the next step under it stays where it is.
      const buttons = await page.getByTestId('phone-dock').locator('button').all()
      for (const button of buttons) {
        await scrollToByHand(button)
        await tappable(
          button,
          `${name} ${(await button.getAttribute('data-card')) ?? (await button.getAttribute('aria-label'))}`,
        )
      }
      await whole(page, `${name}: the longest deck`)
      await onScreen(page, page.getByTestId('reveal'), `${name} reveal after the scroll`)
    }
  } finally {
    operator.close()
  }
})

test('thumb: on its side, the notch at the left clears the bar, the strip and every plate', async ({
  room,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'safe-area insets are set over CDP, which only Chromium has',
  )
  const set = await stage(room, scenario('9-voting'), { contextOptions: TOUCH })
  try {
    const { page } = set.viewer
    await page.setViewportSize(LANDSCAPE[0])
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: INSETS })
    await settle(page)
    for (const id of ['home', 'round-topic'])
      expect
        .soft((await boxOf(page.getByTestId(id), id)).x, `${id}, px`)
        .toBeGreaterThanOrEqual(INSETS.left)
    const plates = await page.evaluate(() =>
      [
        ...document.querySelectorAll('[data-testid=phone-felt] li[data-seat] > span:first-child'),
      ].map((plate) => plate.getBoundingClientRect().left),
    )
    expect(plates.length, 'plates').toBeGreaterThan(0)
    for (const x of plates) expect.soft(x, 'a plate, px').toBeGreaterThanOrEqual(INSETS.left)
    // A notice lies over the felt and is padded by the same inset: it must not start under the notch.
    // A poke reaches only a seat that has not voted: take the own card back first.
    const mine = page.locator('[data-testid=card][aria-pressed=true]')
    if ((await mine.count()) > 0) await mine.tap()
    await expect(mine).toHaveCount(0)
    set.operator.poke(0)
    const notice = page.getByTestId('room-notice')
    await expect(notice).toBeVisible()
    expect
      .soft((await boxOf(notice, 'the notice')).x, 'the notice, px')
      .toBeGreaterThanOrEqual(INSETS.left)
    await whole(page, 'on its side with the left inset')
  } finally {
    set.close()
  }
})

test('thumb: a notice lies over the room, and a seat survives the background', async ({ room }) => {
  const set = await stage(room, scenario('9-voting'), { contextOptions: TOUCH })
  try {
    const { page } = set.viewer
    const before = await places(page)
    // A poke reaches only a seat that has not voted.
    const mine = page.locator('[data-testid=card][aria-pressed=true]')
    if ((await mine.count()) > 0) await mine.tap()
    await expect(mine).toHaveCount(0)
    set.operator.poke(0)
    await expect(page.getByTestId('room-notice')).toBeVisible()
    expect(await places(page), 'places under a notice').toEqual(before)
    // A join's toast rises over the dock: the next step and the hand stay a tap away under it. The room tells nothing
    // for a few seconds after the page's own welcome, so a join is repeated until one is told.
    const late: Awaited<ReturnType<typeof joinBySocket>>[] = []
    try {
      await expect(async () => {
        late.push(
          await joinBySocket({
            baseURL: process.env['E2E_BASE_URL'] ?? '',
            slug: set.slug,
            name: `Late ${late.length + 1}`,
          }),
        )
        await expect(page.locator('[data-slot=toast]').first()).toBeVisible({ timeout: 2_000 })
      }).toPass()
      await settle(page)
      await tappable(page.getByTestId('phone-people'), 'people under a toast')
      await tappable(page.getByTestId('card').first(), 'a card under a toast')
    } finally {
      for (const joined of late) joined.close()
    }

    await page.locator('[data-testid=card][data-card="5"]').tap()
    // Thirty seconds hidden, with the page's clock moved on: its keepalive runs as a phone's does on return.
    await page.clock.install()
    const hide = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, 'visibilityState', {
          configurable: true,
          get: () => (value ? 'hidden' : 'visible'),
        })
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
        document.dispatchEvent(new Event('visibilitychange'))
      }, hidden)
    // What another seat of the room is told about this one.
    const told = () =>
      set.operator.presences.filter(({ seat }) => seat === 0).map(({ presence }) => presence)
    await hide(true)
    await page.clock.fastForward(30_000)
    await expect.poll(told, { message: 'the hidden tab went away' }).toEqual(['away'])
    await hide(false)
    await page.clock.resume()
    await expect.poll(told, { message: 'and came back' }).toEqual(['away', 'active'])
    await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
    await expect(page.locator('[data-testid=card][data-card="5"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    for (const prompt of ['name-input', 'rejoin', 'status-screen'])
      await expect(page.getByTestId(prompt)).toHaveCount(0)
  } finally {
    set.close()
  }
})
