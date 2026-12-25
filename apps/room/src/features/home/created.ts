import type { AppEnv } from '../../app-env.tsx'

/** The room whose invite link a press copied, until the room has said so. One per app. */
const copied = new WeakMap<AppEnv, string>()

export const noteCopied = (env: AppEnv, slug: string): void => void copied.set(env, slug)

/** True once for the room whose link was copied. */
export function takeCopied(env: AppEnv, slug: string): boolean {
  if (copied.get(env) !== slug) return false
  copied.delete(env)
  return true
}

/** A room made at an address this device remembers is another room: what it kept of the one before goes. */
export function forgetAddress(env: AppEnv, slug: string): void {
  env.store.recent.remove(slug)
  env.store.seat.clear(slug)
}

/** The room this page made last: its maker is the first one there, and the press on "Take a seat" copies its link. */
const made = new WeakMap<AppEnv, string>()

export const noteMade = (env: AppEnv, slug: string): void => void made.set(env, slug)

export const isMade = (env: AppEnv, slug: string): boolean => made.get(env) === slug
