/**
 * The table's geometry as a property: for every number of players from 2 to 30 and container widths from 360 to
 * 1920 px, no two seats overlap and no seat leaves the container. A seat is its name plate at its longest and the
 * card in front of it.
 */
import { describe, expect, test } from 'bun:test'
import {
  dockHeight,
  feltFloor,
  handCountsOf,
  layoutOf,
  playfulOf,
  stepLines,
  type Layout,
  type LayoutInput,
  type Rect,
} from './layout.ts'

const WIDTHS = [
  360, 375, 390, 412, 480, 600, 700, 768, 900, 1024, 1099, 1100, 1280, 1440, 1600, 1920,
]
const HEIGHTS = [640, 800, 1080]
/** A deck of ten numbers and the two special cards, and the five reactions of a room that is not calm. */
const HAND = 12
const REACTIONS = 5

const plateOf = (layout: Layout, nth: number): Rect => {
  const plate = layout.seats[nth]!.plate
  return { x: plate.x - plate.a * plate.w, y: plate.y - plate.h / 2, w: plate.w, h: plate.h }
}

const cardOf = (layout: Layout, nth: number): Rect => {
  const card = layout.seats[nth]!.card
  const { cardW, cardH } = layout.step
  return { x: card.x - cardW / 2, y: card.y - cardH / 2, w: cardW, h: cardH }
}

const overlap = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

const inside = (rect: Rect, box: Layout['box']) =>
  rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= box.w && rect.y + rect.h <= box.h

function problemsOf(layout: Layout, players: number): string[] {
  const problems: string[] = []
  if (layout.seats.length !== players)
    problems.push(`${layout.seats.length} seats for ${players} players`)
  const rects = layout.seats.map((_, nth) => ({
    plate: plateOf(layout, nth),
    card: cardOf(layout, nth),
  }))
  rects.forEach((seat, nth) => {
    for (const [part, rect] of Object.entries(seat))
      if (!inside(rect, layout.box)) problems.push(`seat ${nth}: its ${part} leaves the container`)
    for (let other = nth + 1; other < rects.length; other += 1) {
      const them = rects[other]!
      const pairs: [string, Rect, Rect][] = [
        ['plate and plate', seat.plate, them.plate],
        ['card and card', seat.card, them.card],
        ['plate and card', seat.plate, them.card],
        ['card and plate', seat.card, them.plate],
      ]
      for (const [what, a, b] of pairs)
        if (overlap(a, b)) problems.push(`seats ${nth} and ${other}: ${what} overlap`)
    }
  })
  return problems
}

describe('the layout', () => {
  // Docked: the room shows the round beside the table, which then draws no bar (TableProps.docked).
  for (const docked of [false, true])
    for (const width of WIDTHS)
      for (const height of HEIGHTS)
        test(`${width} x ${height}${docked ? ', docked' : ''}: 2 to 30 players, no seat overlaps another or leaves the box`, () => {
          const problems: string[] = []
          for (let players = 2; players <= 30; players += 1) {
            const layout = layoutOf({
              size: { width, height },
              players,
              handCount: HAND,
              reactionCount: REACTIONS,
              docked,
            })
            for (const problem of problemsOf(layout, players))
              problems.push(`${players} players: ${problem}`)
          }
          expect(problems).toEqual([])
        })

  // A button is 32 px high and two lines keep 8 px between them; the grouped Decide line is 44 px tall (stepsHeight).
  test('360 x 640, a split reveal: every line of the next steps and the result over them lie inside the box', () => {
    const split: [LayoutInput['settles'], boolean, number][] = [
      [{ count: 2, grouped: true }, false, 2],
      [{ count: 3, grouped: false }, false, 3],
      [{ count: 2, grouped: true }, true, 2],
      [undefined, false, 1],
    ]
    for (const [settles, docked, lines] of split)
      for (const players of [2, 5, 9, 15, 30]) {
        const input: LayoutInput = {
          size: { width: 360, height: 640 },
          players,
          handCount: HAND,
          reactionCount: REACTIONS,
          docked,
          settles,
        }
        const { actions, panel, box, table } = layoutOf(input)
        expect(stepLines(input)).toBe(lines)
        expect(inside(actions, box)).toBe(true)
        expect(actions.h).toBeGreaterThanOrEqual(lines * 32 + (lines - 1) * 8)
        if (settles?.grouped) expect(actions.h).toBeGreaterThanOrEqual(44 + 40)
        expect(overlap(panel, actions)).toBe(false)
        // A head and a row of the result stay over the steps, and the table does not move for them.
        expect(panel.h).toBeGreaterThanOrEqual(60)
        expect(table).toEqual(layoutOf({ ...input, settles: undefined }).table)
      }
  })

  // The room on a 360 by 640 phone: a bar of 65 px (a room name on two lines) and 4 px of air stand above a docked table
  // 328 px wide.
  test('a docked hand on a phone ends on the screen, for 2 to 30 players', () => {
    const feet = Array.from({ length: 29 }, (_, index) => {
      const layout = layoutOf({
        size: { width: 328, height: 640 },
        players: index + 2,
        handCount: 9,
        reactionCount: REACTIONS,
        docked: true,
      })
      return Math.max(...layout.hand.cards.map((card) => card.y + layout.hand.h / 2))
    })
    expect(Math.max(...feet)).toBeLessThanOrEqual(640 - 69)
  })

  test('an expanded result is min(640, half the box) wide, above the next steps, moves nothing else', () => {
    for (const width of [1100, 1216, 1280, 1440, 1920]) {
      const input: LayoutInput = {
        size: { width, height: 800 },
        players: 9,
        handCount: HAND,
        reactionCount: REACTIONS,
      }
      const folded = layoutOf(input)
      const open = layoutOf({ ...input, expanded: true })
      expect(open.panel.w).toBe(Math.min(640, folded.box.w / 2))
      expect(open.panel.x + open.panel.w).toBe(folded.panel.x + folded.panel.w)
      // It lies in the next steps' column, so however tall the result is it ends over them and the reactions.
      expect(open.panel.y + open.panel.h).toBeLessThanOrEqual(open.actions.y)
      expect(open.panel.y + open.panel.h).toBeLessThanOrEqual(open.reactions!.y)
      expect(open).toEqual({
        ...folded,
        panel: { ...folded.panel, x: open.panel.x, w: open.panel.w, h: open.panel.h },
      })
    }
    const phone: LayoutInput = {
      size: { width: 360, height: 640 },
      players: 9,
      handCount: HAND,
      reactionCount: REACTIONS,
    }
    expect(layoutOf({ ...phone, expanded: true })).toEqual(layoutOf(phone))
  })

  test('a seat at the edge of the box counts as outside it', () => {
    const layout = layoutOf({
      size: { width: 1280, height: 800 },
      players: 2,
      handCount: HAND,
      reactionCount: 0,
    })
    const squeezed = { ...layout, box: { w: 1, h: 1 } }
    expect(
      problemsOf(squeezed, 2).some((problem) => problem.includes('leaves the container')),
    ).toBe(true)
  })
})

/** A card's whole hit area in the dock part. */
const cellOf = (layout: Layout, nth: number): Rect => {
  const card = layout.hand.cards[nth]!
  const { w, h } = layout.hand
  return { x: card.x - w / 2, y: card.y - h / 2, w, h }
}

const dockOf = (
  input: { width: number; players: number; handCount: number } & Partial<LayoutInput>,
) =>
  layoutOf({
    size: { width: input.width, height: dockHeight(input.width, input.handCount) },
    reactionCount: REACTIONS,
    docked: true,
    part: 'dock',
    ...input,
  })

function dockProblems(layout: Layout): string[] {
  const problems: string[] = []
  const cells = layout.hand.cards.map((_, nth) => cellOf(layout, nth))
  cells.forEach((cell, nth) => {
    if (cell.w < 44 || cell.h < 44) problems.push(`card ${nth}: a hit area under 44 px`)
    if (!inside(cell, layout.box)) problems.push(`card ${nth} leaves the dock`)
    // The key badge of a card hangs 6 px below it (table.module.css, .keyHint), and the box must hold it too.
    if (cell.y + cell.h + 6 > layout.box.h)
      problems.push(`card ${nth}: its key badge leaves the dock`)
    if (layout.reactions !== null && overlap(cell, layout.reactions))
      problems.push(`card ${nth} overlaps the reactions`)
    if (cells.slice(nth + 1).some((other) => overlap(cell, other)))
      problems.push(`card ${nth} overlaps another`)
  })
  return problems
}

describe('what the layout counts of a round', () => {
  // Only the fields the counts read: a whole view is the table tests' business.
  const propsOf = (settings: { reactions?: boolean }, calm: boolean) =>
    ({
      view: { room: { settings } },
      preferences: { calm },
      messages: { reactions: ['a', 'b', 'c', 'd', 'e'] },
    }) as unknown as Parameters<typeof handCountsOf>[0]
  const deck = { cards: Array.from({ length: 7 }, () => 0) }

  test('the hand is the deck and the special cards, the reactions are five unless calm or off', () => {
    expect(handCountsOf(propsOf({}, false), deck)).toEqual({ handCount: 9, reactionCount: 5 })
    expect(handCountsOf(propsOf({ reactions: true }, false), deck).reactionCount).toBe(5)
    expect(handCountsOf(propsOf({ reactions: false }, false), deck).reactionCount).toBe(0)
    expect(handCountsOf(propsOf({}, true), deck).reactionCount).toBe(0)
    expect(playfulOf(propsOf({}, false))).toBe(true)
  })
})

describe('the whole table', () => {
  // A long deck or the reactions take the hand's row from the strip under the table, so each holds its seats apart.
  test('holds 2 to 30 players in every wide box from 640 px high, for every hand and reactions', () => {
    const problems: string[] = []
    for (const width of [1100, 1188, 1280, 1600, 1920])
      for (const [handCount, reactionCount] of [
        [HAND, REACTIONS],
        [HAND, 0],
        [22, REACTIONS],
        [22, 0],
      ] as const)
        for (let players = 2; players <= 30; players += 1)
          for (const height of [640, 664, 740, 880])
            for (const problem of problemsOf(
              layoutOf({
                size: { width, height },
                players,
                handCount,
                reactionCount,
                docked: true,
              }),
              players,
            ))
              problems.push(
                `${width} x ${height}, ${players} players, ${handCount} cards, ${reactionCount} reactions: ${problem}`,
              )
    expect(problems).toEqual([])
  })
})

describe('the dock part', () => {
  for (const width of [360, 430])
    test(`${width} px: one height and place in every phase, two rows of 44 px cards at the most`, () => {
      for (const players of [5, 9, 30])
        for (const settles of [
          { count: 3, grouped: true },
          { count: 3, grouped: false },
          undefined,
        ])
          for (const reactionCount of [REACTIONS, 0]) {
            const voting = dockOf({ width, players, handCount: HAND, reactionCount })
            const revealed = dockOf({ width, players, handCount: HAND, reactionCount, settles })
            expect([revealed.dock.y, revealed.dock.h]).toEqual([voting.dock.y, voting.dock.h])
            expect(voting.box.h).toBe(dockHeight(width, HAND))
            expect(new Set(voting.hand.cards.map((card) => card.y)).size).toBeLessThanOrEqual(2)
            expect(dockProblems(voting)).toEqual([])
            expect(inside(revealed.actions, revealed.box)).toBe(true)
            // Whole sentences stand two to a line: two lines of 32 px buttons and 8 px between them.
            expect(revealed.actions.h).toBeGreaterThanOrEqual(72)
          }
    })

  test('a short deck keeps the height, a deck too long for two rows takes a third', () => {
    expect(dockHeight(360, 8)).toBe(dockHeight(360, HAND))
    const long = dockOf({ width: 360, players: 9, handCount: 22 })
    expect(new Set(long.hand.cards.map((card) => card.y)).size).toBe(3)
    expect(dockProblems(long)).toEqual([])
  })
})

describe('the felt part', () => {
  // A 360 by 640 phone in the room: a 48 px bar, a 40 px strip, a 52 px action bar and the table's dock.
  const left = 640 - 48 - 40 - 52 - dockHeight(360, HAND)
  const feltOf = (width: number, height: number, players: number) =>
    layoutOf({
      size: { width, height },
      players,
      handCount: HAND,
      reactionCount: REACTIONS,
      docked: true,
      part: 'felt',
    })

  test('holds 9 seats in what a 360 by 640 phone leaves, and asks for more at 30', () => {
    expect(feltFloor(9)).toBeLessThanOrEqual(left)
    expect(problemsOf(feltOf(360, left, 9), 9)).toEqual([])
    expect(feltFloor(30)).toBeGreaterThan(left)
  })

  test('holds 2 to 30 players in every box from its floor up', () => {
    const problems: string[] = []
    for (const width of [360, 430])
      for (let players = 2; players <= 30; players += 1) {
        const floor = feltFloor(players, { width })
        for (const height of [floor, floor + 24, floor + 100, 640])
          for (const problem of problemsOf(
            feltOf(width, Math.max(floor, height), players),
            players,
          ))
            problems.push(`${width} x ${height}, ${players} players: ${problem}`)
      }
    expect(problems).toEqual([])
  })

  test("lies in a box at least 640 px wide and 1.25 times as wide as high, and stands in a phone's or a squarer one", () => {
    expect(feltOf(836, 560, 9).mode).toBe('wide')
    expect(feltOf(1456, 821, 9).mode).toBe('wide')
    expect(feltOf(360, 452, 9).mode).toBe('tall')
    // A phone on its side, and an iPad Mini on its side beside the round's column.
    expect(feltOf(556, 302, 9).mode).toBe('tall')
    expect(feltOf(560, 509, 9).mode).toBe('tall')
  })

  test('holds 2 to 30 players lying or standing in the stage boxes of the room from 640 px', () => {
    const problems: string[] = []
    for (const width of [640, 800, 1000, 1400])
      for (const height of [440, 560, 720])
        for (let players = 2; players <= 30; players += 1) {
          const tall = Math.max(height, feltFloor(players, { width }))
          for (const problem of problemsOf(feltOf(width, tall, players), players))
            problems.push(`${width} x ${tall}, ${players} players: ${problem}`)
        }
    expect(problems).toEqual([])
  })

  test('deals from its bottom edge and keeps no strip under the table', () => {
    const layout = feltOf(360, 400, 9)
    expect(new Set(layout.hand.cards.map((card) => card.y))).toEqual(new Set([400]))
    expect(layout.reactions).toBeNull()
    expect(layout.table.y + layout.table.h).toBeGreaterThan(340)
  })
})
