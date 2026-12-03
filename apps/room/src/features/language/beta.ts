import type { Language } from '@fpp/i18n'

/**
 * The languages somebody who speaks them has read through. Every other one is marked beta in the switch, also once its
 * catalogue is complete: `LANGUAGES[].complete` is what the message check enforces, not who has read it.
 */
const READ: readonly Language[] = ['en', 'de']

export const isBeta = (language: Language): boolean => !READ.includes(language)

/** The public repository's catalogue files, one per language, where a wrong word is corrected. */
const CATALOGUES =
  'https://github.com/jkrumm/free-planning-poker/blob/master/packages/i18n/locales/app'

export const catalogueOf = (language: Language): string => `${CATALOGUES}/${language}.po`
