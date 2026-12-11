import { expect, test } from 'bun:test'
import { playScript } from '@fpp/room-core/sim'
import { currentRound } from '@fpp/room-core/view'
import { ROUND_AT, roundScript } from '../components/landing/scripts.ts'
import { landing } from '../strings.landing.en.ts'
import { cardsIn, capture } from './reveal-capture.ts'

// The messages the landing page prints as its proof, captured from a room of the API (apps/api/scripts/capture-reveal.ts).

test('no message before the reveal contains a vote value', () => {
  expect(capture.before.flatMap(cardsIn)).toEqual([])
  // The walker does see a card where one is: the reveal carries all seven, so the empty list above means something.
  expect(cardsIn(capture.reveal).length).toBeGreaterThanOrEqual(7)
})

test('the messages before the reveal name each of the seven voters, and the seat token is cut', () => {
  const voted = capture.before.flatMap((frame) =>
    frame.frame === 'evt' && frame.type === 'poker.voted' ? [Number(frame.payload.seat)] : [],
  )
  expect(voted.toSorted((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6])
  const welcome = capture.before.find((frame) => frame.frame === 'welcome')
  expect(welcome?.frame === 'welcome' ? welcome.seatToken : '').toBe('…')
})

test('the captured round is the one the table beside it shows', () => {
  const frame = playScript(roundScript(landing.demo))[ROUND_AT.revealed]!
  const shown = currentRound(frame.view).votes.map((vote) => [vote.seat, vote.card?.label])
  const reveal = capture.reveal
  if (reveal.frame !== 'evt' || reveal.type !== 'poker.revealed') throw new Error('no reveal')
  const sent = reveal.payload.votes.map((vote) => [vote.seat, vote.card.label])
  expect(Object.fromEntries(sent)).toEqual(Object.fromEntries(shown))
})
