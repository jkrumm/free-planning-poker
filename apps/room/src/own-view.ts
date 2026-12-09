/**
 * The view as the person sees it: the own card at once, before the room has acknowledged it (`ownVote`, the one
 * optimism of the client), put in by room-core's `withOwnVote`, so the votes keep the server's order. The table and
 * the round's features both read it, so it lives apart from `table-entry.ts`, the one module that imports a table.
 */
import type { RoomClientState } from '@fpp/room-client'
import { findCard, type View } from '@fpp/room-core/types'
import { withOwnVote } from '@fpp/room-core/view'

export function tableView(view: View, ownVote: RoomClientState['ownVote']): View {
  if (ownVote === null) return view
  const round = view.activity.rounds.find((candidate) => candidate.id === ownVote.round)
  const card = round && findCard(round.deck, ownVote.card)
  return card === undefined ? view : withOwnVote(view, ownVote.round, card)
}
