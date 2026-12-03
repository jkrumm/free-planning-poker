import { LANGUAGES } from '@fpp/i18n'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { isBeta } from './beta.ts'

const BETA = (name: string) => msg`${name} (beta)`

/** Every language in its own name, the ones nobody has read through marked beta. */
export function useLanguageOptions() {
  const { i18n } = useLingui()
  return LANGUAGES.map(({ code, name }) => ({
    value: code,
    label: isBeta(code) ? i18n._(BETA(name)) : name,
  }))
}
