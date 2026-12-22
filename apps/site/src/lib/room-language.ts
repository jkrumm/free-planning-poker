/**
 * What a translated page leaves in the room's preferences (`fpp:v9:prefs`, packages/room-client/src/storage.ts) when
 * a visitor goes into the room, so the room speaks the page's language. Pure: the stored text arrives as an argument.
 * The site may not import the room client (boundaries.toml), so e2e/site/language.e2e.ts proves the room reads it.
 */
export const PREFS_KEY = 'fpp:v9:prefs'
/** The room client's current schema of `prefs`. */
const PREFS_SCHEMA = 5

/** The value to store, or undefined to leave the device as it is: a language already stored, or a value not readable here. */
export function prefsWithLanguage(input: {
  readonly stored: string | null
  readonly language: string
  /** v1's `isPlaySound`: the room adopts it only while there are no preferences, so a new value has to carry it. */
  readonly v1Sound: string | null
}): string | undefined {
  const { stored, language, v1Sound } = input
  if (stored === null)
    return JSON.stringify({
      v: PREFS_SCHEMA,
      language,
      ...(v1Sound === 'false' ? { sound: false } : {}),
    })
  try {
    const prefs: unknown = JSON.parse(stored)
    if (typeof prefs !== 'object' || prefs === null || !('v' in prefs)) return undefined
    if (typeof prefs.v !== 'number' || ('language' in prefs && typeof prefs.language === 'string'))
      return undefined
    return JSON.stringify({ ...prefs, language })
  } catch {
    return undefined
  }
}
