/**
 * The view as the person sees it: the own card at once, before the room has acknowledged it (`ownVote`, the one
 * optimism of the client). Nothing else differs from the room's view. The table's entry and the round's features both
 * read it, so it lives apart from `table-entry.ts`, the one module that imports a table.
 */
import type { RoomClientState } from '@fpp/room-client'
import { findCard, type View } from '@fpp/room-core/types'

export function tableView(view: View, ownVote: RoomClientState['ownVote']): View {
  if (ownVote === null) return view
  const self = view.self
  const rounds = view.activity.rounds.map((round) => {
    if (round.id !== ownVote.round || round.state !== 'voting') return round
    const card = findCard(round.deck, ownVote.card) ?? null
    const votes = round.votes.filter((vote) => vote.seat !== self)
    return { ...round, votes: [...votes, { seat: self, card }] }
  })
  return { ...view, activity: { ...view.activity, rounds } }
}
