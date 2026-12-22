import { expect, test } from 'bun:test'
import { initialState, project, step } from '@fpp/room-core/server'
import { seededClock } from '@fpp/room-core/sim'
import { parseSlug, type SeatIndex } from '@fpp/room-core/types'
import { holdsCard, tableView, unsentCard } from './own-view.ts'

/** Ada, Ben and Cleo at a table, and a way for Ada (the own seat) and Ben to vote. */
function threeSeats() {
  const clock = seededClock(1)
  let state = initialState({ slug: parseSlug('team-alpha')!, name: 'Team Alpha' }, clock.ctx())
  const apply = (input: Parameters<typeof step>[1]) => {
    const result = step(state, input, clock.ctx())
    if (!result.ok) throw new Error(result.reason)
    state = result.state
  }
  // Three players: the third has not voted, so the round stays open.
  for (const name of ['Ada', 'Ben', 'Cleo'])
    apply({
      by: 'server',
      command: { type: 'seat.join', payload: { name, avatar: name, role: 'player' } },
    })
  const [self, other] = state.seats.map((seat) => seat.index)
  const round = state.activity.current
  const vote = (by: SeatIndex, id: string, card: string) =>
    apply({ by, id, command: { type: 'poker.vote', payload: { round, card } } })
  return { self: self!, other: other!, round, vote, view: () => project(state, self!) }
}

test("a changed own vote keeps its place in the server's order while it is pending", () => {
  const { self, other, round, vote, view } = threeSeats()
  vote(self, 'c1', '3')
  vote(other, 'c2', '5')

  const shown = tableView(view(), { round, card: '8', pending: true, unsent: false })
  vote(self, 'c3', '8')

  expect(shown.activity).toEqual(view().activity)
})

test('an unsent vote changes nothing in the view, and is named apart from it', () => {
  const { self, other, round, vote, view } = threeSeats()
  vote(other, 'c1', '5')
  const unsent = { round, card: '8', pending: true, unsent: true }
  expect(holdsCard(view(), null)).toBe(false)
  expect(tableView(view(), unsent)).toEqual(view())
  expect(unsentCard(view(), unsent)).toBe('8')
  expect(holdsCard(view(), unsent)).toBe(true)
  // The room still holds the card before: the others see that one.
  vote(self, 'c2', '3')
  expect(tableView(view(), unsent)).toEqual(view())
  expect(unsentCard(view(), { ...unsent, unsent: false })).toBeNull()
})
