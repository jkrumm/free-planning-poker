import { PROTOCOL_VERSION } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Textarea } from 'basalt-ui/ui/textarea'
import { useState } from 'react'
import { type AppEnv, useAppEnv } from '../../app-env.tsx'

/** The API's limits in characters (apps/api/src/http/messages.ts, FEEDBACK_LIMITS). */
const TITLE_MAX = 200
const TEXT_MAX = 2000
/** The route a message is about: a fixed path. The room's address and its display names never leave the seat. */
const ROUTE = '/room'
/** The build the message came from; the room carries its protocol version and no other build identity. */
const VERSION = `protocol ${PROTOCOL_VERSION}`

type Outcome = 'untitled' | 'sent' | 'invalid' | 'busy' | 'unavailable' | 'failed' | null

/** The API's status as the panel's outcome: 400 a field over its limit, 429 the window, 403 and 503 a server that cannot take it. */
function outcomeOf(status: number): Outcome {
  if (status === 200) return 'sent'
  if (status === 400) return 'invalid'
  if (status === 429) return 'busy'
  if (status === 403 || status === 503) return 'unavailable'
  return 'failed'
}

async function deliver(env: AppEnv, message: { readonly title: string; readonly text: string }) {
  const response = await env.fetch(`${env.origin}/api/feedback`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: message.title,
      ...(message.text === '' ? {} : { text: message.text }),
      version: VERSION,
      route: ROUTE,
    }),
  })
  return outcomeOf(response.status)
}

/**
 * The feedback form: a short title and optional details, sent to the factory's door. A refused send keeps the text;
 * a sent one shows the thank-you line in place of the form, and the form starts empty again after it.
 */
export function FeedbackPanel() {
  const { t } = useLingui()
  const [sent, setSent] = useState(false)
  if (sent) {
    return (
      <div className="flex flex-col gap-3">
        <output data-testid="feedback-sent">{t`Thank you. Your feedback was sent.`}</output>
        <Button variant="secondary" data-testid="feedback-again" onClick={() => setSent(false)}>
          {t`Send more feedback`}
        </Button>
      </div>
    )
  }
  return <Compose onSent={() => setSent(true)} />
}

function Compose(props: { readonly onSent: () => void }) {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const titleControl = useLocalControl('')
  const textControl = useLocalControl('')
  const [title] = useControl(titleControl)
  const [text] = useControl(textControl)
  const [sending, setSending] = useState(false)
  const [outcome, setOutcome] = useState<Outcome>(null)

  const send = async () => {
    const trimmed = title.trim()
    if (trimmed === '') {
      setOutcome('untitled')
      return
    }
    setSending(true)
    setOutcome(null)
    const result = await deliver(env, { title: trimmed, text: text.trim() }).catch(
      (): Outcome => 'failed',
    )
    setSending(false)
    if (result === 'sent') props.onSent()
    else setOutcome(result)
  }

  const refusal =
    outcome === 'untitled'
      ? t`Add a title for your feedback.`
      : outcome === 'invalid'
        ? t`The title or the details are too long. Shorten them and send again.`
        : outcome === 'busy'
          ? t`Too many messages came from this device in a short time. Wait a few minutes and send again.`
          : outcome === 'unavailable'
            ? t`Feedback cannot be sent from this server right now. Try again later.`
            : t`The message could not be delivered. Your text is still here; send it again.`

  return (
    <form
      data-testid="feedback-form"
      className="flex flex-col gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <FormField label={t`Title`} control={titleControl}>
        {(bind) => (
          <Input
            {...bind}
            data-testid="feedback-title"
            maxLength={TITLE_MAX}
            autoComplete="off"
            placeholder={t`One line summary`}
          />
        )}
      </FormField>
      <FormField label={t`Details (optional)`} control={textControl}>
        {(bind) => <Textarea {...bind} data-testid="feedback-text" rows={4} maxLength={TEXT_MAX} />}
      </FormField>
      <p data-testid="feedback-count" className="text-sm text-muted-foreground">
        {t`${i18n.number(text.length)} of ${i18n.number(TEXT_MAX)} characters`}
      </p>
      {outcome === null ? null : (
        <Alert tone="warn" data-testid="feedback-refused" data-outcome={outcome}>
          {refusal}
        </Alert>
      )}
      <Button type="submit" variant="primary" loading={sending} data-testid="feedback-send">
        {t`Send feedback`}
      </Button>
    </form>
  )
}
