import { useEffect, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { useRoomContext } from './room-context.tsx'

/** The room's clock, which is the server's: the device's plus the offset the last welcome gave, read again every `everyMs` and left alone while that is `null`, so a quiet part renders nothing. */
export function useRoomClock(everyMs: number | null): number {
  // The compiler would cache `timers.now()` on what it reads and keep the time of the first render (use-room-clock.test.ts).
  'use no memo'
  const { timers } = useAppEnv().ports
  const { clockOffset } = useRoomContext().state
  const [now, setNow] = useState(() => timers.now())
  useEffect(() => {
    if (everyMs === null) return
    let handle: unknown
    const tick = () => {
      setNow(timers.now())
      handle = timers.setTimeout(tick, everyMs)
    }
    tick()
    return () => timers.clearTimeout(handle)
  }, [everyMs, timers])
  // The tick's state lags by up to one tick, and by the whole quiet time on the render that starts counting: never older
  // than the clock.
  return (everyMs === null ? timers.now() : Math.max(now, timers.now())) + clockOffset
}
