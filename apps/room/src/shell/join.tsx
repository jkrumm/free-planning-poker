import { cleanSeatName, parseSeatName } from '@fpp/room-core/types'
import { SmallTable } from '@fpp/table/small'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { cn } from 'basalt-ui/core/cn'
import { Heading } from 'basalt-ui/page'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { isMade } from '../features/home/created.ts'
import { AppHeader } from '../features/language/app-header.tsx'
import { deferred } from './deferred.tsx'
import { useNameRule } from './name-rule.tsx'
import { type Door, useDoor } from './use-door.ts'

const NoRoom = deferred(() => import('../features/home/no-room.tsx'), 'NoRoom')

const nameOf = (door: Door): string | null =>
  door.kind === 'open' || door.kind === 'released' ? door.name : null

/** What a person gave at the door: the name, and the password of a locked room whose link carried none. */
export type Entry = { readonly name: string; readonly code: string | undefined }

/**
 * The welcome (docs/v9/UX.md, Before the seat): the room's table in small with the people inside, the reader's own place
 * at its bottom with the name they type on its plate, and the one field. The field works before the room has answered.
 * `/room/new` is this screen while the room is made (`slug` null), so nothing moves when it is there. A name that
 * matches a seat the room lost takes that seat back (the server's rule, docs/v9/ARCHITECTURE.md, Room model).
 */
export function JoinScreen(props: {
  /** The room's address; `null` while the room is being made. */
  readonly slug: string | null
  /** The room could not be made: how to try again. */
  readonly retry: (() => void) | null
  /** It could not be made because too many were: waiting helps, checking the connection does not. */
  readonly limited: boolean
  /** The name this device has already: nothing is asked. */
  readonly known: string | null
  /** `open` while the person is here; `seated` while the room comes up under this screen; `leaving` as it fades. */
  readonly phase: 'open' | 'seated' | 'leaving'
  readonly onJoin: (entry: Entry) => void
}) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, retry, limited, known, phase, onJoin } = props
  const [number] = useState(() => 10 + Math.floor(env.ports.random() * 90))
  // The suggestion is held to the rule too: a translation that broke it (a bracket, a long word) would offer a name the room refuses.
  const nameControl = useLocalControl(() => known ?? cleanSeatName(t`Guest ${number}`))
  const codeControl = useLocalControl(() => '')
  const [name] = useControl(nameControl)
  const [code] = useControl(codeControl)
  const rule = useNameRule('seat', name)
  // Drawn again once a room was made at this very address: from then on it is the reader's own (`isMade`).
  const [, setMade] = useState(false)
  const own = slug !== null && isMade(env, slug)
  // A room this page has just made has nobody in it: there is nothing to ask.
  const door = useDoor(own ? null : slug, phase === 'open')
  const roomName = nameOf(door) ?? slug
  const title =
    roomName === null ? t`Your new room` : /^\d+$/.test(roomName) ? t`Room ${roomName}` : roomName
  const tab = slug === null ? t`Creating your room…` : title
  useEffect(() => {
    document.title = tab
  }, [tab])

  // The link's own password, or the one this device kept, is tried first: the field is for who has neither.
  const asksCode =
    door.kind === 'locked' &&
    slug !== null &&
    env.hash() === '' &&
    (env.store.recent.get(slug)?.code ?? null) === null
  const busy = phase !== 'open'
  const sit = () => {
    const joined = parseSeatName(name)
    const password = code.trim()
    if (joined === undefined || busy || (asksCode && password === '')) return
    onJoin({ name: joined, code: asksCode ? password : undefined })
  }

  return (
    <div
      data-testid="join-screen"
      inert={phase === 'leaving'}
      className={cn(
        '@container flex min-h-dvh flex-col bg-background transition-opacity duration-base ease-exit',
        // The room comes up under it: the screen lies over the room until it is there, then goes.
        phase !== 'open' && 'fixed inset-0 z-chrome',
        phase === 'leaving' && 'opacity-0',
      )}
    >
      <AppHeader />
      <main
        // The header stays in use: it is the way out of a room that does not come up.
        inert={phase !== 'open'}
        data-density="comfortable"
        className="flex flex-1 flex-col items-center gap-10 px-4 pt-10 pb-16 @regular:pt-24"
      >
        {door.kind === 'free' && slug !== null ? (
          <NoRoom slug={slug} level={1} onMade={() => setMade(true)} />
        ) : (
          <>
            <SmallTable
              people={door.kind === 'open' ? (door.people ?? 0) : 0}
              // A room that could not be made has no place to sit at.
              {...(retry === null
                ? { own: { plate: name.trim(), seated: busy } }
                : { dimmed: true })}
              className="max-w-xl"
            >
              <Heading level={1} size="headline">
                {title}
              </Heading>
              <Line door={door} own={own} making={slug === null && retry === null} />
            </SmallTable>
            {retry === null ? null : (
              <div className="flex w-full max-w-xs flex-col gap-4">
                <Alert tone="warn" data-testid="new-failed">
                  {limited
                    ? t`Too many tries just now, so wait a few minutes and try again.`
                    : t`The room could not be created. Check your connection and try again.`}
                </Alert>
                <Button type="button" variant="primary" data-testid="new-retry" onClick={retry}>
                  {t`Try again`}
                </Button>
              </div>
            )}
            {retry !== null || known !== null ? null : (
              <form
                className="flex w-full max-w-xs flex-col gap-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  sit()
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
                {asksCode ? (
                  <FormField
                    label={t`Room password`}
                    description={t`Someone at the table can read it to you.`}
                    control={codeControl}
                  >
                    {(bind) => (
                      <Input
                        {...bind}
                        data-testid="code-input"
                        required
                        autoComplete="off"
                        // 32 characters are at most 64 units; a longer `code` would fail the `hello` frame's schema.
                        maxLength={64}
                      />
                    )}
                  </FormField>
                ) : null}
                <Button
                  type="submit"
                  variant="primary"
                  data-testid="join-room"
                  disabled={!rule.ok}
                  loading={busy}
                >
                  {t`Take a seat`}
                </Button>
                <p className="min-h-10 text-center text-sm text-balance text-muted-foreground">
                  {door.kind === 'silent'
                    ? t`Take a seat anyway: you are in as soon as the room answers.`
                    : t`Free, no sign-up`}
                </p>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  )
}

/** The one line under the room's name; its height is held while there is nothing to say yet. */
function Line(props: { readonly door: Door; readonly own: boolean; readonly making: boolean }) {
  const { t } = useLingui()
  const { door, own, making } = props
  if (making) return <output data-testid="new-creating">{t`Creating your room…`}</output>
  const people = door.kind === 'open' ? (door.people ?? 0) : 0
  const said = own
    ? t`You are the first one here`
    : door.kind === 'open'
      ? people === 0
        ? t`Nobody is at the table yet`
        : plural(people, { one: '# person at the table', other: '# people at the table' })
      : door.kind === 'released'
        ? t`Quiet for a while, and still open`
        : door.kind === 'locked'
          ? t`This room is locked`
          : door.kind === 'silent'
            ? t`The room does not answer yet`
            : null
  return (
    <output
      data-testid="door"
      data-state={own ? 'own' : door.kind}
      data-people={people}
      className="flex min-h-6 items-center gap-1.5"
    >
      {door.kind === 'locked' ? <Lock aria-hidden className="size-icon" /> : null}
      {said}
    </output>
  )
}
