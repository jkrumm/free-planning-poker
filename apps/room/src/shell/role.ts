import { LIMITS, type Role, type Seat, type View } from '@fpp/room-core/types'
import type { MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import type { RoomContextValue } from './room-context.tsx'

/** What the swap is called by the seat's role as it is: in the People panel and in the palette. */
export const SWAP_LABEL: Readonly<Record<Role, MessageDescriptor>> = {
  player: msg`Become a spectator`,
  spectator: msg`Become a player`,
}

/** Whether a spectator finds every player seat taken (docs/v9/ARCHITECTURE.md, Room model). */
export const noSeatFree = (view: View, self: Seat): boolean =>
  self.role === 'spectator' &&
  view.seats.filter((seat) => seat.role === 'player').length >= LIMITS.players

/** Swaps the own seat between player and spectator. */
export function swapRole({ self, run }: Pick<RoomContextValue, 'self' | 'run'>): void {
  if (self === undefined) return
  const role = self.role === 'player' ? 'spectator' : 'player'
  void run({ type: 'seat.setRole', payload: { seat: self.index, role } })
}
