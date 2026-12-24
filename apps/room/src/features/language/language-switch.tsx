import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { NativeSelect } from 'basalt-ui/ui/native-select'
import { LANGUAGE_OPTIONS } from './language-options.ts'

/** The header's switch on the pages outside a room. The languages name themselves, so its name is a screen reader's. */
export function LanguageSwitch(props: {
  readonly language: Language
  readonly onChange: (language: Language) => void
}) {
  const { t } = useLingui()
  return (
    <NativeSelect
      aria-label={t`Language`}
      data-testid="language"
      options={LANGUAGE_OPTIONS}
      value={props.language}
      // The select hands back a string; its options are the languages.
      onValueChange={(next) => props.onChange(next as Language)}
    />
  )
}
