import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { AlertDialog, AlertDialogContent, DialogClose } from 'basalt-ui/ui/dialog'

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
    <AlertDialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
    >
      <AlertDialogContent title={t`Remove ${name} from the room?`} data-testid="kick-dialog">
        <p>{t`They can take a seat again with the link.`}</p>
        <DialogClose render={<Button data-testid="kick-cancel" />}>{t`Cancel`}</DialogClose>
        <DialogClose
          render={<Button variant="primary" data-testid="kick-confirm" onClick={props.onConfirm} />}
        >
          {t`Remove`}
        </DialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
