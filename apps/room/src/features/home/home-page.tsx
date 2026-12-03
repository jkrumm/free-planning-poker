import { useLingui } from '@lingui/react/macro'
import { useEffect } from 'react'
import { CreateCard } from './create-card.tsx'
import { JoinCard } from './join-card.tsx'
import { YourRooms } from './your-rooms.tsx'

/**
 * `/room`: the way back (docs/v9/UX.md, Flows: coming back). A new room, the rooms this device has visited and the
 * way into one by its link, number or name. Nothing here opens a room without a person's press.
 */
export function HomePage() {
  const { t } = useLingui()
  const title = t`Free Planning Poker`
  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        {/* oxlint-disable-next-line basalt/primitive-bypass -- a page outside any shell with a title that wraps; basalt-ui's PageBar title ends in an ellipsis */}
        <h1 className="text-lg font-semibold break-words">{t`Estimate together`}</h1>
        <p className="text-muted-foreground">
          {t`Open a room, share the link and estimate. No account needed.`}
        </p>
      </div>
      <CreateCard />
      <YourRooms />
      <JoinCard />
    </main>
  )
}
