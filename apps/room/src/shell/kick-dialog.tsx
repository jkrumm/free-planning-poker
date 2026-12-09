import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { AlertDialog, AlertDialogContent, DialogClose } from 'basalt-ui/ui/dialog'
import { useRef } from 'react'

/** The question a removal is held for until the kicker confirms (kick-confirm.tsx). */
export function KickDialog(props: {
  readonly open: boolean
  readonly name: string
  readonly onClose: () => void
  readonly onConfirm: () => void
}) {
  const { t } = useLingui()
  const { name } = props
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
    >
      {/* The focus starts on Cancel, so a stray Enter keeps the seat. */}
      <AlertDialogContent
        title={t`Remove ${name} from the room?`}
        description={t`They can take a seat again with the link.`}
        initialFocus={cancel}
        data-testid="kick-dialog"
      >
        <DialogClose
          render={<Button ref={cancel} data-testid="kick-cancel" />}
        >{t`Cancel`}</DialogClose>
        <DialogClose
          render={<Button variant="danger" data-testid="kick-confirm" onClick={props.onConfirm} />}
        >
          {t`Remove`}
        </DialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
