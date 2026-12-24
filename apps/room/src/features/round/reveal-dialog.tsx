import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { ConfirmDialog } from 'basalt-ui/ui/confirm-dialog'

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
    <ConfirmDialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
      title={title}
      label={t`Reveal anyway`}
      cancelLabel={t`Keep voting`}
      testIds={{ panel: 'confirm-reveal', cancel: 'reveal-cancel', confirm: 'reveal-confirm' }}
      destructive={false}
      onConfirm={props.onConfirm}
    />
  )
}
