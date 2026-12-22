import { LIMITS, type SeatIndex } from '@fpp/room-core/types'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { useRoomContext } from './room-context.tsx'

/**
 * A poke from this seat, for the Votes card and a phone's People sheet. The room takes one effect per seat in 2 s, so
 * after one poke every button rests that long; they rest too while the room is not live.
 */
export function usePoke(): { readonly resting: boolean; readonly poke: (seat: SeatIndex) => void } {
  const { room, state } = useRoomContext()
  const { timers } = useAppEnv().ports
  const [sent, setSent] = useState<{ readonly at: number } | null>(null)
  useEffect(() => {
    if (sent === null) return
    const handle = timers.setTimeout(() => setSent(null), LIMITS.fxIntervalMs)
    return () => timers.clearTimeout(handle)
  }, [sent, timers])
  return {
    resting: sent !== null || state.status !== 'live',
    poke: (seat) => {
      if (room.sendFx({ type: 'seat.poke', payload: { to: seat } })) setSent({ at: timers.now() })
    },
  }
}
