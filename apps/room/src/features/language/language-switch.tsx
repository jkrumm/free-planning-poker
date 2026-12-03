import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { useLanguageOptions } from './language-options.ts'

/** The header's switch on the pages outside a room, plain until v9-room-home draws them. */
export function LanguageSwitch(props: {
  readonly language: Language
  readonly onChange: (language: Language) => void
}) {
  const { t } = useLingui()
  const options = useLanguageOptions()
  return (
    <label>
      {t`Language`}
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
      <select
        data-testid="language"
        value={props.language}
        onChange={(event) => props.onChange(event.currentTarget.value as Language)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
