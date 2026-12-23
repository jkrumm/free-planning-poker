import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { NativeSelect } from 'basalt-ui/ui/native-select'
import { LANGUAGE_OPTIONS } from './language-options.ts'

/** The header's switch on the pages outside a room. The languages name themselves, so its label is a screen reader's. */
export function LanguageSwitch(props: {
  readonly language: Language
  readonly onChange: (language: Language) => void
}) {
  const { t } = useLingui()
  return (
    <FormField
      label={t`Language`}
      labelHidden
      field={{
        state: { value: props.language, meta: { errors: [] } },
        handleChange: props.onChange,
        handleBlur: () => {},
      }}
    >
      {(bind) => (
        <NativeSelect
          {...bind}
          onValueChange={(next) => bind.onValueChange(next as Language)}
          data-testid="language"
          options={LANGUAGE_OPTIONS}
        />
      )}
    </FormField>
  )
}
