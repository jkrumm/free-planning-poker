import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { type CreateFailure, createRoom } from '../home/create-room.ts'
import { noteMade } from '../home/created.ts'

/** The word in a room's place that asks for a new one: `/room/new`. */
export const NEW = 'new'

/**
 * `/room/new`: creates a room and replaces its own address with the room's, so Back does not create another. The page
 * stays the same one through it (routes/room.$slug.tsx): a name being typed is neither lost nor left.
 */
export function useNewRoom(slug: string, onMade: (slug: string) => void) {
  const env = useAppEnv()
  const navigate = useNavigate()
  const making = slug === NEW
  const [failed, setFailed] = useState<CreateFailure | null>(null)
  const [attempt, setAttempt] = useState(0)
  const started = useRef(-1)
  const made = useRef(onMade)
  useEffect(() => {
    made.current = onMade
  })
  // A person who has left the page meanwhile is not pulled into the room.
  const here = useRef(false)
  useEffect(() => {
    here.current = making
    return () => {
      here.current = false
    }
  }, [making])

  useEffect(() => {
    if (!making) {
      started.current = -1
      return
    }
    // One request per attempt, whatever the development double mount does.
    if (started.current === attempt) return
    started.current = attempt
    void (async () => {
      const result = await createRoom(env)
      if (!here.current) return
      if (typeof result === 'string') return setFailed(result)
      noteMade(env, result.slug)
      made.current(result.slug)
      void navigate({ to: '/room/$slug', params: { slug: result.slug }, replace: true })
    })()
  }, [making, attempt, env, navigate])

  return {
    making,
    /** Why there is no room, once one could not be made. */
    failed: making ? failed : null,
    retry: () => {
      setFailed(null)
      setAttempt((current) => current + 1)
    },
  }
}
