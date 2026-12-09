/**
 * The 10 ms tick of a card landing, where the device has one (Chromium on Android; iOS Safari has no Vibration API, and its switch tick answers a finger only, see docs/v9/evidence/room-verdict-2.md). It is never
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
