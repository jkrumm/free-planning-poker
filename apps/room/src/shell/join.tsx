import { cleanSeatName, parseSeatName } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Input } from 'basalt-ui/ui/input'
import { useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { BarFrame } from './bar.tsx'
import { useNameRule } from './name-rule.tsx'

/**
 * A device without a name (docs/v9/UX.md, Joining by link): one field over the room's frame, focused and prefilled with
 * a suggestion; Enter takes the seat. A name that matches a seat the room lost takes that seat back (the server's rule,
 * docs/v9/ARCHITECTURE.md, Room model), so nothing here looks for one.
 */
export function JoinScreen(props: {
  readonly slug: string
  readonly onJoin: (name: string) => void
}) {
  const env = useAppEnv()
  const { t } = useLingui()
  const [number] = useState(() => 10 + Math.floor(env.ports.random() * 90))
  // The suggestion is held to the rule too: a translation that broke it (a bracket, a long word) would offer a name the room refuses.
  const nameControl = useLocalControl(() => cleanSeatName(t`Guest ${number}`))
  const [name] = useControl(nameControl)
  const rule = useNameRule('seat', name)
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <BarFrame title={props.slug} />
      <main className="flex flex-1 justify-center p-4">
        <div className="flex min-h-96 w-full items-center justify-center">
          {/* The wrapper has no height of its own: a card alone in the centred box would fill it (basalt-ui's Card). */}
          <div className="w-full max-w-sm">
            <Card>
              <CardBand title={t`Join the room`} />
              <form
                className="flex flex-col gap-4 px-4 pb-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  const joined = parseSeatName(name)
                  if (joined !== undefined) props.onJoin(joined)
                }}
              >
                <FormField
                  label={t`Your name`}
                  description={rule.description}
                  control={nameControl}
                >
                  {(bind) => (
                    <Input
                      {...bind}
                      data-testid="name-input"
                      aria-invalid={rule.invalid}
                      required
                      // oxlint-disable-next-line jsx-a11y/autocomplete-valid -- `nickname` is a WHATWG autofill name the rule's token list lacks
                      autoComplete="nickname"
                      // oxlint-disable-next-line jsx-a11y/no-autofocus -- the name is the one thing this screen asks for
                      autoFocus
                      onFocus={(event) => event.currentTarget.select()}
                    />
                  )}
                </FormField>
                <Button type="submit" variant="primary" data-testid="join-room" disabled={!rule.ok}>
                  {t`Take a seat`}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
