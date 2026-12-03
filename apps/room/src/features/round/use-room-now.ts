import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'

/** The room's clock, read again every `everyMs`; left alone while that is `null`. */
export function useRoomNow(everyMs: number | null): number {
  const { timers } = useAppEnv().ports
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
  return now
}
