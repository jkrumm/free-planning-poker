import { useEffect, useRef } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

/** Records each change of the room connection's state; it draws nothing. */
export function ConnectionRecorder() {
  const { telemetry } = useAppEnv()
  const { state, view } = useRoomContext()
  const { status, closeCode, build } = state
  const seat = view?.self
  const seen = useRef(status)
  useEffect(() => {
    const from = seen.current
    if (from === status) return
    seen.current = status
    telemetry.connection({ from, to: status, closeCode, build, seat })
  }, [telemetry, status, closeCode, build, seat])
  return null
}
