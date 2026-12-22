/**
 * What a change of a seat's view is worth saying (notices) and sounding (cues). The cases are the owner's rules of
 * 2026-12-08: joined only for a new seat, left once, nothing for a reconnect or right after one's own.
 */
import { describe, expect, test } from 'bun:test'
import { SPECIAL_CARDS } from '../src/decks.ts'
import {
  cuesBetween,
  mergeNotice,
  NOTICE_BURST_MS,
  NOTICE_QUIET_MS,
  noticesBetween,
  type Notice,
  type NoticeContext,
  type NoticeEffect,
} from '../src/notices.ts'
import { project } from '../src/project.ts'
import type { Presence, View } from '../src/protocol/types.ts'
import type { SeatIndex } from '../src/values.ts'
import { join, newRoom } from './support.ts'

const NOW = 100_000
const ctx = (over: Partial<NoticeContext> = {}): NoticeContext => ({
  now: NOW,
  quietUntil: null,
  seen: new Set(),
  ...over,
})

function table(...names: string[]): View {
  const room = newRoom()
  for (const name of names) join(room, name)
  return project(room.state, 0 as SeatIndex)
}

const four = table('Me', 'Anna', 'Ben', 'Cleo')
const only = (view: View, count: number): View => ({ ...view, seats: view.seats.slice(0, count) })
const alone = only(four, 1)
const withAnna = only(four, 2)
const presence = (view: View, name: string, to: Presence): View => ({
  ...view,
  seats: view.seats.map((seat) => (seat.name === name ? { ...seat, presence: to } : seat)),
})

const seat = (view: View, name: string) => view.seats.find((one) => one.name === name)!.index
const poke = (id: string, from: SeatIndex, to: SeatIndex): NoticeEffect => ({
  id,
  kind: 'poke',
  from,
  to,
})

type Votes = View['activity']['rounds'][number]['votes']
const round = (view: View, change: object): View => ({
  ...view,
  activity: {
    ...view.activity,
    rounds: view.activity.rounds.map((one) => ({ ...one, ...change })),
  },
})
const five = four.activity.rounds[0]!.deck.cards.find((one) => one.label === '5')!
const mine: Votes = [{ seat: 0 as SeatIndex, card: five }]

describe('seat notices', () => {
  test('a new seat index is one joined notice', () => {
    expect(noticesBetween(alone, withAnna, [], ctx())).toEqual([
      { kind: 'joined', first: 'Anna', others: 0, at: NOW },
    ])
  })

  test('a seat the room removed is removed, not left', () => {
    const kicked = new Set([seat(withAnna, 'Anna')])
    expect(noticesBetween(withAnna, alone, [], ctx({ kicked }))).toEqual([
      { kind: 'removed', first: 'Anna', others: 0, at: NOW },
    ])
    expect(noticesBetween(only(four, 3), alone, [], ctx({ kicked }))).toEqual([
      { kind: 'left', first: 'Ben', others: 0, at: NOW },
      { kind: 'removed', first: 'Anna', others: 0, at: NOW },
    ])
  })

  test("one's own seat going is never news to oneself", () => {
    const without: View = { ...withAnna, seats: withAnna.seats.slice(1) }
    expect(noticesBetween(withAnna, without, [], ctx())).toEqual([])
    expect(
      noticesBetween(withAnna, without, [], ctx({ kicked: new Set([withAnna.self]) })),
    ).toEqual([])
  })

  test('a resume or a reclaim of a known index is none', () => {
    const resumed = presence(withAnna, 'Anna', 'active')
    expect(noticesBetween(presence(withAnna, 'Anna', 'gone'), resumed, [], ctx())).toEqual([])
    const renamed: View = {
      ...withAnna,
      seats: withAnna.seats.map((one) => ({ ...one, name: `${one.name}!` })),
    }
    expect(noticesBetween(withAnna, renamed, [], ctx())).toEqual([])
  })

  test('a seat that is missing, or turns gone, has left, once', () => {
    const left: Notice[] = [{ kind: 'left', first: 'Anna', others: 0, at: NOW }]
    expect(noticesBetween(withAnna, alone, [], ctx())).toEqual(left)
    const gone = presence(withAnna, 'Anna', 'gone')
    for (const before of ['active', 'away', 'reconnecting'] as const)
      expect(noticesBetween(presence(withAnna, 'Anna', before), gone, [], ctx())).toEqual(left)
    expect(noticesBetween(gone, alone, [], ctx())).toEqual([])
    expect(noticesBetween(gone, gone, [], ctx())).toEqual([])
  })

  test('active to reconnecting to active is nothing', () => {
    const away = presence(withAnna, 'Anna', 'reconnecting')
    expect(noticesBetween(withAnna, away, [], ctx())).toEqual([])
    expect(noticesBetween(away, withAnna, [], ctx())).toEqual([])
  })

  test('three seats in one step are one notice: Anna and 2 others', () => {
    expect(noticesBetween(alone, four, [], ctx())).toEqual([
      { kind: 'joined', first: 'Anna', others: 2, at: NOW },
    ])
  })

  test('nothing while quiet, without a previous view, or from another seat', () => {
    const effects = [poke('p1', seat(four, 'Anna'), four.self)]
    expect(noticesBetween(alone, four, effects, ctx({ quietUntil: NOW + 1 }))).toEqual([])
    expect(noticesBetween(null, four, effects, ctx())).toEqual([])
    expect(noticesBetween({ ...alone, self: 9 as SeatIndex }, four, effects, ctx())).toEqual([])
    expect(noticesBetween(alone, four, [], ctx({ quietUntil: NOW }))).toHaveLength(1)
    expect(NOTICE_QUIET_MS).toBe(5000)
  })
})

describe('mergeNotice', () => {
  const anna: Notice = { kind: 'joined', first: 'Anna', others: 0, at: NOW }
  const ben: Notice = { kind: 'joined', first: 'Ben', others: 1, at: NOW + NOTICE_BURST_MS }

  test('joins two notices of one kind within the burst window', () => {
    expect(NOTICE_BURST_MS).toBe(2000)
    expect(mergeNotice(anna, ben, NOW + NOTICE_BURST_MS)).toEqual({ ...anna, others: 2 })
  })

  test('starts a new one after the window, for another kind and with none open', () => {
    expect(mergeNotice(anna, ben, NOW + NOTICE_BURST_MS + 1)).toBe(ben)
    const left: Notice = { ...ben, kind: 'left' }
    expect(mergeNotice(anna, left, NOW)).toBe(left)
    expect(mergeNotice(null, ben, NOW)).toBe(ben)
    const poked: Notice = { kind: 'poked', id: 'p1', from: 'Anna', at: NOW }
    expect(mergeNotice(poked, { ...poked, id: 'p2' }, NOW)).toEqual({ ...poked, id: 'p2' })
  })
})

describe('poke notices', () => {
  const anna = seat(four, 'Anna')
  const poked = (view: View, effects: readonly NoticeEffect[], context = ctx()) =>
    noticesBetween(view, view, effects, context)

  test('one per effect id aimed at this seat while it holds no card', () => {
    const effects = [
      poke('p1', anna, four.self),
      poke('p1', anna, four.self),
      poke('p2', 9 as SeatIndex, four.self),
    ]
    expect(poked(four, effects)).toEqual([
      { kind: 'poked', id: 'p1', from: 'Anna', at: NOW },
      { kind: 'poked', id: 'p2', from: null, at: NOW },
    ])
  })

  test('none for a seen id, one from itself, another target, a reaction or a card in', () => {
    const at = poke('p1', anna, four.self)
    expect(poked(four, [at], ctx({ seen: new Set(['p1']) }))).toEqual([])
    expect(poked(four, [poke('p2', four.self, four.self)])).toEqual([])
    expect(poked(four, [poke('p3', anna, anna)])).toEqual([])
    expect(poked(four, [{ ...at, kind: 'reaction' }])).toEqual([])
    expect(poked(round(four, { votes: mine }), [at])).toEqual([])
  })
})

describe('cues', () => {
  const revealed = (cards: readonly (typeof five)[]) =>
    round(four, {
      state: 'revealed',
      votes: cards.map((played, index) => ({ seat: index as SeatIndex, card: played })),
    })
  const voted = round(four, { votes: mine })

  test('the own card placed, a newcomer and a poke', () => {
    const effects = [poke('p1', seat(four, 'Anna'), four.self)]
    expect(cuesBetween(withAnna, voted, effects, ctx())).toEqual(['joined', 'poke', 'placed'])
    expect(cuesBetween(voted, voted, effects, ctx({ seen: new Set(['p1']) }))).toEqual([])
  })

  test('somebody leaving, whether they left, were removed or their hold ended, and not oneself', () => {
    expect(cuesBetween(four, withAnna, [], ctx())).toEqual(['left'])
    expect(cuesBetween(withAnna, presence(withAnna, 'Anna', 'gone'), [], ctx())).toEqual(['left'])
    expect(cuesBetween(withAnna, withAnna, [], ctx())).toEqual([])
    expect(cuesBetween(presence(withAnna, 'Anna', 'gone'), withAnna, [], ctx())).toEqual([])
    expect(cuesBetween(withAnna, alone, [], ctx({ quietUntil: NOW + 1 }))).toEqual([])
  })

  test('a reveal, with the consensus only when everyone played one estimate', () => {
    expect(cuesBetween(voted, revealed([five, five]), [], ctx())).toEqual(['reveal', 'consensus'])
    expect(cuesBetween(voted, revealed([five]), [], ctx())).toEqual(['reveal'])
    expect(cuesBetween(voted, revealed([five, SPECIAL_CARDS[0]!]), [], ctx())).toEqual(['reveal'])
    expect(cuesBetween(revealed([five]), revealed([five]), [], ctx())).toEqual([])
  })

  test('a decision the room makes after the reveal, and not the one a consensus makes by itself', () => {
    const shown = revealed([five, five])
    const decide = (view: View, label: string, decidedBy: 'settled' | 'agreed'): View => ({
      ...view,
      topics: view.topics.map((topic) => ({
        ...topic,
        final: { label, value: Number(label), decidedBy, round: view.activity.current },
      })),
    })
    const settled = decide(shown, '5', 'settled')
    expect(cuesBetween(shown, settled, [], ctx())).toEqual(['decided'])
    expect(cuesBetween(settled, settled, [], ctx())).toEqual([])
    expect(cuesBetween(settled, decide(shown, '8', 'settled'), [], ctx())).toEqual(['decided'])
    expect(cuesBetween(shown, decide(shown, '5', 'agreed'), [], ctx())).toEqual([])
    expect(cuesBetween(voted, settled, [], ctx())).toEqual(['reveal', 'consensus'])
    expect(cuesBetween(shown, settled, [], ctx({ quietUntil: NOW + 1 }))).toEqual([])
  })

  const others = four.seats
    .filter((one) => one.index !== four.self)
    .map((one) => ({ seat: one.index, card: null }))

  test("another seat's vote, and the last one that was missing", () => {
    const one = round(four, { votes: others.slice(0, 1) })
    expect(cuesBetween(four, one, [], ctx())).toEqual(['voted'])
    expect(cuesBetween(one, one, [], ctx())).toEqual([])
    const all = round(four, { votes: [...mine, ...others] })
    const butOne = round(four, { votes: [...mine, ...others.slice(1)] })
    expect(cuesBetween(butOne, all, [], ctx())).toEqual(['voted', 'ready'])
    expect(cuesBetween(round(four, { votes: others }), all, [], ctx())).toEqual(['placed', 'ready'])
    expect(cuesBetween(butOne, all, [], ctx({ quietUntil: NOW + 1 }))).toEqual([])
  })

  test('everyone has voted once the last one missing leaves', () => {
    const butAnna = round(withAnna, {
      votes: withAnna.seats
        .filter((one) => one.index !== seat(withAnna, 'Anna'))
        .map((one) => ({ seat: one.index, card: null })),
    })
    expect(cuesBetween(butAnna, presence(butAnna, 'Anna', 'gone'), [], ctx())).toEqual([
      'left',
      'ready',
    ])
  })

  test('a new round places and reveals nothing', () => {
    const next = round(revealed([five]), { id: 'another' })
    expect(
      cuesBetween(
        voted,
        { ...next, activity: { ...next.activity, current: 'another' as never } },
        [],
        ctx(),
      ),
    ).toEqual([])
  })

  test('another seat of this person hears no newcomer, and nothing plays first or while quiet', () => {
    expect(cuesBetween({ ...alone, self: 9 as SeatIndex }, four, [], ctx())).toEqual([])
    expect(cuesBetween(null, revealed([five]), [], ctx())).toEqual([])
    expect(cuesBetween(alone, revealed([five]), [], ctx({ quietUntil: NOW + 1 }))).toEqual([])
  })
})
