import type { RoundView } from '@fpp/room-core/types'
import { useEffect, useState } from 'react'
import { deferred } from '../../shell/deferred.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

// The dock is part of the first seat; the question it may ask is not.
const RevealDialog = deferred(() => import('./reveal-dialog.tsx'), 'RevealDialog')

/**
 * A reveal while an active player is still thinking is asked about first, whichever way it came: the button, Enter,
 * the palette or the table (a gate in front of the room's `run`).
 */
export function RevealConfirm(props: { readonly round: RoundView; readonly thinking: number }) {
  const { addGate, drawn } = useRoomContext()
  const { thinking } = props
  const { id, state } = props.round
  const [held, setHeld] = useState<{
    readonly round: string
    readonly send: () => Promise<void>
  } | null>(null)
  useEffect(
    () =>
      addGate((command, send) => {
        if (command.type !== 'poker.reveal' || command.payload.round !== id) return false
        if (state !== 'voting' || thinking === 0) return false
        setHeld({ round: id, send })
        return true
      }),
    [addGate, id, state, thinking],
  )
  // A round that moved on or was revealed meanwhile takes the question with it.
  const open = held !== null && held.round === id && state === 'voting'
  if (!drawn && held === null) return null
  return (
    <RevealDialog
      open={open}
      thinking={thinking}
      onClose={() => setHeld(null)}
      onConfirm={() => void held?.send()}
    />
  )
}
