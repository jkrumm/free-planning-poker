import { usePrefs } from '../prefs.ts'

/**
 * Whether this device binds the room's single-character keys (WCAG 2.1.4: a person who speaks to their computer
 * switches them off). Enter, Escape and every chord with a modifier stay bound either way.
 */
export function useShortcuts(): boolean {
  const [{ shortcuts }] = usePrefs()
  return shortcuts
}

/** A chord of one character, which the switch takes away. */
export const isCharacterKey = (chord: string): boolean => chord.length === 1
