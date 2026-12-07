import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import { track } from '@fpp/telemetry/browser'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { CopyButton } from 'basalt-ui/ui/copy-button'
import { Input } from 'basalt-ui/ui/input'
import { Share2 } from 'lucide-react'
import { useAppEnv } from '../../app-env.tsx'

/** Umami's `invite_copied`: that a link was copied, never which. */
export const inviteCopied = () => track(UMAMI_EVENT.inviteCopied, { activity: 'poker' })

/** The password of a locked room, large enough to read aloud across a table. */
export function Password(props: { readonly code: string }) {
  const { t } = useLingui()
  return (
    <p className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">{t`Password`}</span>
      <output
        data-testid="access-code"
        className="font-mono text-display font-semibold break-all whitespace-pre-wrap text-foreground select-all"
      >
        {props.code}
      </output>
    </p>
  )
}

/**
 * What is handed to the people who should join: the link with its copy button, the system's share sheet where the
 * device has one, and in a locked room the password.
 */
export function Invitation(props: { readonly link: string; readonly code: string | null }) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { share } = env
  return (
    <div className="flex flex-col gap-3">
      <Input
        data-testid="invite-link"
        aria-label={t`Invite link`}
        readOnly
        value={props.link}
        // On a press, not on focus: the panel focuses this field as it opens, and a selected link shows only its end.
        onClick={(event) => event.currentTarget.select()}
        end={
          <CopyButton
            data-testid="invite-copy"
            value={props.link}
            label={t`invite link`}
            size="sm"
            onCopied={inviteCopied}
          />
        }
      />
      {share === null ? null : (
        <Button
          variant="secondary"
          data-testid="invite-share"
          // The share sheet rejects when the person closes it, which is an answer and no error.
          onClick={() => void share({ url: props.link }).catch(() => {})}
        >
          <Share2 aria-hidden className="size-icon" />
          {t`Share link`}
        </Button>
      )}
      {props.code === null ? null : <Password code={props.code} />}
    </div>
  )
}
