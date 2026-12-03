import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { useField } from './use-field.ts'

/** The longest display name `room.setTitle` takes (docs/v9/protocol.md). */
const DISPLAY_NAME_MAX = 60

/**
 * The room's display name, which the bar and the browser's tab show. A change by another seat takes the field over only
 * while nothing else has been typed into it.
 */
export function DisplayName(props: { readonly current: string }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { value: typed, set, field } = useField(props.current)
  const [shown, setShown] = useState(props.current)
  if (shown !== props.current) {
    setShown(props.current)
    if (typed === shown) set(props.current)
  }
  return (
    <form
      className="flex flex-col gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const name = typed.trim()
        if (name !== '') void run({ type: 'room.setTitle', payload: { name } })
      }}
    >
      <FormField
        label={t`Display name`}
        description={t`Shown above the table and in the browser tab.`}
        field={field}
      >
        {(bind) => (
          <Input
            {...bind}
            data-testid="room-title"
            autoComplete="off"
            maxLength={DISPLAY_NAME_MAX}
          />
        )}
      </FormField>
      <Button type="submit" variant="secondary" data-testid="room-title-save">
        {t`Save display name`}
      </Button>
    </form>
  )
}
