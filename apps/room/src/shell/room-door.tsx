import { type ReactNode, Suspense, useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { RoutePending } from '../components/route-pending.tsx'
import { inviteLink } from '../features/access/link.ts'
import { isMade, noteCopied } from '../features/home/created.ts'
import { NEW, useNewRoom } from '../features/lobby/use-new-room.ts'
import { usePrefs } from '../prefs.ts'
import { type Entry, JoinScreen } from './join.tsx'
import { loadRoom, RoomShell } from './room-parts.ts'
import { useRoundFocus } from './use-round-focus.ts'

/** How long the join screen takes to go once the room is there: basalt's base duration, as its class says. */
const FADE_MS = 250

/** How long the join screen waits for the room; after it the room's own screen says that it is connecting. */
const COVER_MS = 1_000

/**
 * The way into a room: the join screen first, on a device without a name, then the room's frame around the table.
 * `/room/new` is the same page while its room is made, so the address changes under the person and nothing else does.
 * The join screen stays over the room until the room has answered, a second at most, then fades. The room's frame and
 * table are chunks of their own, fetched once this has mounted.
 */
export function RoomDoor(props: {
  readonly slug: string
  readonly panel: string | null
  readonly children: ReactNode
}) {
  const env = useAppEnv()
  const [prefs] = usePrefs()
  const { slug, panel } = props
  useRoundFocus()
  const [named, setNamed] = useState(() => env.store.profile.get() !== null)
  // Whether this visit to the join screen asks for a name: it keeps its field until it has gone, so nothing moves.
  const [asks, setAsks] = useState(!named)
  const [entry, setEntry] = useState<{ readonly slug: string; readonly code?: string }>({ slug })
  const [cover, setCover] = useState<'open' | 'leaving' | 'gone'>(
    named && slug !== NEW ? 'gone' : 'open',
  )
  if (slug === NEW && cover !== 'open') {
    setCover('open')
    setAsks(!named)
  }

  useEffect(() => void loadRoom(), [])

  const copyLink = async (made: string) => {
    if (await env.copy(inviteLink(env.origin, made, null))) noteCopied(env, made)
  }
  /** Take a seat was pressed before the room was there: its link is copied as soon as it has one. */
  const pressed = useRef(false)
  const { failed, retry } = useNewRoom(slug, (made) => {
    if (pressed.current) void copyLink(made)
    pressed.current = false
  })
  const inRoom = named && slug !== NEW

  const join = ({ name, code }: Entry) => {
    // In the press itself: a browser lets a page write the clipboard only while a person's action runs.
    if (isMade(env, slug)) void copyLink(slug)
    pressed.current = slug === NEW
    env.store.profile.set({ name, avatar: env.newAvatar() })
    setEntry({ slug, ...(code === undefined ? {} : { code }) })
    setNamed(true)
  }
  const lift = () => {
    if (cover !== 'open') return
    if (prefs.calm || env.prefersReducedMotion()) return setCover('gone')
    setCover('leaving')
    env.ports.timers.setTimeout(
      () => setCover((now) => (now === 'leaving' ? 'gone' : now)),
      FADE_MS,
    )
  }
  const waits = inRoom && cover === 'open'
  useEffect(() => {
    if (!waits) return
    const handle = env.ports.timers.setTimeout(lift, COVER_MS)
    return () => env.ports.timers.clearTimeout(handle)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- counted from the press, not from the last render
  }, [waits])
  const seated = inRoom || (named && asks && failed === null)
  return (
    <>
      {inRoom ? (
        <Suspense fallback={<RoutePending />}>
          <RoomShell
            slug={slug}
            code={entry.slug === slug ? entry.code : undefined}
            panel={panel}
            onAnswer={lift}
          >
            {props.children}
          </RoomShell>
        </Suspense>
      ) : null}
      {cover === 'gone' ? null : (
        <JoinScreen
          slug={slug === NEW ? null : slug}
          retry={failed === null ? null : retry}
          limited={failed === 'limited'}
          known={asks ? null : (env.store.profile.get()?.name ?? null)}
          phase={cover === 'leaving' ? 'leaving' : seated ? 'seated' : 'open'}
          onJoin={join}
        />
      )}
    </>
  )
}
