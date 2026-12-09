/**
 * The matured room against the owner's targets (docs/v9/evidence/room-maturity.md): a reload flickers no seat's
 * presence, a reconnect moves nothing, and one seat's card shows in both of its pages. In the whole matrix only (the
 * nightly). A red assertion here is a target the room misses: it stays until a row fixes it, never relaxed. Each test
 * prints its number before it asserts, and proves that its recorder sees what it counts.
 */
import type { Page } from '@playwright/test'
import { settle } from '../arena/support.ts'
import { card, expect, ownSeat, test, vote } from '../suite/room.ts'
import { FULL } from './inspect.ts'
import { scenario, stage } from './stage.ts'

test.skip(!FULL, 'the maturity measures run with POLISH=full')

type Shifts = { readonly sum: number; readonly moved: readonly string[] }
type Recorded = Window & { presenceChanges?: string[]; layoutShifts?: () => Shifts }

/**
 * Runs in the page: notes every change of `data-presence` of the seats `selector` finds, by seat index, so a row that is
 * drawn anew with another value counts too.
 */
const recordPresence = (selector: string) => {
  const changes: string[] = []
  const seen = new Map<string, string>()
  const read = () => {
    for (const row of document.querySelectorAll(selector)) {
      const seat = row.getAttribute('data-seat') ?? ''
      const now = row.getAttribute('data-presence') ?? ''
      const before = seen.get(seat)
      if (before !== undefined && before !== now) changes.push(`seat ${seat}: ${before} to ${now}`)
      // A row first drawn as anything but here is a change from what the room showed before the reload.
      if (before === undefined && now !== 'active') changes.push(`seat ${seat}: first ${now}`)
      seen.set(seat, now)
    }
  }
  new MutationObserver(read).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-presence', 'data-self'],
  })
  read()
  ;(window as Recorded).presenceChanges = changes
}

const presenceChanges = (page: Page) =>
  page.evaluate(() => (window as Recorded).presenceChanges ?? ['nothing recorded'])

test('maturity: a reload flickers no presence', async ({ room }) => {
  const { seats } = await room(2)
  const [a, b] = [seats[0]!, seats[1]!]
  await a.page.evaluate(recordPresence, '[data-testid=seat]')
  await b.page.addInitScript(recordPresence, '[data-testid=seat][data-self=true]')

  await b.page.reload()
  await expect(b.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(ownSeat(b.page)).toHaveAttribute('data-presence', 'active')
  // The room's events arrive in order: once A has B's vote, it has whatever the reload published before it.
  await vote(b, '8')
  await expect(a.page.locator('[data-testid=seat][data-state=voted]')).toHaveCount(1)

  const seenByA = await presenceChanges(a.page)
  const seenByB = await presenceChanges(b.page)
  console.log(
    `maturity flicker: ${seenByA.length} changes on A (${seenByA.join('; ')}), ${seenByB.length} on B's own seat (${seenByB.join('; ')})`,
  )
  expect([...seenByA, ...seenByB], 'presence changes from the reload to live again').toEqual([])

  // The recorder sees a change: B leaves, and after the grace A reads it.
  await b.page.close()
  await expect.poll(() => presenceChanges(a.page), { timeout: 15_000 }).not.toEqual([])
})

/** Runs in the page: sums the layout shifts from now on that no input of the person caused, and names what moved. */
const recordShifts = () => {
  type Rect = { x: number; y: number; width: number; height: number }
  type Shift = PerformanceEntry & {
    value: number
    hadRecentInput: boolean
    sources: readonly { node: Node | null; previousRect: Rect; currentRect: Rect }[]
  }
  let sum = 0
  const moved: string[] = []
  const rect = (one: Rect) => `${one.x},${one.y} ${one.width}x${one.height}`
  const add = (entries: PerformanceEntryList) => {
    for (const entry of entries as Shift[]) {
      if (entry.hadRecentInput) continue
      sum += entry.value
      for (const source of entry.sources) {
        const element = source.node instanceof Element ? source.node : source.node?.parentElement
        const id = element?.closest('[data-testid]')?.getAttribute('data-testid')
        moved.push(
          `<${element?.tagName.toLowerCase()}> in ${id}: ${rect(source.previousRect)} to ${rect(source.currentRect)}`,
        )
      }
    }
  }
  const observer = new PerformanceObserver((list) => add(list.getEntries()))
  observer.observe({ type: 'layout-shift' })
  ;(window as Recorded).layoutShifts = () => {
    add(observer.takeRecords())
    return { sum, moved }
  }
}

/** The shifts so far, after two frames: an entry is made when its frame is drawn. */
const shifts = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<Shifts>((done) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => done((window as Recorded).layoutShifts!())),
        ),
      ),
  )

/** The boxes of `table` and `deck`. The deck has none of its own, its cards stand on it: the box around them. */
const boxes = async (page: Page) => {
  const cards = await Promise.all(
    (await page.getByTestId('deck').getByTestId('card').all()).map(
      async (one) => (await one.boundingBox())!,
    ),
  )
  const x = Math.min(...cards.map((one) => one.x))
  const y = Math.min(...cards.map((one) => one.y))
  return {
    table: (await page.getByTestId('table').boundingBox())!,
    deck: {
      x,
      y,
      width: Math.max(...cards.map((one) => one.x + one.width)) - x,
      height: Math.max(...cards.map((one) => one.y + one.height)) - y,
    },
  }
}

/** The largest difference of any edge or size between the two, in px. */
const moved = (before: Awaited<ReturnType<typeof boxes>>, after: typeof before) =>
  Math.max(
    ...(['table', 'deck'] as const).flatMap((id) =>
      (['x', 'y', 'width', 'height'] as const).map((side) =>
        Math.abs(after[id][side] - before[id][side]),
      ),
    ),
  )

test('maturity: a reconnect moves nothing', async ({ room }) => {
  const set = await stage(room, scenario('9-voting'))
  try {
    const { page } = set.viewer
    // The viewer's socket goes through the route from the next load on: closing it there is the network dropping.
    let drop: (() => Promise<void>) | undefined
    let down = false
    await page.routeWebSocket(/\/api\/ws\//, (socket) => {
      if (down) return void socket.close({ code: 1001 })
      const server = socket.connectToServer()
      drop = async () => {
        await server.close()
        await socket.close({ code: 1001 })
      }
    })
    await page.reload()
    const status = page.getByTestId('status')
    await expect(status).toHaveAttribute('data-status', 'live')
    await expect(page.getByTestId('deck').getByTestId('card').first()).toBeVisible()
    await settle(page)
    const before = await boxes(page)
    await page.evaluate(recordShifts)

    // Down until the room says so (3 s), so the notice of a lost connection is drawn and removed as well.
    down = true
    await drop!()
    await expect(status).toHaveAttribute('data-status', 'reconnecting', { timeout: 15_000 })
    await expect(page.getByTestId('connection-slot')).toBeVisible()
    const during = moved(before, await boxes(page))
    down = false
    await expect(status).toHaveAttribute('data-status', 'live', { timeout: 30_000 })
    await expect(page.getByTestId('connection-slot')).toHaveCount(0)
    await settle(page)

    const { sum, moved: shifted } = await shifts(page)
    const px = moved(before, await boxes(page))
    console.log(
      `maturity reconnect: layout shift ${sum}, table and deck moved ${px} px after it, ${during} px while down; shifted: ${shifted.join('; ') || 'nothing'}`,
    )
    expect({ layoutShift: sum, movedPx: px }).toEqual({ layoutShift: 0, movedPx: 0 })

    // The recorder sees a shift: a block put above the page pushes it down.
    await page.evaluate(() => {
      const block = document.createElement('div')
      block.style.height = '100px'
      block.style.flex = 'none'
      document.querySelector('[data-testid=room]')!.prepend(block)
    })
    expect((await shifts(page)).sum).toBeGreaterThan(sum)
  } finally {
    set.close()
  }
})

/** The two rooms the owner sees it in: a laptop with the rail, and a phone upright. */
const SIZES = [
  { width: 1280, height: 720 },
  { width: 360, height: 640 },
] as const

/** A poke reaches only a seat that has not voted: takes the own card back. */
const takeCardBack = async (page: Page) => {
  const mine = page.locator('[data-testid=card][aria-pressed=true]')
  if ((await mine.count()) > 0) await mine.click()
  await expect(mine).toHaveCount(0)
}

test('maturity: a poke received moves nothing', async ({ room }) => {
  const set = await stage(room, scenario('9-voting'))
  try {
    const { page } = set.viewer
    await takeCardBack(page)
    for (const size of SIZES) {
      await page.setViewportSize(size)
      // From the top: a page scrolled down keeps what is on screen where it is when a block comes in above it.
      await page.evaluate(() => scrollTo(0, 0))
      await settle(page)
      const before = await boxes(page)
      await page.evaluate(recordShifts)

      // The line is drawn, stays its 6 s and is removed: both moves are counted.
      set.operator.poke(0)
      const notice = page.getByTestId('room-notice')
      await expect(notice).toBeVisible()
      const during = moved(before, await boxes(page))
      await expect(notice).toHaveCount(0, { timeout: 15_000 })
      await settle(page)

      const { sum, moved: shifted } = await shifts(page)
      const px = moved(before, await boxes(page))
      console.log(
        `maturity poke received at ${size.width}: layout shift ${sum}, table and deck moved ${px} px after it, ${during} px while shown; shifted: ${shifted.join('; ') || 'nothing'}`,
      )
      expect({ size: size.width, layoutShift: sum, movedPx: px, shownPx: during }).toEqual({
        size: size.width,
        layoutShift: 0,
        movedPx: 0,
        shownPx: 0,
      })
    }
  } finally {
    set.close()
  }
})

test('maturity: a poke sent moves nothing', async ({ room }) => {
  const set = await stage(room, scenario('9-voting'))
  try {
    const { page } = set.viewer
    await takeCardBack(page)
    for (const size of SIZES) {
      await page.setViewportSize(size)
      // Below 700 px the list stands above the people, in their sheet.
      if (size.width < 700) await page.getByTestId('phone-people').click()
      const pokes = page.getByTestId('poke')
      // The list of who is still thinking stands from 20 s into the round: the room's clock is the server's, so wait for it.
      await expect(pokes.first()).toBeVisible({ timeout: 30_000 })
      await expect(pokes.first()).not.toHaveAttribute('aria-disabled', 'true')
      // Scrolled to the button first: the click would scroll the page, and the table's box in the window with it.
      await pokes.first().scrollIntoViewIfNeeded()
      await settle(page)
      // The pointer and the focus rest on the button, as they will when it clicks: a card under either would rise.
      await pokes.first().focus()
      await pokes.first().hover()
      await settle(page)
      const before = await boxes(page)
      const target = (await pokes.first().locator('xpath=ancestor::li').getAttribute('data-seat'))!
      await page.evaluate(recordShifts)

      await pokes.first().click()
      // Every button rests 2 s, and then the list is as it was.
      await expect(pokes.first()).toHaveAttribute('aria-disabled', 'true')
      const during = moved(before, await boxes(page))
      await expect(pokes.first()).not.toHaveAttribute('aria-disabled', 'true')
      await settle(page)

      const { sum, moved: shifted } = await shifts(page)
      const px = moved(before, await boxes(page))
      console.log(
        `maturity poke sent at ${size.width}: layout shift ${sum}, table and deck moved ${px} px after it, ${during} px while it rests; shifted: ${shifted.join('; ') || 'nothing'}`,
      )
      expect({
        size: size.width,
        layoutShift: sum,
        movedPx: px,
        restingPx: during,
      }).toEqual({ size: size.width, layoutShift: 0, movedPx: 0, restingPx: 0 })

      // The poked seat votes, as a poke asks: no entry of the list and not the list itself moves or changes its size.
      const entries = () =>
        page.locator('[data-testid=missing-seat]').evaluateAll((items) =>
          items.map((item) => {
            const { x, y, width, height } = item.getBoundingClientRect()
            return `${item.getAttribute('data-seat')}: ${x},${y} ${width}x${height}`
          }),
        )
      const standing = await entries()
      const listed = await page.getByTestId('missing').boundingBox()
      await set.seat(Number(target)).vote('5')
      await expect(page.locator(`[data-testid=missing-seat][data-seat="${target}"]`)).toBeHidden()
      await settle(page)
      expect(await entries(), 'the entries of the list after the poked seat voted').toEqual(
        standing,
      )
      expect(await page.getByTestId('missing').boundingBox(), 'the list').toEqual(listed)
      if (size.width < 700) await page.keyboard.press('Escape')
    }
  } finally {
    set.close()
  }
})

test('maturity: the own card shows in both pages of one seat', async ({ room }) => {
  const { seats, slug } = await room(1)
  const first = seats[0]!
  const second = { ...first, page: await first.context.newPage() }
  await second.page.goto(`/room/${slug}`)
  await expect(second.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(ownSeat(second.page)).toHaveAttribute(
    'data-seat',
    (await ownSeat(first.page).getAttribute('data-seat'))!,
  )

  const pressed = (page: Page) =>
    page
      .locator('[data-testid=card][aria-pressed=true]')
      .evaluateAll((cards) => cards.map((one) => one.getAttribute('data-card')))
  for (const [from, to, label] of [
    [first, second, '8'],
    [second, first, '13'],
  ] as const) {
    await vote(from, label)
    const shown = await expect(card(to.page, label))
      .toHaveAttribute('aria-pressed', 'true')
      .then(
        () => true,
        () => false,
      )
    const theirs = await pressed(to.page)
    console.log(
      `maturity two pages: voted ${label}, the other page shows ${JSON.stringify(theirs)}${shown ? '' : ' (waited in vain)'}`,
    )
    expect(theirs, 'the pressed card of the other page').toEqual([label])
  }
})
