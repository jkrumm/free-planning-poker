/**
 * What every test of the suite shares: a fixture `room` that opens one browser context per seat, helpers that read a
 * seat's page by the ids of e2e/TESTIDS.md, and the capture of every WebSocket frame a seat received. A test makes its
 * own room, and every context is closed when the test ends (rules/browser.md: a context left open keeps its pages).
 */
import {
  expect,
  test as base,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Locator,
  type Page,
  type TestInfo,
} from '@playwright/test'

export { expect }

export type Seat = {
  readonly name: string
  readonly context: BrowserContext
  readonly page: Page
  /** Every frame this page received on any WebSocket, in order, as text. */
  readonly frames: string[]
  /** What the content policy refused on this page. */
  readonly violations: readonly string[]
  /** What went over this page's sockets, both ways, with the time of each: attached to a failed test. */
  readonly wire: string[]
}

export type RoomOptions = {
  /** The stack the seats open; the suite's own by default. */
  readonly baseURL?: string
  readonly contextOptions?: BrowserContextOptions
  /** Seat names; the default is "Seat 1", "Seat 2", ... */
  readonly names?: readonly string[]
}

export type Room = {
  readonly slug: string
  readonly seats: readonly Seat[]
  /** One more seat on this room: a new context, a name, a seat. `url` is the address it opens (an invite link). */
  join(
    name: string,
    options?: {
      readonly url?: string
      readonly contextOptions?: BrowserContextOptions
      /** A browser that blocks site data: reading either store throws. */
      readonly blockedStorage?: boolean
    },
  ): Promise<Seat>
}

export type Fixtures = {
  room: (count: number, options?: RoomOptions) => Promise<Room>
}

const BASE = process.env['E2E_BASE_URL'] ?? ''

/** What a browser with site data blocked does: the read of `window.localStorage` itself throws. */
const blockStorage = () => {
  for (const name of ['localStorage', 'sessionStorage'])
    Object.defineProperty(window, name, {
      get: () => {
        throw new DOMException('The operation is insecure.', 'SecurityError')
      },
    })
}

async function newSeat(
  browser: Browser,
  opened: BrowserContext[],
  name: string,
  baseURL: string,
  contextOptions: BrowserContextOptions | undefined,
): Promise<Seat> {
  const context = await browser.newContext({ baseURL, ...contextOptions })
  opened.push(context)
  // What the page's content policy refuses; no test may cause any.
  const violations: string[] = []
  await context.exposeBinding('fppPolicyViolation', (_source, violation: string) => {
    violations.push(violation)
  })
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const report = window as unknown as { fppPolicyViolation: (violation: string) => void }
      report.fppPolicyViolation(`${event.violatedDirective} ${event.blockedURI}`)
    })
  })
  const page = await context.newPage()
  const frames: string[] = []
  const wire: string[] = []
  const note = (line: string) => wire.push(`${new Date().toISOString()} ${line}`)
  const asText = (payload: string | Buffer) =>
    typeof payload === 'string' ? payload : payload.toString('utf8')
  let sockets = 0
  page.on('websocket', (socket) => {
    const id = ++sockets
    note(`socket ${id} opened`)
    socket.on('framesent', ({ payload }) => note(`socket ${id} > ${asText(payload).slice(0, 300)}`))
    socket.on('framereceived', ({ payload }) => {
      frames.push(asText(payload))
      note(`socket ${id} < ${asText(payload).slice(0, 300)}`)
    })
    socket.on('socketerror', (error) => note(`socket ${id} error: ${error}`))
    socket.on('close', () => note(`socket ${id} closed`))
  })
  page.on('console', (message) => note(`console ${message.type()}: ${message.text()}`))
  return { name, context, page, frames, wire, violations }
}

/** What a failed test's page said: the connection, the round and any notice or question, then what went over the wire. */
const reportOf = async (seat: Seat): Promise<string> => {
  const shown = await seat.page
    .evaluate(() => {
      const of = (id: string) =>
        Array.from(document.querySelectorAll(`[data-testid=${id}]`), (element) => ({
          id,
          status: element.getAttribute('data-status'),
          state: element.getAttribute('data-state'),
          text: element.textContent?.slice(0, 200),
        }))
      return ['status', 'round', 'vote-meter', 'notice', 'room-notice', 'confirm-reveal'].flatMap(
        of,
      )
    })
    .catch((error: unknown) => String(error))
  return [JSON.stringify(shown, null, 2), ...seat.wire].join('\n')
}

const reported = new WeakSet<Seat>()

/** Attaches each seat's report once. A test with a stack of its own calls it before that stack goes. */
export const attachReports = async (testInfo: TestInfo, seats: readonly Seat[]) => {
  for (const seat of seats) {
    // By the seat and not its name: a test with two rooms names two seats "Seat 1".
    if (reported.has(seat)) continue
    reported.add(seat)
    await testInfo.attach(`wire ${seat.name}`, { body: await reportOf(seat) })
  }
}

/** The seat's secret, which a page keeps under its room's address (the Authorization header is how it is shown). */
export const secretOf = (seat: Seat, slug: string) =>
  seat.page.evaluate(
    (key) =>
      (JSON.parse(localStorage.getItem(key) ?? 'null') as { token?: string } | null)?.token ?? '',
    `fpp:v9:seat:${slug}`,
  )

const take = async (seat: Seat) => {
  await seat.page.getByTestId('name-input').fill(seat.name)
  await seat.page.getByTestId('join-room').click()
  await expect(seat.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  // The people list is the rail's People panel from 700 px: every seat opens it, and the device remembers it. Below
  // that it stands in the page.
  if ((seat.page.viewportSize()?.width ?? RAIL_PX) >= RAIL_PX) await openPanel(seat.page, 'people')
}

/** The room width from which the rail stands (apps/room/src/shell/layout.ts). */
const RAIL_PX = 700

/** The icons of the rail, basalt-ui's PanelRail (TESTIDS.md, The panel rail). */
export const RAIL = '[data-slot=panel-rail-strip]'

/** Opens a panel with its rail icon (from 700 px of room width), unless it is open already. */
export const openPanel = async (page: Page, panel: string) => {
  const icon = page.locator(`${RAIL} [data-panel=${panel}]`)
  if ((await icon.getAttribute('aria-pressed')) !== 'true') await icon.click()
  await expect(page.locator(`[data-slot=panel-rail-panel][data-panel=${panel}]`)).toBeVisible()
}

export const test = base.extend<Fixtures>({
  room: async ({ browser }, provide, testInfo) => {
    const opened: BrowserContext[] = []
    const taken: Seat[] = []
    const seatFor = async (...args: Parameters<typeof newSeat>) => {
      const seat = await newSeat(...args)
      taken.push(seat)
      return seat
    }
    await provide(async (count, options = {}) => {
      const { contextOptions, names, baseURL = BASE } = options
      const nameOf = (index: number) => names?.[index] ?? `Seat ${index + 1}`
      const first = await seatFor(browser, opened, nameOf(0), baseURL, contextOptions)
      // The first seat creates the room the way a person does: /room/new, which replaces itself with the room's address.
      await first.page.goto('/room/new')
      await first.page.waitForURL(
        (url) => /^\/room\/[^/]+$/.test(url.pathname) && url.pathname !== '/room/new',
      )
      const slug = new URL(first.page.url()).pathname.split('/').pop() ?? ''
      await take(first)
      const seats: Seat[] = [first]
      const join: Room['join'] = async (name, joinOptions = {}) => {
        const seat = await seatFor(
          browser,
          opened,
          name,
          baseURL,
          joinOptions.contextOptions ?? contextOptions,
        )
        if (joinOptions.blockedStorage) await seat.page.addInitScript(blockStorage)
        await seat.page.goto(joinOptions.url ?? `/room/${slug}`)
        await take(seat)
        return seat
      }
      const rest = await Promise.all(
        Array.from({ length: count - 1 }, (_, index) => join(nameOf(index + 1))),
      )
      seats.push(...rest)
      // Everybody sees everybody before the test starts.
      for (const seat of seats) await expectSeated(seat.page, count)
      return { slug, seats, join }
    })
    if (testInfo.status !== testInfo.expectedStatus) await attachReports(testInfo, taken)
    await Promise.all(opened.map((context) => context.close()))
    expect(taken.flatMap((seat) => seat.violations)).toEqual([])
  },
})

/** The seats of the table, as one page shows them. */
const seatRows = (page: Page): Locator => page.getByTestId('seat')

/**
 * The room counts this many seats on this page: the people list's rows, or below 700 px of room width, where the list is
 * a sheet, the dock's People button.
 */
export const expectSeated = async (page: Page, count: number) => {
  const people = page.getByTestId('phone-people')
  if ((await people.count()) > 0) await expect(people).toHaveAttribute('data-seated', String(count))
  else await expect(seatRows(page)).toHaveCount(count)
}

/** The row of the seat named `name` on this page. */
export const seatOf = (page: Page, name: string): Locator =>
  seatRows(page).filter({ has: page.getByTestId('seat-name').getByText(name, { exact: true }) })

/** The row of the seat this page belongs to. */
export const ownSeat = (page: Page): Locator => page.locator('[data-testid=seat][data-self=true]')

/** The keys and the command palette are bound: their code follows the table, so a test presses none before this. */
export const expectKeys = (page: Page) =>
  expect(page.getByTestId('room')).toHaveAttribute('data-keys', 'ready')

/** Opens the settings: the rail's Settings panel from 700 px, below that a sheet from the dock's menu. */
export const openSettings = async (page: Page) => {
  const settings = page.getByTestId('open-settings')
  if (!(await settings.isVisible())) await page.getByTestId('phone-more').click()
  await settings.click()
  await expect(page.getByTestId('settings-sheet')).toBeVisible()
}

/** Opens the step of a group of the open settings, behind which stands what is needed seldom. */
export const unfoldSettings = async (page: Page, group: 'room' | 'device') => {
  const step = page.locator(`[data-testid=settings-more][data-group=${group}]`)
  if ((await step.getAttribute('aria-expanded')) === 'false') await step.click()
  // The fold clips while its height moves, and a click inside it scrolls the clipped box: when the fold ends, the
  // scroll is dropped and the target jumps from under the pointer. It stops clipping once it has finished.
  await expect(page.locator(`[id="${await step.getAttribute('aria-controls')}"]`)).toHaveCSS(
    'overflow',
    'visible',
  )
}

/** Closes the settings: the rail goes back to the People panel, a sheet closes with Escape. */
export const closeSettings = async (page: Page) => {
  if ((await page.locator(RAIL).count()) > 0) await openPanel(page, 'people')
  else await page.keyboard.press('Escape')
  await expect(page.getByTestId('settings-sheet')).toHaveCount(0)
}

/** A card of the hand, by its label. */
export const card = (page: Page, label: string): Locator =>
  page.locator(`[data-testid=card][data-card="${label}"]`)

export const round = (page: Page): Locator => page.getByTestId('round')

export const vote = async (seat: Seat, label: string, how: { readonly tap?: boolean } = {}) => {
  if (how.tap === true) await card(seat.page, label).tap()
  else await card(seat.page, label).click()
  await expect(card(seat.page, label)).toHaveAttribute('aria-pressed', 'true')
}

/** Every card is down: the round of this page is revealed. */
export const expectRevealed = (page: Page) =>
  expect(round(page)).toHaveAttribute('data-state', 'revealed')

/** The round is open for votes. */
export const expectVoting = (page: Page) =>
  expect(round(page)).toHaveAttribute('data-state', 'voting')

/** Every seat's page shows the same, whatever it is: run the assertion on each. */
export const everyone = async (seats: readonly Seat[], check: (seat: Seat) => Promise<void>) => {
  await Promise.all(seats.map(check))
}

/** Reads the leaves of a frame's JSON, without a `deck` (the deck lists every card by design) and without counters. */
function leaves(value: unknown, key = ''): string[] {
  if (key === 'deck' || key === 'seq') return []
  if (typeof value === 'string' || typeof value === 'number') return [String(value)]
  if (Array.isArray(value)) return value.flatMap((item) => leaves(item, key))
  if (value !== null && typeof value === 'object')
    return Object.entries(value).flatMap(([name, item]) => leaves(item, name))
  return []
}

/** The values of `values` that appear as a leaf of a received frame outside a deck. */
export function leakedIn(frames: readonly string[], values: readonly string[]): string[] {
  const found = new Set<string>()
  for (const text of frames) {
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      // A frame that is no JSON cannot carry a value the protocol defines; the next assertion on the page shows it.
      continue
    }
    for (const leaf of leaves(parsed)) if (values.includes(leaf)) found.add(leaf)
  }
  return [...found]
}

/**
 * The page's markup without its hand (the cards of the deck are in it by design) and without its icons (their path data
 * holds numbers that are no text a person reads), as text, for a search of values.
 * Runs in the page.
 */
export const markupWithoutHand = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const copy = document.body.cloneNode(true) as HTMLElement
    for (const hand of copy.querySelectorAll('[data-testid=deck]')) hand.remove()
    for (const select of copy.querySelectorAll('select')) select.remove()
    for (const icon of copy.querySelectorAll('svg')) icon.remove()
    return copy.outerHTML
  })

/**
 * A step of the round, wherever this desktop screen offers it: the felt's button, or the round bar's where the felt has
 * none (a tablet's side felt, the invitation to a person alone). Never both.
 */
export const roundStep = (page: Page, step: 'reveal' | 'next' | 'revote') =>
  page.getByTestId(
    new RegExp(
      `^(centre-${step}|${{ reveal: 'reveal', next: 'next-topic', revote: 'revote' }[step]})$`,
    ),
  )

/**
 * Reveals from this seat once its page holds the votes of all `players`. A vote shows first on the page of the seat that
 * cast it: a reveal clicked before it reached this one is held by the "still thinking" question, and the round stays open.
 */
export const reveal = async (seat: Seat, players: number, how: { readonly tap?: boolean } = {}) => {
  await expect(seat.page.getByTestId('vote-meter')).toContainText(`${players} of ${players}`)
  // On a phone the dock holds the reveal; a desktop's stands on the felt or, where that has none, on the round bar.
  if (how.tap === true) await seat.page.getByTestId('reveal').tap()
  else await roundStep(seat.page, 'reveal').click()
}

/** The values of `values` that appear in `markup` as a token of their own. */
export const valuesIn = (markup: string, values: readonly string[]): string[] =>
  values.filter((value) => new RegExp(`(?<![\\w.-])${value}(?![\\w.-])`).test(markup))
