import { LANGUAGES } from '@fpp/i18n'

/** Every language in its own name. */
export const LANGUAGE_OPTIONS = LANGUAGES.map(({ code, name }) => ({ value: code, label: name }))
