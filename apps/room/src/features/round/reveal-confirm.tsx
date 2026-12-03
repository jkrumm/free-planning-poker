import type { RoundView } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { AlertDialog, AlertDialogContent, DialogClose } from 'basalt-ui/ui/dialog'
import { useEffect, useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * A reveal while an active player is still thinking is asked about first, whichever way it came: the button, Enter,
 * the palette or the table (a gate in front of the room's `run`).
 */
export function RevealConfirm(props: { readonly round: RoundView; readonly thinking: number }) {
  const { t } = useLingui()
  const { addGate } = useRoomContext()
  const { thinking } = props
  const { id, state } = props.round
  const [held, setHeld] = useState<{
    readonly round: string
    readonly send: () => Promise<void>
  } | null>(null)
  useEffect(
    () =>
      addGate((command, send) => {
        if (command.type !== 'poker.reveal' || command.payload.round !== id) return false
        if (state !== 'voting' || thinking === 0) return false
        setHeld({ round: id, send })
        return true
      }),
    [addGate, id, state, thinking],
  )
  // A round that moved on or was revealed meanwhile takes the question with it.
  const open = held !== null && held.round === id && state === 'voting'
  const title =
    thinking === 0
      ? t`Everyone has voted. Reveal the cards?`
      : plural(thinking, {
          one: '# still thinking. Reveal anyway?',
          other: '# still thinking. Reveal anyway?',
        })
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setHeld(null)
      }}
    >
      <AlertDialogContent title={title} data-testid="confirm-reveal">
        <DialogClose render={<Button data-testid="reveal-cancel" />}>{t`Keep voting`}</DialogClose>
        <DialogClose
          render={
            <Button
              variant="primary"
              data-testid="reveal-confirm"
              onClick={() => void held?.send()}
            />
          }
        >
          {t`Reveal anyway`}
        </DialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
