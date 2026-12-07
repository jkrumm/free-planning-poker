import { type Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { lazy, Suspense } from 'react'
import { useLanguageOptions } from './language-options.ts'

/**
 * basalt-ui's NativeSelect, loaded on its own: it shares its module with Select, which the table's data table pulls
 * in, so a static import here put all of Select into the room's entry (scripts/budget.ts). Delete this seam when
 * basalt-ui ships NativeSelect in a module of its own (basalt-ui Issue 5415).
 */
const NativeSelect = lazy(() =>
  import('basalt-ui/ui/select').then((module) => ({ default: module.NativeSelect })),
)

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
      {(bind) => (
        <Suspense fallback={null}>
          <NativeSelect {...bind} data-testid="language" options={options} />
        </Suspense>
      )}
    </FormField>
  )
}
