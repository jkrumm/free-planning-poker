import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from 'basalt-ui/ui/popover'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { ChevronsUpDown } from 'lucide-react'
import { useState } from 'react'
import { deferred } from '../../shell/deferred.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

// The list is inside the popover, which the first seat does not draw.
const SwitcherList = deferred(() => import('./switcher-list.tsx'), 'SwitcherList')

/** The rooms of `/room` in the room's bar: open it, press the other room. */
export function Switcher() {
  const { t } = useLingui()
  const { slug, view } = useRoomContext()
  const [open, setOpen] = useState(false)
  return (
    <RichTooltip title={t`Switch room`} description={t`Jump to another room of this device`}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              shape="icon"
              variant="ghost"
              aria-label={t`Switch room`}
              data-testid="switcher"
            />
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
    </RichTooltip>
  )
}
