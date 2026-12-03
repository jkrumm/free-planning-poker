import type { AppEnv } from '../../app-env.tsx'
import { type Attempts, NO_ATTEMPTS } from './attempts.ts'

/**
 * The refusals of each room, kept for the page's life: the locked screen is gone while the client connects, and what
 * it counted must not go with it.
 */
const memory = new WeakMap<AppEnv, Map<string, ReturnType<typeof create>>>()

function create() {
  let attempts: Attempts = NO_ATTEMPTS
  const listeners = new Set<() => void>()
  return {
    read: () => attempts,
    write: (next: Attempts) => {
      attempts = next
      for (const listener of listeners) listener()
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

export function refusalsOf(env: AppEnv, slug: string) {
  const rooms = memory.get(env) ?? new Map<string, ReturnType<typeof create>>()
  memory.set(env, rooms)
  const found = rooms.get(slug) ?? create()
  rooms.set(slug, found)
  return found
}
