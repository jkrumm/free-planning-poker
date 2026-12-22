/**
 * The view as the person sees it: the own card at once, before the room has acknowledged it (`ownVote`, the one
 * optimism of the client), put in by room-core's `withOwnVote`, so the votes keep the server's order. A vote the client
 * calls unsent stays out: nobody else sees it, so no count holds it, and `unsentCard` names it apart. The table and the
 * round's features both read it, so it lives apart from `table-entry.ts`, the one module that imports a table.
 */
import type { RoomClientState } from '@fpp/room-client'
import { findCard, type View } from '@fpp/room-core/types'
import { currentRound, withOwnVote } from '@fpp/room-core/view'

type OwnVote = RoomClientState['ownVote']

/** The label of the own card that waits for the line in the round on screen; `null` where none does. */
export function unsentCard(view: View, ownVote: OwnVote): string | null {
  if (ownVote === null || !ownVote.unsent) return null
  const round = currentRound(view)
  return round.id === ownVote.round && round.state === 'voting' ? ownVote.card : null
}

/** Whether the person has a card to take back in the round on screen: one on the table, or one that waits. */
export const holdsCard = (view: View, ownVote: OwnVote): boolean =>
  unsentCard(view, ownVote) !== null ||
  currentRound(tableView(view, ownVote)).votes.some((vote) => vote.seat === view.self)

export function tableView(view: View, ownVote: OwnVote): View {
  if (ownVote === null || ownVote.unsent) return view
  const round = view.activity.rounds.find((candidate) => candidate.id === ownVote.round)
  const card = round && findCard(round.deck, ownVote.card)
  return card === undefined ? view : withOwnVote(view, ownVote.round, card)
}
