import { useLingui } from '@lingui/react/macro'
import { BarTitle } from 'basalt-ui/page'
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
        <BarTitle title={t`Estimate together`} />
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
