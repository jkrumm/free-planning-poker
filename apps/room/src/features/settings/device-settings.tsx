import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, FormSection } from 'basalt-ui/controls'
import { Segmented } from 'basalt-ui/ui/segmented'
import { Switch } from 'basalt-ui/ui/switch'
import { useAppEnv } from '../../app-env.tsx'
import { prefField } from './prefs-fields.ts'

/** What stays on this device: sound, calm mode, haptics, the join and leave notices and how the table is laid out. */
export function DeviceSettings() {
  const { store } = useAppEnv()
  const { t } = useLingui()
  const [calm] = useControl(prefField(store, 'calm'))
  return (
    <div data-testid="settings-device">
      <FormSection title={t`This device`} description={t`Only for you, on this device.`}>
        <FormField
          label={t`Calm mode`}
          description={t`No reactions, no confetti, no sound, and no movement.`}
          control={prefField(store, 'calm')}
        >
          {(bind) => <Switch {...bind} data-testid="pref-calm" />}
        </FormField>
        <FormField
          label={t`Sound`}
          {...(calm ? { description: t`Silent while calm mode is on.` } : {})}
          disabled={calm}
          control={prefField(store, 'sound')}
        >
          {(bind) => <Switch {...bind} data-testid="pref-sound" />}
        </FormField>
        <FormField
          label={t`Vibration`}
          description={t`A short tick when your card lands. Not on iPhone.`}
          control={prefField(store, 'haptics')}
        >
          {(bind) => <Switch {...bind} data-testid="pref-haptics" />}
        </FormField>
        <FormField label={t`Join and leave notices`} control={prefField(store, 'notices')}>
          {(bind) => <Switch {...bind} data-testid="pref-notices" />}
        </FormField>
        <FormField layout="stack" label={t`View`} control={prefField(store, 'view')}>
          {(bind) => (
            // The wrapper carries the test id: Segmented drops attributes it does not name.
            <div data-testid="pref-view">
              <Segmented
                {...bind}
                fill
                options={[
                  { value: 'auto', label: t`Automatic` },
                  { value: 'table', label: t`Table` },
                  { value: 'grid', label: t`Grid` },
                ]}
              />
            </div>
          )}
        </FormField>
      </FormSection>
    </div>
  )
}
