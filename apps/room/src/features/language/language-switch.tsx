import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { NativeSelect } from 'basalt-ui/ui/native-select'
import { useLanguageOptions } from './language-options.ts'

/** The header's switch on the pages outside a room. */
export function LanguageSwitch(props: {
  readonly language: Language
  readonly onChange: (language: Language) => void
}) {
  const { t } = useLingui()
  const options = useLanguageOptions()
  const pick = (next: string) => props.onChange(next as Language)
  return (
    <FormField label={t`Language`} control={{ useValue: () => [props.language as string, pick] }}>
      {(bind) => <NativeSelect {...bind} data-testid="language" options={options} />}
    </FormField>
  )
}
