import { DEFAULT_PREFS } from '@fpp/room-client'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { Switch } from 'basalt-ui/ui/switch'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { prefField } from './prefs-fields.ts'

/** The one preference of this device a meeting changes: sound. Calm mode silences it. */
export function DeviceSettings() {
  const { store } = useAppEnv()
  const { t } = useLingui()
  const [calm] = useControl(prefField(store, 'calm'))
  return (
    <FormField
      layout="row"
      label={t`Sound`}
      description={calm ? t`Silent while calm mode is on.` : t`Sound starts after your first tap.`}
      disabled={calm}
      control={prefField(store, 'sound')}
    >
      {(bind) => <Switch {...bind} data-testid="pref-sound" />}
    </FormField>
  )
}

/** The rest that stays on this device: calm mode, haptics, the join and leave notices, and the way back to a new device. */
export function DeviceMoreSettings() {
  const { store } = useAppEnv()
  const { t } = useLingui()
  const [asking, setAsking] = useState(false)
  const reset = () => {
    const { sound, haptics, notices, shortcuts } = DEFAULT_PREFS
    writePrefs(store, { sound, calm: DEFAULT_PREFS.calm, haptics, notices, shortcuts })
    setAsking(false)
  }
  return (
    <>
      <FormField
        layout="row"
        label={t`Calm mode`}
        description={t`No reactions, no confetti, no sound, and no movement.`}
        control={prefField(store, 'calm')}
      >
        {(bind) => <Switch {...bind} data-testid="pref-calm" />}
      </FormField>
      <FormField
        layout="row"
        label={t`Vibration`}
        description={t`A short tick when your card lands. Not on iPhone.`}
        control={prefField(store, 'haptics')}
      >
        {(bind) => <Switch {...bind} data-testid="pref-haptics" />}
      </FormField>
      <FormField
        layout="row"
        label={t`Join and leave notices`}
        control={prefField(store, 'notices')}
      >
        {(bind) => <Switch {...bind} data-testid="pref-notices" />}
      </FormField>
      <FormField
        layout="row"
        label={t`Keyboard shortcuts`}
        description={t`Single keys such as R and N. Cmd+K, Enter and Escape always work.`}
        control={prefField(store, 'shortcuts')}
      >
        {(bind) => <Switch {...bind} data-testid="pref-shortcuts" />}
      </FormField>
      {asking ? (
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground" data-testid="pref-reset-ask">
            {t`Reset this device's settings to their defaults? The room's settings stay.`}
          </p>
          <div className="flex gap-2">
            <Button variant="danger" data-testid="pref-reset-confirm" onClick={reset}>
              {t`Reset`}
            </Button>
            <Button
              variant="secondary"
              data-testid="pref-reset-cancel"
              onClick={() => setAsking(false)}
            >
              {t`Cancel`}
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" data-testid="pref-reset" onClick={() => setAsking(true)}>
          {t`Reset to defaults`}
        </Button>
      )}
    </>
  )
}
