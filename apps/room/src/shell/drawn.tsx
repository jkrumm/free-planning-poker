import { useEffect, useRef } from 'react'
import { useRoomContext } from './room-context.tsx'

/**
 * Says that the content is on screen: from then on the shell mounts and fetches what does not belong to the first seat
 * (deferred.tsx). It stands beside a lazy component in that component's Suspense boundary.
 */
export function Drawn() {
  const { contentDrawn } = useRoomContext()
  const told = useRef(false)
  useEffect(() => {
    if (told.current) return
    told.current = true
    contentDrawn()
  }, [contentDrawn])
  return null
}
