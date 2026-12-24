import { useLingui } from '@lingui/react/macro'
import { ConfirmDialog } from 'basalt-ui/ui/confirm-dialog'

/** The question a removal is held for until the kicker confirms (kick-confirm.tsx). */
export function KickDialog(props: {
  readonly open: boolean
  readonly name: string
  readonly onClose: () => void
  readonly onConfirm: () => void
}) {
  const { t } = useLingui()
  const { name } = props
  return (
    <ConfirmDialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
      title={t`Remove ${name} from the room?`}
      description={t`They can take a seat again with the link.`}
      label={t`Remove`}
      cancelLabel={t`Cancel`}
      testIds={{ panel: 'kick-dialog', cancel: 'kick-cancel', confirm: 'kick-confirm' }}
      onConfirm={props.onConfirm}
    />
  )
}
