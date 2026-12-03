import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormActionRow, FormField, FormSection, useLocalControl } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { ControlGroup } from 'basalt-ui/ui/control-group'
import { Input } from 'basalt-ui/ui/input'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { AvatarPicture } from './avatar-picture.tsx'

/**
 * The profile this device keeps: the name, which also renames the seat, and the seed of the avatar. A seat's avatar is
 * set when it is minted (`hello`, `seat.join`) and no command changes it, so a new one applies from the next join.
 */
export function ProfileSettings() {
  const { self } = useRoomContext()
  return self === undefined ? null : <Group name={self.name} avatar={self.avatar} />
}

function Group(props: { readonly name: string; readonly avatar: string }) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { run } = useRoomContext()
  const control = useLocalControl(props.name)
  const [name] = useControl(control)
  const [seed, setSeed] = useState(() => env.store.profile.get()?.avatar ?? props.avatar)
  const remember = (change: { readonly name?: string; readonly avatar?: string }) =>
    env.store.profile.set({
      ...(env.store.profile.get() ?? { name: props.name, avatar: props.avatar }),
      ...change,
    })
  return (
    <div data-testid="settings-profile">
      <FormSection title={t`Your profile`} description={t`What the others see of you.`}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const trimmed = name.trim()
            if (trimmed === '') return
            remember({ name: trimmed })
            void run({ type: 'seat.rename', payload: { name: trimmed } })
          }}
        >
          <FormField layout="stack" label={t`Name`} control={control}>
            {(bind) => (
              <ControlGroup fill>
                <Input
                  {...bind}
                  data-testid="profile-name"
                  maxLength={32}
                  required
                  // oxlint-disable-next-line jsx-a11y/autocomplete-valid -- `nickname` is a WHATWG autofill name the rule's token list lacks
                  autoComplete="nickname"
                />
                <Button type="submit" className="grow-0" data-testid="profile-name-save">
                  {t`Save name`}
                </Button>
              </ControlGroup>
            )}
          </FormField>
        </form>
        <FormActionRow
          label={t`Avatar`}
          description={t`A new avatar applies from your next join.`}
          action={
            <div className="flex items-center gap-3">
              <AvatarPicture seed={seed} label={t`Your avatar`} />
              <Button
                data-testid="avatar-reroll"
                onClick={() => {
                  const next = env.newAvatar()
                  remember({ avatar: next })
                  setSeed(next)
                }}
              >
                {t`New avatar`}
              </Button>
            </div>
          }
        />
      </FormSection>
    </div>
  )
}
