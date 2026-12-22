/**
 * The layout matrix (row v9-room-layout, docs/v9/evidence/room-layout.md): every viewport of the matrix in every state of
 * the round, with the side panel closed and open where the rail stands. Each cell holds three things: it fits the
 * window (the page does not scroll, and every control of the round is inside the window), nothing overlaps (the felt,
 * the hand, the round's bar, the result or Votes card and a pushing panel), and opening or closing the panel leaves the
 * card where it was (beside the felt, at the same top and width, as far from the stage's end).
 */
import { expect, type Page, test } from '@playwright/test'
import { HEIGHTS, layoutFor, MATRIX, MATRIX_STATES, STATES, type Width } from './cases.ts'
import { mount } from './mount.ts'

type Box = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

const stateOf = (name: string) =>
  STATES.find((state) => `${state.feature}--${state.name}` === name)!

/** The visible boxes of a test id, in page coordinates of the window (the page is not scrolled). */
const boxesOf = (page: Page, id: string | RegExp): Promise<Box[]> =>
  page.getByTestId(id).evaluateAll((nodes) =>
    nodes
      .map((node) => node.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0)
      .map(({ x, y, width, height }) => ({ x, y, width, height })),
  )

/** The one box of a test id, or null where none is drawn. */
async function boxOf(page: Page, id: string | RegExp): Promise<Box | null> {
  const boxes = await boxesOf(page, id)
  return boxes[0] ?? null
}

/**
 * The result or Votes card: the stage's own part, or where a table draws it inside its box, the revealed result (the
 * whole table of a wide box has no id on its Votes card).
 */
const cardOf = async (page: Page): Promise<Box | null> =>
  (await boxOf(page, 'table-result')) ?? (await boxOf(page, 'result'))

/** The box around several: the hand is its cards. */
const around = (boxes: readonly Box[]): Box | null => {
  if (boxes.length === 0) return null
  const x = Math.min(...boxes.map((box) => box.x))
  const y = Math.min(...boxes.map((box) => box.y))
  const right = Math.max(...boxes.map((box) => box.x + box.width))
  const bottom = Math.max(...boxes.map((box) => box.y + box.height))
  return { x, y, width: right - x, height: bottom - y }
}

/** How far two boxes cross, in px each way; a shared edge is no overlap. */
const crossing = (a: Box, b: Box): number =>
  Math.min(
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
  )

/** How an open panel stands: it pushes the stage, it floats over it, or none is open. */
const dockingOf = (page: Page): Promise<string | null> =>
  page.evaluate(
    () =>
      document.querySelector('[data-slot="panel-rail-panel"]')?.getAttribute('data-state') ?? null,
  )

/** Resolves once the stage has stood still for ten frames: the panel's slide has ended. */
const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        let last = ''
        let still = 0
        const tick = () => {
          const felt = document.querySelector('[data-testid="table"]')?.getBoundingClientRect()
          const now = felt === undefined ? '' : `${felt.left}:${felt.width}`
          still = now === last ? still + 1 : 0
          last = now
          if (still >= 10) done()
          else requestAnimationFrame(tick)
        }
        tick()
      }),
  )

/** The controls of the round in each state, by test id: the step forward and the hand or the cards to decide on. */
const CONTROLS: Readonly<Record<(typeof MATRIX_STATES)[number], readonly RegExp[]>> = {
  'round--voting-9': [/^(centre-)?reveal$/, /^card$/],
  'round--revealed': [
    /^(centre-)?revote$/,
    /^(centre-next|next-topic)$/,
    /^decide-card$/,
    /^show-results$/,
  ],
  'round--decided': [/^(centre-next|next-topic)$/, /^show-results$/],
}

/** What a cell holds of its page now: it fits, and its parts lie apart. */
async function holds(page: Page, cell: string, state: (typeof MATRIX_STATES)[number]) {
  const view = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    scrollY: document.documentElement.scrollHeight - window.innerHeight,
    scrollX: document.documentElement.scrollWidth - window.innerWidth,
  }))
  expect.soft(view.scrollY, `${cell}: the page does not scroll down, px`).toBeLessThanOrEqual(0)
  expect.soft(view.scrollX, `${cell}: the page does not scroll sideways, px`).toBeLessThanOrEqual(0)
  for (const control of CONTROLS[state]) {
    const boxes = await boxesOf(page, control)
    for (const box of boxes) {
      expect
        .soft(box.y + box.height, `${cell}: ${control} ends above the window's foot, px`)
        .toBeLessThanOrEqual(view.height + 0.5)
      expect
        .soft(box.x + box.width, `${cell}: ${control} ends inside the window, px`)
        .toBeLessThanOrEqual(view.width + 0.5)
      expect
        .soft(box.y, `${cell}: ${control} starts inside the window, px`)
        .toBeGreaterThanOrEqual(-0.5)
    }
  }
  const phone = layoutFor(view.width, view.height) === 'narrow'
  const panel = await dockingOf(page)
  const parts: Record<string, Box | null> = phone
    ? {
        bar: await boxOf(page, 'phone-bar'),
        felt: await boxOf(page, 'phone-felt'),
        dock: await boxOf(page, 'phone-dock'),
      }
    : {
        felt: await boxOf(page, 'table'),
        hand: around(await boxesOf(page, 'card')),
        bar: await boxOf(page, 'round'),
        card: await cardOf(page),
        // A panel under 1280 px lies over the stage as a sheet does: it is no part of the stage's layout.
        panel:
          panel === 'docked'
            ? await page.locator('[data-slot="panel-rail-panel"]').boundingBox()
            : null,
      }
  for (const [name, box] of Object.entries(parts))
    if (name !== 'hand' && name !== 'panel' && !(phone && name === 'bar'))
      expect.soft(box, `${cell}: the ${name} is drawn`).not.toBeNull()
  const drawn = Object.entries(parts).filter((entry): entry is [string, Box] => entry[1] !== null)
  for (const [nth, [name, box]] of drawn.entries())
    for (const [other, next] of drawn.slice(nth + 1))
      expect
        .soft(crossing(box, next), `${cell}: the ${name} and the ${other} lie apart, px`)
        .toBeLessThanOrEqual(1)
}

/**
 * The phone frame's one inline step (note 5): its bar, the round's strip, the dock's action bar and the Room sheet's
 * head, body and foot all start 12 px from their edge.
 */
const PHONE_STEP_PX = 12

async function phoneInsets(page: Page): Promise<Record<string, number>> {
  const inset = (selector: string, edge: string) =>
    page.evaluate(
      ([inner, outer]) => {
        const at = document.querySelector(inner!)?.getBoundingClientRect().left
        // From the edge's inner side: the dock of a phone on its side has a border at its start.
        const edge = document.querySelector(outer!)
        const from = edge === null ? undefined : edge.getBoundingClientRect().left + edge.clientLeft
        return at === undefined || from === undefined ? -1 : Math.round(at - from)
      },
      [selector, edge],
    )
  const shut = {
    bar: await inset(
      '[data-testid="phone-bar"] > [data-slot="rich-tooltip"] > *',
      '[data-testid="phone-bar"]',
    ),
    strip: await inset('[data-testid="round"] > *', '[data-testid="round"]'),
    dock: await inset('[data-testid="phone-people"]', '[data-testid="phone-dock"]'),
  }
  await page.getByTestId('phone-people').click()
  await page.getByTestId('panel-sheet').waitFor()
  const sheet = '[data-testid="panel-sheet"]'
  return {
    ...shut,
    'sheet head': await inset(`${sheet} [role="tablist"]`, sheet),
    'sheet body': await inset(`${sheet} [role="tabpanel"]`, sheet),
    'sheet foot': await inset('[data-testid="sheet-primary"] > *', sheet),
  }
}

/** Where the card stands in the stage: its top, its width and its distance from the stage's end (the panel or the rail). */
async function cardPlace(page: Page) {
  const card = await cardOf(page)
  const felt = await boxOf(page, 'table')
  const panel = await dockingOf(page)
  // The stage ends at a panel that pushes it, else at the rail's column.
  const end =
    panel === 'docked'
      ? await page.locator('[data-slot="panel-rail-panel"]').boundingBox()
      : await page.locator('[data-slot="panel-rail-strip"]').boundingBox()
  if (card === null || felt === null || end === null) return null
  return {
    top: Math.round(card.y),
    width: Math.round(card.width),
    fromEnd: Math.round(end.x - (card.x + card.width)),
    beside: card.x >= felt.x + felt.width - 1,
  }
}

/** The round from its start to its decision, one topic all along; `spectating` is it with no own card in. */
const ROUND = [
  'round--spectating',
  'round--voting-9',
  'round--timer',
  'round--missing',
  'round--auto-reveal',
  'round--revealed',
  'round--decided',
  'round--second-revealed',
]

/** Those of them whose row holds other words: the votes and "Take back my vote", then one step or two. */
const STEPS = [
  'round--spectating',
  'round--voting-9',
  'round--voting-30',
  'round--revealed',
  'round--decided',
]
const TRANSLATED = ['de', 'es', 'fr', 'zh', 'pt-BR'] as const

// The row that holds the steps never becomes two, whatever the language calls them.
for (const [width, locale, names] of [
  ...MATRIX.filter((one) => layoutFor(one, HEIGHTS[one as Width]) !== 'narrow').map(
    (one) => [one, 'en', ROUND] as const,
  ),
  ...TRANSLATED.map((locale) => [1280, locale, STEPS] as const),
])
  test(`layout round at ${width} in ${locale}: the card's top edge stands still from the first vote to the decision`, async ({
    page,
  }) => {
    test.slow()
    const tops: Record<string, number | undefined> = {}
    for (const name of names) {
      await mount(page, { state: stateOf(name), width, theme: 'light', locale })
      tops[name] = (await cardPlace(page))?.top
    }
    const [first] = Object.values(tops)
    expect(first).toBeDefined()
    expect(tops).toEqual(Object.fromEntries(names.map((name) => [name, first])))
  })

for (const locale of ['en', ...TRANSLATED] as const)
  test(`layout round at 390 in ${locale}: the strip's words and the next step stand on one line each`, async ({
    page,
  }) => {
    test.slow()
    for (const name of STEPS) {
      await mount(page, { state: stateOf(name), width: 390, theme: 'light', locale })
      const lines = await page.evaluate(() => {
        const of = (selector: string) => {
          const element = document.querySelector(selector)
          if (element === null) return 0
          const words = document.createRange()
          words.selectNodeContents(element)
          // An icon beside the words stands on the same line: a second line starts under the first one's foot.
          const boxes = [...words.getClientRects()].filter((box) => box.width > 0)
          const foot = Math.min(...boxes.map((box) => box.bottom))
          return boxes.some((box) => box.top >= foot - 1) ? 2 : 1
        }
        return {
          strip: document.querySelector('[data-testid=round]')?.getBoundingClientRect().height,
          votes: of('[data-testid=vote-meter], [data-testid=phone-outcome]'),
          step: of(
            '[data-testid=phone-dock] [data-testid=reveal], [data-testid=phone-dock] [data-testid=next-topic]',
          ),
        }
      })
      expect.soft(lines, `${name} in ${locale}`).toEqual({ strip: 40, votes: 1, step: 1 })
    }
  })

for (const width of MATRIX) {
  const height = HEIGHTS[width as Width]
  const railed = layoutFor(width, height) !== 'narrow'
  for (const name of MATRIX_STATES) {
    const cell = `${name.replace('round--', '')} at ${width} by ${height}`
    test(`layout ${cell}: fits, nothing overlaps${railed ? ', and the panel moves no card' : ''}`, async ({
      page,
    }) => {
      await mount(page, { state: stateOf(name), width, height, theme: 'light', locale: 'en' })
      await holds(page, `${cell}, panel closed`, name)
      if (!railed) {
        const insets = await phoneInsets(page)
        for (const [part, px] of Object.entries(insets))
          expect.soft(px, `${cell}: the ${part} starts one step in, px`).toBe(PHONE_STEP_PX)
        return
      }
      const closed = await cardPlace(page)
      expect.soft(closed, `${cell}: the result or Votes card stands in the stage`).not.toBeNull()
      await page.locator('[data-slot="panel-rail-strip"] button').first().click()
      await page.locator('[data-slot="panel-rail-panel"]').waitFor()
      await settled(page)
      await holds(page, `${cell}, panel open`, name)
      const open = await cardPlace(page)
      expect.soft(open, `${cell}: the card stays when the panel opens`).toEqual(closed)
      await page.locator('[data-slot="panel-rail-close"]').click()
      await page.locator('[data-slot="panel-rail-panel"]').waitFor({ state: 'detached' })
      await settled(page)
      expect
        .soft(await cardPlace(page), `${cell}: the card is back where it was when the panel closes`)
        .toEqual(closed)
    })
  }
}
