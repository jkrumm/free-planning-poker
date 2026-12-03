import type { RecentRoom } from '@fpp/room-client'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Pin, PinOff, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRecentRooms } from './recent-rooms.ts'
import { RoomList } from './room-list.tsx'

/** The list on `/room`, with pin, remove and the way back from either. */
export function YourRooms() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { rooms, live, reload } = useRecentRooms()
  const [removed, setRemoved] = useState<RecentRoom | null>(null)
  const undo = useRef<HTMLButtonElement>(null)
  // The button that was pressed is gone with its row: the focus moves to the way back.
  useEffect(() => {
    if (removed !== null) undo.current?.focus()
  }, [removed])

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
  const removedName = removed === null ? '' : (removed.name ?? removed.slug)

  return (
    <Card>
      <CardBand title={t`Your rooms`} />
      <div className="flex flex-col gap-3 px-4 pb-4">
        {removed === null ? null : (
          <Alert tone="info" data-testid="recent-removed">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 break-words">{t`Removed ${removedName} from your rooms.`}</span>
              <Button ref={undo} size="sm" data-testid="recent-undo" onClick={restore}>
                {t`Undo`}
              </Button>
            </span>
          </Alert>
        )}
        {rooms.length === 0 ? (
          <p data-testid="recent-empty" className="text-sm text-muted-foreground">
            {t`Rooms you open on this device show up here.`}
          </p>
        ) : (
          <RoomList
            rooms={rooms}
            live={live}
            renderActions={(room, name) => (
              <span className="flex shrink-0 gap-1">
                <Button
                  shape="icon"
                  variant="ghost"
                  data-testid="recent-pin"
                  aria-label={room.pinned ? t`Unpin ${name}` : t`Pin ${name}`}
                  onClick={() => pin(room)}
                >
                  {room.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                </Button>
                <Button
                  shape="icon"
                  variant="ghost"
                  data-testid="recent-remove"
                  aria-label={t`Remove ${name} from your rooms`}
                  onClick={() => remove(room)}
                >
                  <X aria-hidden />
                </Button>
              </span>
            )}
          />
        )}
      </div>
    </Card>
  )
}
