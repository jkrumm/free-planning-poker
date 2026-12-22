import type { RecentRoom } from '@fpp/room-client'
import { SmallTable } from '@fpp/table/small'
import { useLingui } from '@lingui/react/macro'
import { Heading } from 'basalt-ui/page'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { JoinForm } from './join-form.tsx'
import { useRecentRooms } from './recent-rooms.ts'
import { StartForm } from './start-form.tsx'
import { YourRooms } from './your-rooms.tsx'

/**
 * `/room`: the way back (docs/v9/UX.md, Flows: coming back). A device that knows no room gets an empty table with Start
 * planning on it and one line to join; one that does gets its rooms as tables first. Nothing here opens a room without a
 * person's press.
 */
export function HomePage() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { rooms, live, reload } = useRecentRooms()
  const [removed, setRemoved] = useState<RecentRoom | null>(null)
  const title = t`Free Planning Poker`
  useEffect(() => {
    document.title = title
  }, [title])

  const pin = (room: RecentRoom) => {
    env.store.recent.update(room.slug, { pinned: !room.pinned })
    // Unpinning a room nobody visited for six months drops it, which is a removal like any other.
    if (env.store.recent.get(room.slug) === undefined) setRemoved(room)
    reload()
  }
  const remove = (room: RecentRoom) => {
    env.store.recent.remove(room.slug)
    setRemoved(room)
    reload()
  }
  const restore = () => {
    if (removed !== null) env.store.recent.upsert(removed)
    setRemoved(null)
    reload()
  }

  // The page of a device with rooms stays while the last one can still come back.
  if (rooms.length === 0 && removed === null)
    return (
      <main
        data-testid="recent-empty"
        data-density="comfortable"
        className="flex w-full flex-col items-center gap-6 px-4 pt-10 pb-16 @regular:pt-24"
      >
        <StartForm className="flex w-full flex-col items-center gap-6">
          {({ start, choose, choosing, name }) => (
            <>
              <SmallTable people={0} className="max-w-xl">
                <Heading level={1} size="headline">
                  {t`Estimate together`}
                </Heading>
                <div className="flex flex-col @regular:min-w-52 @regular:pt-3">{start}</div>
              </SmallTable>
              {/* One box for the words and for the field that takes their place, so what stands below stays. */}
              <div className="flex min-h-28 w-full flex-col items-center gap-2">
                {choosing ? null : (
                  <>
                    <p className="text-center text-balance text-muted-foreground">
                      {t`Open a room and share its link. Free, no sign-up.`}
                    </p>
                    {choose}
                  </>
                )}
                {name}
              </div>
            </>
          )}
        </StartForm>
        <div className="w-full max-w-sm">
          <JoinForm />
        </div>
      </main>
    )
  return (
    <main
      data-density="comfortable"
      className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pt-8 pb-16"
    >
      <StartForm className="flex flex-col items-start gap-3">
        {({ start, choose, name }) => (
          <>
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <Heading level={1} size="headline">
                {t`Your rooms`}
              </Heading>
              <div className="flex flex-wrap-reverse items-center gap-2 pointer-coarse:gap-5">
                {choose}
                {start}
              </div>
            </div>
            {name}
          </>
        )}
      </StartForm>
      {/* As wide as a table below it. */}
      <div className="@container">
        <div className="grid gap-x-6 @regular:grid-cols-2 @wide:grid-cols-3">
          <JoinForm />
        </div>
      </div>
      <YourRooms
        rooms={rooms}
        live={live}
        removed={removed}
        onPin={pin}
        onRemove={remove}
        onRestore={restore}
      />
    </main>
  )
}
