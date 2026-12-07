/**
 * The 10 ms tick of a card landing, where the device has one (Chromium on Android; iOS offers pages none). It is never
 * the only feedback. `false` when nothing vibrated; it never throws.
 */
export function hapticTick(): boolean {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function' &&
      navigator.vibrate(10)
    )
  } catch {
    return false
  }
}
