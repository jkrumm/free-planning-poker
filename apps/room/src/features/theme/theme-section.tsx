import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { Segmented } from 'basalt-ui/ui/segmented'
import { useAppEnv } from '../../app-env.tsx'
import { prefField } from '../settings/prefs-fields.ts'

/** Light, dark or the system's, kept in the device's preferences (`prefs.theme`) and applied by basalt-ui's provider. */
export function ThemeSection() {
  const env = useAppEnv()
  const { t } = useLingui()
  return (
    <FormField label={t`Colour scheme`} control={prefField(env.store, 'theme')}>
      {(bind) => (
        <Segmented
          {...bind}
          data-testid="theme"
          options={[
            { value: 'system', label: t`System` },
            { value: 'light', label: t`Light` },
            { value: 'dark', label: t`Dark` },
          ]}
        />
      )}
    </FormField>
  )
}
