import { useLingui } from '@lingui/react/macro'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { useRecentRooms } from './recent-rooms.ts'
import { RoomList } from './room-list.tsx'

/** The list while the switcher is open: it asks the addresses only then. */
export function SwitcherList(props: { readonly current: string; readonly onOpen: () => void }) {
  const { t } = useLingui()
  const { rooms, live } = useRecentRooms()
  return (
    <ScrollArea className="max-h-96" aria-label={t`Your rooms`}>
      {rooms.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t`Start or join a room and it shows up here.`}
        </p>
      ) : (
        <RoomList rooms={rooms} live={live} current={props.current} onOpen={props.onOpen} />
      )}
    </ScrollArea>
  )
}
