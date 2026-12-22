const names = new Map<string, Intl.DisplayNames>()

/** The name of an ISO 3166 country in the language of the page, the code where the browser knows none. */
export function countryName(code: string, locale: string): string {
  const known = names.get(locale) ?? new Intl.DisplayNames([locale], { type: 'region' })
  names.set(locale, known)
  try {
    return known.of(code) ?? code
  } catch {
    return code
  }
}
