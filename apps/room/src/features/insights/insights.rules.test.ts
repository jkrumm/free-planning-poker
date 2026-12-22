import { describe, expect, test } from 'bun:test'
import { DECKS, parseDeck } from '@fpp/room-core/types'
import {
  type History,
  type Round,
  dayOf,
  figuresOf,
  median,
  parseHistory,
  secondsToReveal,
  spreadOf,
} from './insights.rules.ts'

const T0 = Date.UTC(2026, 10, 3, 12, 0, 0)

const round = (more: Partial<Round> = {}): Round => ({
  at: T0 + 30_000,
  startedAt: T0,
  deck: 'fibonacci',
  consensus: true,
  voters: 3,
  spectators: 0,
  cards: [{ label: '5', value: 5, count: 3 }],
  summary: null,
  ...more,
})

const played = (...labels: string[]) =>
  labels.map((label) => ({
    label,
    value: DECKS.fibonacci.cards.find((card) => card.label === label)?.value ?? null,
    count: 1,
  }))

describe('median', () => {
  test('the middle value, the mean of the two middle ones, null for none', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 2, 3])).toBe(2.5)
    expect(median([])).toBeNull()
  })
})

describe('spread', () => {
  test('is the distance in deck positions, not in numbers', () => {
    // 3 and 8 lie two cards apart in Fibonacci.
    expect(spreadOf(round({ cards: played('3', '5', '8'), consensus: false }), undefined)).toBe(2)
    expect(spreadOf(round({ cards: played('1', '21') }), undefined)).toBe(6)
  })

  test("a T-shirt deck's spread is in positions, so S to XL is 3", () => {
    const cards = ['S', 'M', 'XL'].map((label) => ({
      label,
      value: DECKS['t-shirt'].cards.find((card) => card.label === label)?.value ?? null,
      count: 1,
    }))
    expect(spreadOf(round({ deck: 't-shirt', cards }), undefined)).toBe(3)
    // The same distance as 2 to 13 in Fibonacci, though the numbers behind the sizes are 2 and 8.
    expect(spreadOf(round({ cards: played('2', '3', '5', '8') }), undefined)).toBe(3)
  })

  test('is 0 where everyone played one card', () => {
    expect(spreadOf(round(), undefined)).toBe(0)
  })

  test('leaves out special cards, and a round of nothing else', () => {
    const cards = [...played('3', '5'), { label: '?', value: null, count: 2 }]
    expect(spreadOf(round({ cards }), undefined)).toBe(1)
    expect(
      spreadOf(round({ cards: [{ label: '?', value: null, count: 2 }] }), undefined),
    ).toBeNull()
  })

  test("measures a custom deck's round against the room's custom deck, and skips it without one", () => {
    const deck = parseDeck({
      id: 'custom',
      cards: [
        { label: 'a', value: 1 },
        { label: 'b', value: 2 },
        { label: 'c', value: 4 },
      ],
    })
    const cards = [
      { label: 'a', value: 1, count: 1 },
      { label: 'c', value: 4, count: 1 },
    ]
    expect(spreadOf(round({ deck: 'custom', cards }), deck)).toBe(2)
    expect(spreadOf(round({ deck: 'custom', cards }), undefined)).toBeNull()
    expect(
      spreadOf(round({ deck: 'custom', cards: [{ label: 'z', value: 9, count: 1 }] }), deck),
    ).toBeNull()
  })

  test('reads a round imported from v1 by the two values it kept', () => {
    const imported = round({ cards: [], summary: { lowest: 2, highest: 8 } })
    expect(spreadOf(imported, undefined)).toBe(3)
    expect(spreadOf(round({ cards: [], summary: { lowest: 2, highest: 9 } }), undefined)).toBeNull()
  })
})

describe('time to reveal', () => {
  test('is the reveal minus the start, and null where the start is missing or after it', () => {
    expect(secondsToReveal(round())).toBe(30)
    expect(secondsToReveal(round({ startedAt: null }))).toBeNull()
    expect(secondsToReveal(round({ startedAt: T0 + 60_000 }))).toBeNull()
  })
})

const day = (offset: number, ...rounds: Partial<Round>[]) =>
  rounds.map((more, index) =>
    round({
      ...more,
      at: T0 + offset * 86_400_000 + index * 60_000 + 30_000,
      startedAt: T0 + offset * 86_400_000 + index * 60_000,
    }),
  )

describe('figures', () => {
  const history: History = {
    rounds: [
      ...day(0, { consensus: true }, { consensus: false, cards: played('3', '8') }, {}),
      // A day with no consensus.
      ...day(2, { consensus: false, cards: played('2', '13'), voters: 5 }),
    ],
    finals: [
      { label: '5', value: 5 },
      { label: '5', value: 5 },
      { label: '3', value: 3 },
    ],
  }
  const figures = figuresOf(history, { timeZone: 'UTC' })

  test('counts rounds, votes, spectators and time', () => {
    expect(figures.rounds).toBe(4)
    expect(figures.votes).toBe(14)
    expect(figures.votesPerRound).toBe(3.5)
    expect(figures.spectators).toBe(0)
    expect(figures.seconds).toBe(120)
  })

  test('a round one person voted in is no consensus and no split', () => {
    const solo = figuresOf(
      {
        rounds: [
          ...day(0, { consensus: true, voters: 1 }, { consensus: false, voters: 2 }),
          ...day(1, { consensus: true, voters: 1 }),
        ],
        finals: [],
      },
      { timeZone: 'UTC' },
    )
    expect(solo.consensusShare).toBe(0)
    expect(solo.sessions.map((session) => session.consensusShare)).toEqual([0, null])
  })

  test('the share of consensus and the typical spread and time', () => {
    expect(figures.consensusShare).toBe(0.5)
    // Spreads 0, 2, 0 and 4: the median is 1.
    expect(figures.spread).toBe(1)
    expect(figures.secondsToReveal).toBe(30)
  })

  test('how often each card was the final value, lowest card first', () => {
    expect(figures.wins).toEqual([
      { label: '3', value: 3, count: 1 },
      { label: '5', value: 5, count: 2 },
    ])
  })

  test('sessions are calendar days, and a day with no consensus has a share of 0', () => {
    expect(
      figures.sessions.map((session) => [session.day, session.rounds, session.consensusShare]),
    ).toEqual([
      ['2026-11-03', 3, 2 / 3],
      ['2026-11-05', 1, 0],
    ])
  })

  test("a session follows the viewer's time zone", () => {
    const late = round({
      at: Date.UTC(2026, 10, 3, 23, 30),
      startedAt: Date.UTC(2026, 10, 3, 23, 29),
    })
    expect(dayOf(late.at, 'UTC')).toBe('2026-11-03')
    expect(dayOf(late.at, 'Pacific/Auckland')).toBe('2026-11-04')
    const sessions = figuresOf(
      { rounds: [late], finals: [] },
      { timeZone: 'Pacific/Auckland' },
    ).sessions
    expect(sessions.map((session) => session.day)).toEqual(['2026-11-04'])
  })

  test('an empty history has no figure', () => {
    const empty = figuresOf({ rounds: [], finals: [] }, { timeZone: 'UTC' })
    expect(empty.rounds).toBe(0)
    expect(empty.consensusShare).toBeNull()
    expect(empty.spread).toBeNull()
    expect(empty.secondsToReveal).toBeNull()
    expect(empty.sessions).toEqual([])
  })
})

describe('parseHistory', () => {
  const body = {
    room: { slug: 'x', name: 'x' },
    topics: [
      {
        id: 't1',
        position: 0,
        state: 'done',
        decided: { type: 'topic.decided', final: { label: '5', value: 5, decidedBy: 'agreed' } },
        rounds: [
          {
            result: {
              type: 'poker.revealed',
              at: '2026-11-03T12:00:30.000Z',
              round: {
                deck: 'fibonacci',
                voters: 3,
                consensus: true,
                distribution: [{ label: '5', value: 5, count: 3 }],
              },
            },
            startedAt: '2026-11-03T12:00:00.000Z',
            spectators: 1,
          },
          { result: { at: 'not a time', round: {} } },
        ],
      },
    ],
  }

  test('reads rounds and final values, and drops what is malformed', () => {
    const history = parseHistory(body)
    expect(history?.rounds).toHaveLength(1)
    expect(history?.rounds[0]).toMatchObject({ voters: 3, spectators: 1, consensus: true })
    expect(history?.finals).toEqual([{ label: '5', value: 5 }])
  })

  test('refuses a body that is no history', () => {
    expect(parseHistory(null)).toBeNull()
    expect(parseHistory({ topics: 'x' })).toBeNull()
  })
})
