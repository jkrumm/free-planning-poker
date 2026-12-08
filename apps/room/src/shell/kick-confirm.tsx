import type { SeatIndex } from '@fpp/room-core/types'
import { useEffect, useState } from 'react'
import { deferred } from './deferred.tsx'
import { useRoomContext } from './room-context.tsx'

// The question is a part of its own, drawn once the table is (deferred.tsx).
const KickDialog = deferred(() => import('./kick-dialog.tsx'), 'KickDialog')

/**
 * Removing another seat asks the remover first, whichever way it came: the people list, the table's menu or the palette
 * (a gate in front of the room's `run`). The removed person is not asked, and may take a seat again.
 */
export function KickConfirm() {
  const { addGate, drawn, view } = useRoomContext()
  const [held, setHeld] = useState<{
    readonly seat: SeatIndex
    readonly name: string
    readonly send: () => Promise<void>
  } | null>(null)
  useEffect(
    () =>
      addGate((command, send) => {
        if (command.type !== 'seat.kick') return false
        const { seat } = command.payload
        const target = view?.seats.find((candidate) => candidate.index === seat)
        if (target === undefined || seat === view?.self) return false
        setHeld({ seat, name: target.name, send })
        return true
      }),
    [addGate, view],
  )
  // A seat that left meanwhile takes the question with it.
  const open =
    held !== null && view?.seats.some((candidate) => candidate.index === held.seat) === true
  if (!drawn && held === null) return null
  return (
    <KickDialog
      open={open}
      name={held?.name ?? ''}
      onClose={() => setHeld(null)}
      onConfirm={() => void held?.send()}
    />
  )
}
