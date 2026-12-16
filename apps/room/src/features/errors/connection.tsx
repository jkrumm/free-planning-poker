import { useEffect, useRef } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

/** Records each change of the room connection's state; it draws nothing. */
export function ConnectionRecorder() {
  const { telemetry } = useAppEnv()
  const { state, view } = useRoomContext()
  const { status, closeCode, pending } = state
  const seat = view?.self
  const seen = useRef(status)
  useEffect(() => {
    const from = seen.current
    if (from === status) return
    seen.current = status
    // The last command sent and not answered: the change joins its span.
    const traceId = pending.at(-1)?.traceparent.split('-')[1]
    telemetry.connection({ from, to: status, closeCode, seat, traceId })
  }, [telemetry, status, closeCode, seat, pending])
  return null
}
