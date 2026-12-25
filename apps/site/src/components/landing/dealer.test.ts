/**
 * The dealer (dealer.ts) and the room's reducer agree: every topic of the game, every card of the hand, and the moves a
 * visitor can make at the table (vote, change the vote, take it back, reveal early, cancel the countdown, vote again,
 * decide on a card) reach the same view through the dealer's events and `evolveView` as through `playScript`, step by
 * step. The dealer names a new round after the one before it where the server draws a fresh id, so rounds are
 * compared by their place in the room's history.
 */
import { describe, expect, test } from 'bun:test'
import { playScript, type Script, type ScriptAction, type ScriptStep } from '@fpp/room-core/sim'
import {
  DECKS,
  findCard,
  parseSeatIndex,
  SPECIAL_CARDS,
  type SeatIndex,
  type View,
} from '@fpp/room-core/types'
import { currentRound, summarize } from '@fpp/room-core/view'
import { landing } from '../../strings.landing.en.ts'
import { answer, dealt, play, type Deal, type Move } from './dealer.ts'
import { NEAR_PLAYS } from './plays.ts'
import { COUNTDOWN_S, gameScript, votedFirst } from './scripts.ts'

const seat = (index: number): SeatIndex => {
  const parsed = parseSeatIndex(index)
  if (parsed === undefined) throw new Error(`not a seat: ${index}`)
  return parsed
}

/** A view with every round id replaced by its place in the history, so two rooms' rounds compare. */
function byPlace(view: View): unknown {
  let text = JSON.stringify(view)
  view.activity.rounds.forEach((round, nth) => {
    text = text.replaceAll(JSON.stringify(round.id), JSON.stringify(`round ${nth}`))
  })
  return JSON.parse(text)
}

/** One move at a time: the same thing as a script step for the reducer and as a move for the dealer. */
type Turn = { readonly after: number; readonly action: ScriptAction }

function both(nth: number, turns: readonly Turn[], plays = NEAR_PLAYS) {
  const opening = gameScript(landing.demo, nth, plays)
  const steps: ScriptStep[] = turns.map((turn) => ({ after: turn.after, actions: [turn.action] }))
  const script: Script = { ...opening, steps: [...opening.steps, ...steps] }
  const frames = playScript(script)
  // The table as the topic opens: on the first topic with the bots' cards down already (scripts.ts, votedFirst).
  const open = opening.steps.length - 1
  const deck = currentRound(frames[open]!.view).deck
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
      case 'revote':
        return { type: 'revote' }
      case 'settle': {
        const card = findCard(deck, action.card)
        if (card === undefined) throw new Error(`no card ${action.card}`)
        return { type: 'settle', card }
      }
      default:
        throw new Error(`no move for ${action.do}`)
    }
  }
  const down = votedFirst(nth)
    ? plays[nth]!.map((bot) => [seat(bot.seat), findCard(deck, bot.card)!] as const)
    : []
  let deal: Deal = dealt(frames[open]!.view, new Map(down))
  turns.forEach((turn, index) => {
    const frame = frames[open + index + 1]!
    deal = play(deal, moveOf(turn.action), frame.now)
    expect(byPlace(deal.view), `topic ${nth}, step ${index + 1}: ${turn.action.do}`).toEqual(
      byPlace(frame.view),
    )
  })
  return deal
}

/** The visitor votes, the bots follow as `plays` says (unless their cards are down already), the countdown runs out. */
const round = (nth: number, card: string, plays = NEAR_PLAYS): Turn[] => {
  let previous = 0
  const bots = (votedFirst(nth) ? [] : plays[nth]!).map((bot) => {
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

/** The bots' cards when the table votes again. */
const again = (nth: number): Turn[] =>
  NEAR_PLAYS[nth]!.map((bot) => ({
    after: 300,
    action: { do: 'vote', seat: bot.seat, card: bot.again } as const,
  }))

/** The first topic's bots disagree in round one, so the table agrees when it votes again. */
const agreement: readonly Turn[] = [
  ...round(0, '2'),
  { after: 1500, action: { do: 'revote', seat: 0 } },
  { after: 600, action: { do: 'vote', seat: 0, card: '2' } },
  ...again(0),
  { after: COUNTDOWN_S * 1000, action: { do: 'elapse' } },
]

const HAND = ['1', '2', '3', '5', '8', '13', '21', ...SPECIAL_CARDS.map((card) => card.label)]

describe("the dealer plays the room's rules", () => {
  for (const nth of NEAR_PLAYS.keys())
    test(`topic ${nth + 1}: every card of the hand, through the countdown to the reveal`, () => {
      for (const card of HAND) {
        const deal = both(nth, round(nth, card))
        expect(currentRound(deal.view).state).toBe('revealed')
      }
    })

  test('a consensus decides the topic, as the room does', () => {
    const deal = both(0, agreement)
    const topic = deal.view.topics.find((candidate) => candidate.state === 'active')
    expect(topic?.final?.label).toBe('2')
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

  test('voting again after a split, the bots meeting on 8, and the consensus deciding the topic', () => {
    const deal = both(2, [
      ...round(2, '3'),
      { after: 1500, action: { do: 'revote', seat: 0 } },
      { after: 600, action: { do: 'vote', seat: 0, card: '8' } },
      ...again(2),
      { after: COUNTDOWN_S * 1000, action: { do: 'elapse' } },
    ])
    const now = currentRound(deal.view)
    expect(now.no).toBe(2)
    expect(deal.view.topics.find((topic) => topic.id === now.topic)?.final?.label).toBe('8')
  })

  test('deciding a split on one of its cards, and changing that decision', () => {
    const deal = both(2, [
      ...round(2, '5'),
      { after: 800, action: { do: 'settle', seat: 0, card: '8' } },
      { after: 800, action: { do: 'settle', seat: 0, card: '5' } },
    ])
    const topic = deal.view.topics.find((candidate) => candidate.state === 'active')
    expect(topic?.final).toMatchObject({ label: '5', decidedBy: 'settled' })
  })

  test('a move the room refuses changes nothing', () => {
    const deal = both(0, round(0, '2'))
    const card = findCard(currentRound(deal.view).deck, '3')!
    expect(
      play(deal, { type: 'vote', seat: seat(0), card }, deal.view.activity.rounds[0]!.startedAt),
    ).toBe(deal)
    expect(play(deal, { type: 'reveal', by: seat(0) }, 0)).toBe(deal)
    // A consensus has decided the topic: no vote again on that round.
    const agreed = both(0, agreement)
    expect(play(agreed, { type: 'revote' }, 0)).toBe(agreed)
  })
})

// The owner, 2026-12-21: "Wenn ich jetzt da 13 votete und die dann alle 1 und 2, dann ist das irgendwie Quatsch."
describe("the bots that vote after the visitor answer near the visitor's card", () => {
  const deck = DECKS.fibonacci
  const card = (label: string) => findCard(deck, label)!
  const own = card('2')

  test('a bot lands as many places from the card as it leans, inside the deck', () => {
    expect(answer({ deck, pick: card('13'), lean: -1, own }).label).toBe('8')
    expect(answer({ deck, pick: card('13'), lean: 0, own }).label).toBe('13')
    expect(answer({ deck, pick: card('5'), lean: 2, own }).label).toBe('13')
    expect(answer({ deck, pick: card('21'), lean: 2, own }).label).toBe('21')
    expect(answer({ deck, pick: card('1'), lean: -1, own }).label).toBe('1')
  })

  test('a card that is no estimate leaves the bot its own card', () => {
    for (const label of SPECIAL_CARDS.map((special) => special.label))
      expect(answer({ deck, pick: card(label), lean: 1, own }).label).toBe('2')
  })

  test('every bot that answers stays within two places, and each topic still spreads', () => {
    for (const plays of NEAR_PLAYS) {
      const leans = plays.flatMap((bot) => (bot.lean === undefined ? [] : [bot.lean]))
      for (const lean of leans) expect(Math.abs(lean)).toBeLessThanOrEqual(2)
      if (leans.length > 0) expect(leans.some((lean) => lean !== 0)).toBe(true)
    }
  })

  // At the deck's top the leans fold onto 21, so a 13 lands near; from a 5 the same bots split.
  for (const [pick, outcome] of [
    ['13', 'near'],
    ['5', 'split'],
  ] as const)
    test(`a ${pick} on the last topic: the bots answer near it, the room's reducer agrees, ${outcome}`, () => {
      const answered = NEAR_PLAYS.map((plays) =>
        plays.map((bot) =>
          bot.lean === undefined
            ? bot
            : {
                ...bot,
                card: answer({ deck, pick: card(pick), lean: bot.lean, own: card(bot.card) }).label,
              },
        ),
      )
      const last = answered.length - 1
      const deal = both(last, round(last, pick, answered), answered)
      const done = currentRound(deal.view)
      expect(done.state).toBe('revealed')
      const places = done.votes.flatMap((vote) => {
        const label = deal.cards.get(vote.seat)?.label
        return label === undefined ? [] : [deck.cards.findIndex((each) => each.label === label)]
      })
      expect(Math.max(...places) - Math.min(...places)).toBeLessThanOrEqual(2)
      expect(summarize(done).outcome).toBe(outcome)
    })
})
