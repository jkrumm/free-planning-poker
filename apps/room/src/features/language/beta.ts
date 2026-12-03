import type { Language } from '@fpp/i18n'

/**
 * The languages somebody who speaks them has read through. Every other one is marked beta in the switch, also once its
 * catalogue is complete: `LANGUAGES[].complete` is what the message check enforces, not who has read it.
 */
const READ: readonly Language[] = ['en', 'de']

export const isBeta = (language: Language): boolean => !READ.includes(language)

/**
 * Where a wrong word is corrected: the public repository's catalogues, one directory per part of the app, each with
 * one file per language.
 */
export const CATALOGUES =
  'https://github.com/jkrumm/free-planning-poker/tree/master/packages/i18n/locales'
