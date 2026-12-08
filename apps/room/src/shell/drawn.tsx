import { useEffect, useRef } from 'react'
import { useRoomContext } from './room-context.tsx'

/**
 * Says that the content is on screen: from then on the shell mounts and fetches what does not belong to the first seat
 * (deferred.tsx).
 */
export function useDrawn(): void {
  const { contentDrawn } = useRoomContext()
  const told = useRef(false)
  useEffect(() => {
    if (told.current) return
    told.current = true
    contentDrawn()
  }, [contentDrawn])
}

/** The same, for what stands beside a lazy component in its Suspense boundary. */
export function Drawn() {
  useDrawn()
  return null
}
