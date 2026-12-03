import type { AppEnv } from '../../app-env.tsx'

/** The room whose invite link the create click copied, until the room has said so. One per app. */
const copied = new WeakMap<AppEnv, string>()

export const noteCopied = (env: AppEnv, slug: string): void => void copied.set(env, slug)

/** True once for the room whose link was copied. */
export function takeCopied(env: AppEnv, slug: string): boolean {
  if (copied.get(env) !== slug) return false
  copied.delete(env)
  return true
}
