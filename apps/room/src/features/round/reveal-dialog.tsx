import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { AlertDialog, AlertDialogContent, DialogClose } from 'basalt-ui/ui/dialog'

/** The question a reveal is held for while somebody is still thinking (reveal-confirm.tsx). */
export function RevealDialog(props: {
  readonly open: boolean
  readonly thinking: number
  readonly onClose: () => void
  readonly onConfirm: () => void
}) {
  const { t } = useLingui()
  const { thinking } = props
  const title =
    thinking === 0
      ? t`Everyone has voted. Reveal the cards?`
      : plural(thinking, {
          one: '# still thinking. Reveal anyway?',
          other: '# still thinking. Reveal anyway?',
        })
  return (
    <AlertDialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
    >
      <AlertDialogContent title={title} data-testid="confirm-reveal">
        <DialogClose render={<Button data-testid="reveal-cancel" />}>{t`Keep voting`}</DialogClose>
        <DialogClose
          render={
            <Button variant="primary" data-testid="reveal-confirm" onClick={props.onConfirm} />
          }
        >
          {t`Reveal anyway`}
        </DialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
