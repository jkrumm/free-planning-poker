import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, FormSection, useLocalControl } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { ControlGroup } from 'basalt-ui/ui/control-group'
import { Input } from 'basalt-ui/ui/input'
import { useRoomContext } from '../../shell/room-context.tsx'
import { useNameRule } from '../../shell/name-rule.tsx'
import { useRename } from '../../shell/use-rename.ts'

/**
 * The profile this device keeps: the name, which also renames the seat.
 */
export function ProfileSettings() {
  const { self } = useRoomContext()
  return self === undefined ? null : <Group name={self.name} />
}

function Group(props: { readonly name: string }) {
  const { t } = useLingui()
  const rename = useRename()
  const control = useLocalControl(props.name)
  const [name] = useControl(control)
  const rule = useNameRule('seat', name)
  return (
    <div data-testid="settings-profile">
      <FormSection title={t`Your profile`} description={t`What the others see of you.`}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            rename(name)
          }}
        >
          <FormField
            layout="stack"
            label={t`Name`}
            description={rule.description}
            control={control}
          >
            {(bind) => (
              <ControlGroup fill>
                <Input
                  {...bind}
                  data-testid="profile-name"
                  aria-invalid={rule.invalid}
                  required
                  // oxlint-disable-next-line jsx-a11y/autocomplete-valid -- `nickname` is a WHATWG autofill name the rule's token list lacks
                  autoComplete="nickname"
                />
                <Button
                  type="submit"
                  className="grow-0"
                  data-testid="profile-name-save"
                  disabled={!rule.ok}
                >
                  {t`Save name`}
                </Button>
              </ControlGroup>
            )}
          </FormField>
        </form>
      </FormSection>
    </div>
  )
}
