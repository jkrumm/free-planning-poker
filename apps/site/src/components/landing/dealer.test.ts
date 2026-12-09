/**
 * The dealer (dealer.ts) and the room's reducer agree: every topic of the game, every card of the hand, and the moves a
 * visitor can make at the table (vote, change the vote, take it back, reveal early, cancel the countdown) reach the same
 * view through the dealer's events and `evolveView` as through `playScript`, step by step.
 */
import { describe, expect, test } from 'bun:test'
import { playScript, type Script, type ScriptAction, type ScriptStep } from '@fpp/room-core/sim'
import { findCard, parseSeatIndex, SPECIAL_CARDS, type SeatIndex } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import { landing } from '../../strings.landing.en.ts'
import { dealt, play, type Deal, type Move } from './dealer.ts'
import { COUNTDOWN_S, gameScript, PLAYS } from './scripts.ts'

const seat = (index: number): SeatIndex => {
  const parsed = parseSeatIndex(index)
  if (parsed === undefined) throw new Error(`not a seat: ${index}`)
  return parsed
}

/** One move at a time: the same thing as a script step for the reducer and as a move for the dealer. */
type Turn = { readonly after: number; readonly action: ScriptAction }

function both(nth: number, turns: readonly Turn[]) {
  const opening = gameScript(landing.demo, nth)
  const steps: ScriptStep[] = turns.map((turn) => ({ after: turn.after, actions: [turn.action] }))
  const script: Script = { ...opening, steps: [...opening.steps, ...steps] }
  const frames = playScript(script)
  const deck = currentRound(frames[0]!.view).deck
  const moveOf = (action: ScriptAction): Move => {
    switch (action.do) {
      case 'vote': {
        const card = findCard(deck, action.card)
        if (card === undefined) throw new Error(`no card ${action.card}`)
        return { type: 'vote', seat: seat(action.seat), card }
      }
      case 'clear':
        return { type: 'clear', seat: seat(action.seat) }
      case 'reveal':
        return { type: 'reveal', by: seat(action.seat) }
      case 'cancel':
        return { type: 'cancel' }
      case 'elapse':
        return { type: 'elapse' }
      default:
        throw new Error(`no move for ${action.do}`)
    }
  }
  let deal: Deal = dealt(frames[0]!.view)
  turns.forEach((turn, index) => {
    const frame = frames[index + 1]!
    deal = play(deal, moveOf(turn.action), frame.now)
    expect(deal.view, `topic ${nth}, step ${index + 1}: ${turn.action.do}`).toEqual(frame.view)
  })
  return deal
}

/** The visitor votes, the bots follow as PLAYS says, the countdown runs out. */
const round = (nth: number, card: string): Turn[] => {
  let previous = 0
  const bots = PLAYS[nth]!.map((bot) => {
    const after = bot.after - previous
    previous = bot.after
    return { after, action: { do: 'vote', seat: bot.seat, card: bot.card } as const }
  })
  return [
    { after: 1200, action: { do: 'vote', seat: 0, card } },
    ...bots,
    { after: COUNTDOWN_S * 1000, action: { do: 'elapse' } },
  ]
}

const HAND = ['1', '2', '3', '5', '8', '13', '21', ...SPECIAL_CARDS.map((card) => card.label)]

describe("the dealer plays the room's rules", () => {
  for (const nth of PLAYS.keys())
    test(`topic ${nth + 1}: every card of the hand, through the countdown to the reveal`, () => {
      for (const card of HAND) {
        const deal = both(nth, round(nth, card))
        expect(currentRound(deal.view).state).toBe('revealed')
      }
    })

  test('a consensus decides the topic, as the room does', () => {
    const deal = both(0, round(0, '1'))
    const topic = deal.view.topics.find((candidate) => candidate.state === 'active')
    expect(topic?.final?.label).toBe('1')
  })

  test('changing the vote, taking it back, revealing early and cancelling the countdown', () => {
    both(1, [
      { after: 900, action: { do: 'vote', seat: 0, card: '8' } },
      { after: 300, action: { do: 'vote', seat: 0, card: '5' } },
      { after: 300, action: { do: 'clear', seat: 0 } },
      { after: 300, action: { do: 'vote', seat: 0, card: '3' } },
      { after: 400, action: { do: 'vote', seat: 3, card: '5' } },
      { after: 400, action: { do: 'reveal', seat: 0 } },
    ])
    both(2, [
      { after: 900, action: { do: 'vote', seat: 0, card: '13' } },
      { after: 300, action: { do: 'vote', seat: 1, card: '8' } },
      { after: 300, action: { do: 'vote', seat: 2, card: '13' } },
      { after: 300, action: { do: 'vote', seat: 3, card: '5' } },
      { after: 500, action: { do: 'cancel', seat: 0 } },
      { after: 3000, action: { do: 'elapse' } },
      { after: 500, action: { do: 'reveal', seat: 0 } },
    ])
  })

  test("the game's table shows an agreement and decides nothing", () => {
    const opening = playScript(gameScript(landing.demo, 0))[0]!
    const deck = currentRound(opening.view).deck
    let deal = dealt(opening.view, { decides: false })
    for (const [index, at] of [0, 1, 2, 3].entries())
      deal = play(
        deal,
        { type: 'vote', seat: seat(index), card: findCard(deck, '1')! },
        opening.now + at,
      )
    deal = play(deal, { type: 'reveal', by: seat(0) }, opening.now + 10)
    expect(currentRound(deal.view).state).toBe('revealed')
    expect(deal.view.topics.every((topic) => topic.final === null)).toBe(true)
  })

  test('a move the room refuses changes nothing', () => {
    const deal = both(0, round(0, '2'))
    const card = findCard(currentRound(deal.view).deck, '3')!
    expect(
      play(deal, { type: 'vote', seat: seat(0), card }, deal.view.activity.rounds[0]!.startedAt),
    ).toBe(deal)
    expect(play(deal, { type: 'reveal', by: seat(0) }, 0)).toBe(deal)
  })
})
