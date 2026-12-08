import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from 'basalt-ui/ui/popover'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { ChevronsUpDown } from 'lucide-react'
import { useState } from 'react'
import { deferred } from '../../shell/deferred.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { useRecentRooms } from './recent-rooms.ts'

// The list is inside the popover, which the first seat does not draw.
const RoomList = deferred(() => import('./room-list.tsx'), 'RoomList')

/** The list while the switcher is open: it asks the addresses only then. */
function SwitcherList(props: { readonly current: string; readonly onOpen: () => void }) {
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

/** The rooms of `/room` in the room's bar: open it, press the other room. */
export function Switcher() {
  const { t } = useLingui()
  const { slug, view } = useRoomContext()
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button shape="icon" variant="ghost" aria-label={t`Switch room`} data-testid="switcher" />
        }
      >
        <ChevronsUpDown aria-hidden />
      </PopoverTrigger>
      <PopoverContent aria-label={t`Your rooms`} align="end" className="w-80">
        <div data-testid="switcher-panel">
          <SwitcherList current={view?.room.slug ?? slug} onOpen={() => setOpen(false)} />
        </div>
      </PopoverContent>
    </Popover>
  )
}
