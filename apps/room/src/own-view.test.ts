import { expect, test } from 'bun:test'
import { initialState, project, step } from '@fpp/room-core/server'
import { seededClock } from '@fpp/room-core/sim'
import { parseSlug, type SeatIndex } from '@fpp/room-core/types'
import { tableView } from './own-view.ts'

test("a changed own vote keeps its place in the server's order while it is pending", () => {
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
  vote(self!, 'c1', '3')
  vote(other!, 'c2', '5')

  const shown = tableView(project(state, self!), { round, card: '8', pending: true })
  vote(self!, 'c3', '8')

  expect(shown.activity).toEqual(project(state, self!).activity)
})
