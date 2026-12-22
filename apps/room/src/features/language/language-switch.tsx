import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { NativeSelect } from 'basalt-ui/ui/native-select'
import { useLanguageOptions } from './language-options.ts'

/** The header's switch on the pages outside a room. The languages name themselves, so its label is a screen reader's. */
export function LanguageSwitch(props: {
  readonly language: Language
  readonly onChange: (language: Language) => void
}) {
  const { t } = useLingui()
  const options = useLanguageOptions()
  return (
    // oxlint-disable-next-line basalt/control-home -- FormField keeps its label's row, and ControlHome adds 27 kB to the entry; upstream:issue_9405
    <NativeSelect
      aria-label={t`Language`}
      value={props.language}
      onValueChange={(next) => props.onChange(next as Language)}
      data-testid="language"
      options={options}
    />
  )
}
